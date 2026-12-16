import fs from "node:fs";
import path from "node:path";

// Dev-only Vite plugin used by the level editor (editor.html). The browser cannot write
// files, so the editor POSTs the new object as plain data here; this plugin validates it,
// builds one line of level code and inserts it at the end of the right section of
// src/levels/levelXXX.js. It can also find the entries under a tile, replace or delete them,
// and it keeps the undo history.
//
// Security: only requests from the editor page on this computer are accepted (see
// assertTrustedRequest), and the client never sends code – only values that are
// checked against EDITOR_OBJECT_KINDS, so nothing executable can end up in a level file.
// Finding entries evaluates lines that are already in the level file (see evaluateEntryLine),
// never anything from the request.

const ADD_ENTRY_ENDPOINT = "/__level-editor/add-entry";
const FIND_ENTRIES_ENDPOINT = "/__level-editor/find-entries";
const DELETE_ENTRIES_ENDPOINT = "/__level-editor/delete-entries";
const REPLACE_ENTRY_ENDPOINT = "/__level-editor/replace-entry";
const UNDO_ENDPOINT = "/__level-editor/undo";

// The same modules the editor uses, loaded through Vite so they always match the client.
const OBJECT_KINDS_MODULE = "/src/editor/editorObjectKinds.js";
const ENTRY_BUILDER_MODULE = "/src/editor/levelEntryBuilder.js";
const HIT_TEST_MODULE = "/src/editor/editorHitTest.js";
// What the level files use inside their entries
const FACTORY_MODULE = "/src/factories/GameFactory.js";
const MESSAGES_MODULE = "/src/messages.js";

// One entry = one line with a single factory call, optionally spread: the only shape the
// editor adds, and the only one it can find and delete.
const ENTRY_LINE_PATTERN = /^(\.\.\.)?GameFactory\.[\w.]+\(.*\),?$/;

const LOOPBACK_ADDRESSES = new Set(["127.0.0.1", "::1", "::ffff:127.0.0.1"]);
const LOOPBACK_HOSTNAMES = new Set(["localhost", "127.0.0.1", "[::1]"]);

// Level files are hand-formatted (prettier-ignore): every nesting level is indented with
// 4 more spaces, e.g. "    collectibles: {", "        coins: [", "            ...entries".
const INDENT_STEP = "    ";

// The level id comes from the client, so it is validated strictly before it becomes a path:
// story levels are positive integers (level001.js), bonus levels are "bonus" + 3 digits.
function getLevelFileName(level) {
    if (Number.isInteger(level) && level >= 1) {
        return `level${String(level).padStart(3, "0")}.js`;
    }
    if (typeof level === "string" && /^bonus\d{3}$/.test(level)) {
        return `${level}.js`;
    }
    throw new Error(`Invalid level: ${level}`);
}

function getLevelFilePath(root, level) {
    const filePath = path.join(root, "src", "levels", getLevelFileName(level));
    if (!fs.existsSync(filePath)) {
        throw new Error(`Level file not found: ${filePath}`);
    }
    return filePath;
}

function stripLineComment(line) {
    return line.replace(/\/\/.*$/, "").trimEnd();
}

// Makes sure the last entry before the closing bracket ends with a comma.
function ensureTrailingComma(lines, sectionStart, sectionEnd) {
    for (let i = sectionEnd - 1; i > sectionStart; i--) {
        const code = stripLineComment(lines[i]);
        if (code.trim() === "") {
            continue;
        }
        if (!code.endsWith(",")) {
            lines[i] = code + "," + lines[i].slice(code.length);
        }
        return;
    }
}

// Splits the source into lines and finds the lines that open and close the section.
// A nested section path like "collectibles.coins" is found step by step: "collectibles: {"
// first, then "coins: [" inside it, one indent step deeper.
function findSection(source, sectionPath) {
    const eol = source.includes("\r\n") ? "\r\n" : "\n";
    const lines = source.split(eol);
    const names = sectionPath.split(".");
    let sectionStart = -1;
    let indent = "";
    names.forEach((name, depth) => {
        indent += INDENT_STEP;
        const opening = depth === names.length - 1 ? "\\[" : "\\{";
        const startPattern = new RegExp(`^${indent}${name}\\s*:\\s*${opening}\\s*$`);
        sectionStart = lines.findIndex(
            (line, index) => index > sectionStart && startPattern.test(line)
        );
        if (sectionStart === -1) {
            throw new Error(`Section "${sectionPath}" not found in the level file`);
        }
    });
    const endPattern = new RegExp(`^${indent}\\]`);
    const sectionEnd = lines.findIndex(
        (line, index) => index > sectionStart && endPattern.test(line)
    );
    if (sectionEnd === -1) {
        throw new Error(`End of section "${sectionPath}" not found in the level file`);
    }
    return { eol, lines, sectionStart, sectionEnd, entryIndent: indent + INDENT_STEP };
}

export function insertEntryIntoSection(source, section, entryLine) {
    const { eol, lines, sectionStart, sectionEnd, entryIndent } = findSection(source, section);
    ensureTrailingComma(lines, sectionStart, sectionEnd);
    lines.splice(sectionEnd, 0, entryIndent + entryLine);
    return lines.join(eol);
}

// Removes the last occurrence of the entry in the section (new entries are appended at the end).
export function removeEntryFromSection(source, section, entryLine) {
    const { eol, lines, sectionStart, sectionEnd } = findSection(source, section);
    for (let i = sectionEnd - 1; i > sectionStart; i--) {
        if (lines[i].trim() === entryLine.trim()) {
            lines.splice(i, 1);
            return lines.join(eol);
        }
    }
    throw new Error(`Entry not found in "${section}" (edited by hand?): ${entryLine}`);
}

// Inserts removed lines back at the positions they had (indexes are ascending, so every
// insert lands where the line originally was).
export function restoreLines(source, removedLines) {
    const eol = source.includes("\r\n") ? "\r\n" : "\n";
    const lines = source.split(eol);
    for (const { index, line } of removedLines) {
        lines.splice(Math.min(index, lines.length), 0, line);
    }
    return lines.join(eol);
}

function getEntryCode(line) {
    return stripLineComment(line).trim();
}

// Runs one entry line of the level file and returns the objects it creates, or null when
// it cannot be evaluated. The code comes from the level file itself (the same code the game
// runs), and only lines matching ENTRY_LINE_PATTERN get here.
function evaluateEntryLine(code, { GameFactory, MESSAGES }) {
    try {
        return new Function("GameFactory", "MESSAGES", `return [${code}];`)(GameFactory, MESSAGES);
    } catch {
        return null;
    }
}

// Section names the editor can edit (the unique `section` values of the kinds table).
function getEditableSections(kinds) {
    return [...new Set(Object.values(kinds).map((kind) => kind.section))];
}

// Absent sections (e.g. a level without hack panels) are simply skipped.
function findSectionOrNull(source, section) {
    try {
        return findSection(source, section);
    } catch {
        return null;
    }
}

// A call with one object literal: `GameFactory.grid.solid({ ... })`, optionally spread.
const ENTRY_CALL_PATTERN = /^(?:\.\.\.)?([\w.]+)\.(\w+)\(\s*(\{.*\})\s*\),?$/;

function isPlainObject(value) {
    return typeof value === "object" && value !== null && !Array.isArray(value);
}

// Reference to the messages module, e.g. MESSAGES.LEVEL_2.ARTIFACTS.CD001
const MESSAGE_REFERENCE = "MESSAGES(?:\\.[A-Za-z_]\\w*)+";

// Takes the kept props (see keptProps in editorObjectKinds.js) out of an object literal:
// returns the literal with each of them replaced by "" (so it can be evaluated without
// access to anything) and the source text of what was replaced.
function extractKeptCode(argsLiteral, keptProps = []) {
    const keptCode = {};
    let literal = argsLiteral;
    for (const name of keptProps) {
        const pattern = new RegExp(`([{,]\\s*${name}\\s*:\\s*)(${MESSAGE_REFERENCE})(?=\\s*[,}])`);
        literal = literal.replace(pattern, (_, before, reference) => {
            keptCode[name] = reference;
            return `${before}""`;
        });
    }
    return { literal, keptCode };
}

// Reads an entry line back into what the editor form edits: { kindKey, factoryName, props,
// keptCode }, or null when the line cannot be edited (no matching kind, arguments that are
// not plain values such as MESSAGES.x (unless the kind keeps them), props the form does not
// have, ...). The object literal comes from the level file itself and is evaluated without
// access to anything (like evaluateEntryLine).
export function parseEntryLine(code, section, kinds) {
    const match = ENTRY_CALL_PATTERN.exec(code);
    if (!match) {
        return null;
    }
    const [, factoryPath, factoryName, argsLiteral] = match;
    for (const [kindKey, kind] of Object.entries(kinds)) {
        if (
            kind.section !== section ||
            kind.factoryPath !== factoryPath ||
            !kind.factoryNames.includes(factoryName)
        ) {
            continue;
        }
        const { literal, keptCode } = extractKeptCode(argsLiteral, kind.keptProps);
        let props;
        try {
            props = new Function(`return (${literal});`)();
        } catch {
            continue;
        }
        if (!isPlainObject(props) || !Object.values(props).every(isAllowedValue)) {
            continue;
        }
        const fixedProps = kind.fixedProps ?? {};
        const fieldNames = new Set(kind.fields.map((field) => field.name));
        if (kind.id !== null) {
            fieldNames.add(kind.id.field);
        }
        // Fixed props are not in the form, so the line must have exactly their fixed values
        const hasFixedValues = Object.entries(fixedProps).every(
            ([name, value]) => JSON.stringify(props[name]) === JSON.stringify(value)
        );
        const formProps = Object.fromEntries(
            Object.entries(props).filter(([name]) => !Object.hasOwn(fixedProps, name))
        );
        if (hasFixedValues && Object.keys(formProps).every((name) => fieldNames.has(name))) {
            return { kindKey, factoryName, props: formProps, keptCode };
        }
    }
    return null;
}

// Entries whose objects overlap the tile: { section, lineIndex, line, rects, edit }, where
// `edit` is what parseEntryLine returns (null when the entry cannot be edited).
export function findEntriesAtTile(source, sections, tile, { evaluationContext, hitTest, kinds }) {
    const entries = [];
    for (const section of sections) {
        const found = findSectionOrNull(source, section);
        if (!found) {
            continue;
        }
        const { lines, sectionStart, sectionEnd } = found;
        for (let lineIndex = sectionStart + 1; lineIndex < sectionEnd; lineIndex++) {
            const code = getEntryCode(lines[lineIndex]);
            if (!ENTRY_LINE_PATTERN.test(code)) {
                continue;
            }
            const objects = evaluateEntryLine(code, evaluationContext);
            if (!objects) {
                continue;
            }
            const rects = hitTest.getEntryRects(section, objects);
            if (hitTest.isTileHit(rects, tile, evaluationContext.GameFactory.GRID)) {
                entries.push({
                    section,
                    lineIndex,
                    line: lines[lineIndex].trim(),
                    rects,
                    edit: parseEntryLine(code, section, kinds),
                });
            }
        }
    }
    return entries;
}

// The client sends back what the server found earlier ({ section, lineIndex, line }); an entry
// is only changed when that exact line is still there, so a stale request cannot touch
// anything else.
function assertEntryUnchanged(source, lines, sections, { section, lineIndex, line }) {
    const found = sections.includes(section) ? findSectionOrNull(source, section) : null;
    const inSection =
        found &&
        Number.isInteger(lineIndex) &&
        lineIndex > found.sectionStart &&
        lineIndex < found.sectionEnd;
    if (
        !inSection ||
        lines[lineIndex].trim() !== line ||
        !ENTRY_LINE_PATTERN.test(getEntryCode(lines[lineIndex]))
    ) {
        throw new Error("The level file changed since the entries were found, try again");
    }
}

// Replaces the code of one entry, keeping its indentation and trailing comment.
// `newCode` is the new code, or a function of the old code (when it keeps parts of it).
// Returns the new source and both full lines (for undo).
export function replaceEntry(source, sections, entry, newCode) {
    const eol = source.includes("\r\n") ? "\r\n" : "\n";
    const lines = source.split(eol);
    assertEntryUnchanged(source, lines, sections, entry);
    const oldLine = lines[entry.lineIndex];
    const indent = oldLine.slice(0, oldLine.length - oldLine.trimStart().length);
    const comment = oldLine.slice(stripLineComment(oldLine).length);
    const code = typeof newCode === "function" ? newCode(getEntryCode(oldLine)) : newCode;
    const newLine = indent + code + comment;
    lines[entry.lineIndex] = newLine;
    return { source: lines.join(eol), oldLine, newLine };
}

// Undo of replaceEntry: swaps the line back, looked up by its exact text (the occurrence
// nearest to the old index), so manual edits elsewhere in the file survive.
export function replaceLine(source, index, currentLine, replacement) {
    const eol = source.includes("\r\n") ? "\r\n" : "\n";
    const lines = source.split(eol);
    let foundIndex = -1;
    lines.forEach((line, i) => {
        const isCloser = foundIndex === -1 || Math.abs(i - index) < Math.abs(foundIndex - index);
        if (line === currentLine && isCloser) {
            foundIndex = i;
        }
    });
    if (foundIndex === -1) {
        throw new Error(`Entry not found (edited by hand?): ${currentLine.trim()}`);
    }
    lines[foundIndex] = replacement;
    return lines.join(eol);
}

// Returns the new source and the removed lines (ascending, for undo).
export function removeEntries(source, sections, entries) {
    const eol = source.includes("\r\n") ? "\r\n" : "\n";
    const lines = source.split(eol);
    const indexes = new Set();
    for (const entry of entries) {
        assertEntryUnchanged(source, lines, sections, entry);
        indexes.add(entry.lineIndex);
    }
    const removed = [...indexes]
        .sort((a, b) => a - b)
        .map((index) => ({ index, line: lines[index] }));
    for (const { index } of [...removed].reverse()) {
        lines.splice(index, 1);
    }
    return { source: lines.join(eol), removed };
}

class HttpError extends Error {
    constructor(statusCode, message) {
        super(message);
        this.statusCode = statusCode;
    }
}

// Blocks other computers (e.g. when the server runs with --host) and other websites open
// in the browser (CSRF): a cross-site page cannot send a JSON POST without a CORS preflight,
// and the browser always sends the real Origin header.
function assertTrustedRequest(req) {
    if (!LOOPBACK_ADDRESSES.has(req.socket.remoteAddress)) {
        throw new HttpError(403, "Only requests from this computer are allowed");
    }
    if (!req.headers["content-type"]?.startsWith("application/json")) {
        throw new HttpError(415, "Content-Type must be application/json");
    }
    const host = req.headers.host;
    const origin = URL.canParse(req.headers.origin) ? new URL(req.headers.origin) : null;
    if (!origin || origin.host !== host || !LOOPBACK_HOSTNAMES.has(origin.hostname)) {
        throw new HttpError(403, "Requests are only allowed from the editor page on localhost");
    }
}

function isAllowedValue(value) {
    if (Array.isArray(value)) {
        return value.every(
            (item) =>
                typeof item === "string" || (typeof item === "number" && Number.isFinite(item))
        );
    }
    return (
        typeof value === "string" ||
        typeof value === "boolean" ||
        (typeof value === "number" && Number.isFinite(value))
    );
}

// Accepts only a known kind/factory and the kind's own field names with plain values.
function validateEntryRequest(kinds, { kind: kindKey, factoryName, props }) {
    if (typeof kindKey !== "string" || !Object.hasOwn(kinds, kindKey)) {
        throw new Error(`Unknown object kind: ${kindKey}`);
    }
    const kind = kinds[kindKey];
    if (!kind.factoryNames.includes(factoryName)) {
        throw new Error(`Unknown factory "${factoryName}" for ${kindKey}`);
    }
    if (typeof props !== "object" || props === null || Array.isArray(props)) {
        throw new Error("props must be an object");
    }
    const fieldNames = kind.fields.map((field) => field.name);
    const allowedNames = new Set(kind.id === null ? fieldNames : [kind.id.field, ...fieldNames]);
    for (const [name, value] of Object.entries(props)) {
        if (!allowedNames.has(name)) {
            throw new Error(`Field "${name}" is not allowed for ${kindKey}`);
        }
        if (!isAllowedValue(value)) {
            throw new Error(`Field "${name}" must be a number, string, boolean or list of them`);
        }
    }
    return kind;
}

function readJsonBody(req) {
    return new Promise((resolve, reject) => {
        let body = "";
        req.on("data", (chunk) => {
            body += chunk;
        });
        req.on("end", () => {
            try {
                resolve(JSON.parse(body));
            } catch (error) {
                reject(error);
            }
        });
        req.on("error", reject);
    });
}

function sendJson(res, statusCode, data) {
    res.statusCode = statusCode;
    res.setHeader("Content-Type", "application/json");
    res.end(JSON.stringify(data));
}

// Registers a POST endpoint; `handle(request)` gets the parsed JSON body and returns
// (a promise of) the response data.
function usePostEndpoint(server, endpoint, handle) {
    server.middlewares.use(endpoint, (req, res) => {
        if (req.method !== "POST") {
            sendJson(res, 405, { error: "Use POST" });
            return;
        }
        try {
            assertTrustedRequest(req);
        } catch (error) {
            sendJson(res, error.statusCode, { error: error.message });
            return;
        }
        readJsonBody(req)
            .then((request) => handle(request))
            .then((data) => sendJson(res, 200, data))
            .catch((error) => sendJson(res, 400, { error: error.message }));
    });
}

function updateFile(filePath, update) {
    const source = fs.readFileSync(filePath, "utf8");
    fs.writeFileSync(filePath, update(source), "utf8");
}

export function levelEditorPlugin() {
    // Undo history per level file: what was changed, not file snapshots (Command pattern),
    // so manual edits made in the meantime survive an undo. Lives only in dev-server memory,
    // so a server restart clears it.
    // Operations: { type: "add", section, entryLine }, { type: "delete", removed } or
    // { type: "replace", lineIndex, oldLine, newLine }.
    const undoStacks = new Map(); // filePath -> [operation]

    const getUndoStack = (filePath) => {
        if (!undoStacks.has(filePath)) {
            undoStacks.set(filePath, []);
        }
        return undoStacks.get(filePath);
    };

    // How to revert each operation type (Strategy: picked by operation.type)
    const UNDO_ACTIONS = {
        add: (source, { section, entryLine }) => removeEntryFromSection(source, section, entryLine),
        delete: (source, { removed }) => restoreLines(source, removed),
        replace: (source, { lineIndex, oldLine, newLine }) =>
            replaceLine(source, lineIndex, newLine, oldLine),
    };

    return {
        name: "ldos-level-editor",
        apply: "serve",
        configureServer(server) {
            usePostEndpoint(server, ADD_ENTRY_ENDPOINT, async (request) => {
                const { EDITOR_OBJECT_KINDS } = await server.ssrLoadModule(OBJECT_KINDS_MODULE);
                const { buildEntryLine } = await server.ssrLoadModule(ENTRY_BUILDER_MODULE);
                const kind = validateEntryRequest(EDITOR_OBJECT_KINDS, request);
                const { section } = kind;
                const entryLine = buildEntryLine(kind, request.factoryName, request.props);
                const filePath = getLevelFilePath(server.config.root, request.level);
                updateFile(filePath, (source) =>
                    insertEntryIntoSection(source, section, entryLine)
                );
                getUndoStack(filePath).push({ type: "add", section, entryLine });
                return { ok: true };
            });

            usePostEndpoint(server, FIND_ENTRIES_ENDPOINT, async (request) => {
                const { x, y } = request.tile ?? {};
                if (!Number.isInteger(x) || !Number.isInteger(y)) {
                    throw new Error("tile must have integer x and y");
                }
                const { EDITOR_OBJECT_KINDS } = await server.ssrLoadModule(OBJECT_KINDS_MODULE);
                const hitTest = await server.ssrLoadModule(HIT_TEST_MODULE);
                const { GameFactory } = await server.ssrLoadModule(FACTORY_MODULE);
                const { MESSAGES } = await server.ssrLoadModule(MESSAGES_MODULE);
                const filePath = getLevelFilePath(server.config.root, request.level);
                const entries = findEntriesAtTile(
                    fs.readFileSync(filePath, "utf8"),
                    getEditableSections(EDITOR_OBJECT_KINDS),
                    { x, y },
                    {
                        evaluationContext: { GameFactory, MESSAGES },
                        hitTest,
                        kinds: EDITOR_OBJECT_KINDS,
                    }
                );
                return { entries };
            });

            usePostEndpoint(server, REPLACE_ENTRY_ENDPOINT, async (request) => {
                const { EDITOR_OBJECT_KINDS } = await server.ssrLoadModule(OBJECT_KINDS_MODULE);
                const { buildEntryLine } = await server.ssrLoadModule(ENTRY_BUILDER_MODULE);
                const kind = validateEntryRequest(EDITOR_OBJECT_KINDS, request);
                if (request.entry?.section !== kind.section) {
                    throw new Error("The entry is not in the section of this kind");
                }
                const filePath = getLevelFilePath(server.config.root, request.level);
                const sections = getEditableSections(EDITOR_OBJECT_KINDS);
                // Kept props (e.g. an artifact's MESSAGES.x) are copied from the old line
                const buildNewCode = (oldCode) => {
                    const old = parseEntryLine(oldCode, kind.section, EDITOR_OBJECT_KINDS);
                    const keptCode = old?.kindKey === request.kind ? old.keptCode : {};
                    return buildEntryLine(kind, request.factoryName, request.props, keptCode);
                };
                let operation;
                updateFile(filePath, (source) => {
                    const { entry } = request;
                    const result = replaceEntry(source, sections, entry, buildNewCode);
                    operation = {
                        type: "replace",
                        lineIndex: entry.lineIndex,
                        oldLine: result.oldLine,
                        newLine: result.newLine,
                    };
                    return result.source;
                });
                getUndoStack(filePath).push(operation);
                return { ok: true };
            });

            usePostEndpoint(server, DELETE_ENTRIES_ENDPOINT, async (request) => {
                if (!Array.isArray(request.entries) || request.entries.length === 0) {
                    throw new Error("entries must be a non-empty list");
                }
                const { EDITOR_OBJECT_KINDS } = await server.ssrLoadModule(OBJECT_KINDS_MODULE);
                const filePath = getLevelFilePath(server.config.root, request.level);
                let removed;
                updateFile(filePath, (source) => {
                    const result = removeEntries(
                        source,
                        getEditableSections(EDITOR_OBJECT_KINDS),
                        request.entries
                    );
                    removed = result.removed;
                    return result.source;
                });
                getUndoStack(filePath).push({ type: "delete", removed });
                return { ok: true };
            });

            usePostEndpoint(server, UNDO_ENDPOINT, (request) => {
                const filePath = getLevelFilePath(server.config.root, request.level);
                const lastOperation = getUndoStack(filePath).pop();
                if (!lastOperation) {
                    throw new Error("Nothing to undo");
                }
                updateFile(filePath, (source) =>
                    UNDO_ACTIONS[lastOperation.type](source, lastOperation)
                );
                return { ok: true };
            });
        },
    };
}
