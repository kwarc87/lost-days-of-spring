import { LEVELS } from "../levels/levelsConfig.js";
import { GameFactory } from "../factories/GameFactory.js";
import { PHYSICS } from "../config/physics.js";
import { KEYS_MAP } from "../config/keysMap.js";
import { LevelLoader } from "../services/LevelLoader.js";
import { CameraController } from "../systems/CameraController.js";
import { CheckpointManager } from "../systems/CheckpointManager.js";
import { ExitController } from "../systems/ExitController.js";
import { TeleportController } from "../systems/TeleportController.js";
import { HiddenWallController } from "../systems/HiddenWallController.js";
import { HackPanelController } from "../systems/HackPanelController.js";
import { WaterController } from "../systems/WaterController.js";
import { TemporaryPlatformController } from "../systems/TemporaryPlatformController.js";
import { CombatController } from "../systems/CombatController.js";
import { ElevatorController } from "../systems/ElevatorController.js";
import { EnemyController } from "../systems/EnemyController.js";
import { CollectibleController } from "../systems/CollectibleController.js";
import { MessageController } from "../systems/MessageController.js";
import { PlayerPhysicsController } from "../systems/PlayerPhysicsController.js";
import { EditorSceneRenderer } from "./EditorSceneRenderer.js";
import { EditorPanel, loadLastKindKey } from "./EditorPanel.js";
import { EditorStats, EDITOR_STATS_ROWS } from "./EditorStats.js";
import { EditorToggle } from "./EditorToggle.js";
import { EditorZoom } from "./EditorZoom.js";
import { EDITOR_OBJECT_KINDS } from "./editorObjectKinds.js";
import { findFirstFreeId, findIdAfterHighest } from "./levelEntryBuilder.js";

// Served by the dev-server plugin in level-editor-plugin.js (dev only).
const ADD_ENTRY_ENDPOINT = "/__level-editor/add-entry";
const FIND_ENTRIES_ENDPOINT = "/__level-editor/find-entries";
const DELETE_ENTRIES_ENDPOINT = "/__level-editor/delete-entries";
const REPLACE_ENTRY_ENDPOINT = "/__level-editor/replace-entry";
const UNDO_ENDPOINT = "/__level-editor/undo";

const HIDDEN_WALLS_TOGGLE_KEY = "KeyH";
const COLLECTIBLES_TOGGLE_KEY = "KeyC";
const ENEMIES_TOGGLE_KEY = "KeyE";

// Each id group lists the loaded objects whose ids a new object must not collide with
// (the `id.group` of a kind in editorObjectKinds.js).
const ID_GROUPS = {
    // Everything that ends up in the platform/solid lists
    solids: (editor) => [
        editor.platforms,
        editor.elevatorController.getElevators(),
        editor.hiddenWallController.getHiddenWalls(),
        editor.temporaryPlatformController.getTemporaryPlatforms(),
    ],
    coins: (editor) => [editor.collectibleController.getCoins()],
    splinters: (editor) => [editor.collectibleController.getSplinters()],
    hearts: (editor) => [editor.collectibleController.getHearts()],
    spikes: (editor) => [editor.combatController.getSpikes()],
    artifacts: (editor) => [editor.collectibleController.getArtifacts()],
    hackPanels: (editor) => [editor.hackPanelController.getHackPanels()],
    enemies: (editor) => [editor.enemyController.getEnemies()],
    checkpoints: (editor) => [editor.checkpointManager.checkpoints],
    cannons: (editor) => [editor.combatController.getCannons()],
    teleports: (editor) => [editor.teleportController.getTeleports()],
    pools: (editor) => [editor.pools],
    messages: (editor) => [editor.messages],
};

// Returns the server's JSON answer; throws with the server's error message when the request fails.
async function postToEditorServer(endpoint, body) {
    const response = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
    });
    const data = await response.json();
    if (!response.ok) {
        throw new Error(data.error);
    }
    return data;
}

// Keyboard shortcuts are ignored inside form fields (Ctrl+Z and Backspace edit the text there).
function isTypingInForm(e) {
    return Boolean(e.target.closest?.("input, select, textarea"));
}

// Level editor orchestrator: loads a level with the game's own LevelLoader (no update/physics),
// lets the user pan with the left mouse button and add objects with the right one.
// It also acts as the "state facade" for drawEntity(), like the game instance does.
export class LevelEditor {
    constructor(canvasId, levelId) {
        this.canvas = document.getElementById(canvasId);
        this.ctx = this.canvas.getContext("2d");
        this.levelId = levelId;
        this.panel = new EditorPanel(
            document.getElementById("editor-panel"),
            document.getElementById("editor-delete-panel")
        );
        this.stats = new EditorStats(document.getElementById("editor-stats"));
        this.status = document.getElementById("editor-status");
        this.undoButton = document.getElementById("editor-undo");

        // Debug off = preview: the level looks like in the game (no ids, hitboxes or grid).
        this.debugToggle = new EditorToggle({
            button: document.getElementById("editor-debug"),
            urlParam: "debug",
            key: KEYS_MAP.debugToggle,
            onLabel: "Debug: on",
            offLabel: "Debug: off (preview)",
        });
        // Hidden walls cover the secret rooms; hiding them lets you see and edit what is inside.
        this.hiddenWallsToggle = new EditorToggle({
            button: document.getElementById("editor-hidden-walls"),
            urlParam: "hiddenWalls",
            key: HIDDEN_WALLS_TOGGLE_KEY,
            onLabel: "Hidden walls: shown",
            offLabel: "Hidden walls: hidden",
        });
        // Hiding only affects drawing; hidden objects can still be deleted via right click.
        this.collectiblesToggle = new EditorToggle({
            button: document.getElementById("editor-collectibles"),
            urlParam: "collectibles",
            key: COLLECTIBLES_TOGGLE_KEY,
            onLabel: "Collectibles: shown",
            offLabel: "Collectibles: hidden",
        });
        this.enemiesToggle = new EditorToggle({
            button: document.getElementById("editor-enemies"),
            urlParam: "enemies",
            key: ENEMIES_TOGGLE_KEY,
            onLabel: "Enemies: shown",
            offLabel: "Enemies: hidden",
        });
        this.toggles = [
            this.debugToggle,
            this.hiddenWallsToggle,
            this.collectiblesToggle,
            this.enemiesToggle,
        ];
        this.zoom = new EditorZoom({
            button: document.getElementById("editor-zoom"),
            urlParam: "zoom",
        });

        // Read by drawEntity()
        this.mapView = false;

        this.cameraController = new CameraController(this.canvas.width, this.canvas.height);
        this.fitCameraToZoom();
        const playerPhysicsController = new PlayerPhysicsController(PHYSICS);
        this.elevatorController = new ElevatorController();
        this.enemyController = new EnemyController(playerPhysicsController);
        this.collectibleController = new CollectibleController();
        this.combatController = new CombatController();
        this.messageController = new MessageController();
        this.exitController = new ExitController();
        this.teleportController = new TeleportController(playerPhysicsController);
        this.hiddenWallController = new HiddenWallController();
        this.temporaryPlatformController = new TemporaryPlatformController();
        this.hackPanelController = new HackPanelController(this.temporaryPlatformController);
        this.waterController = new WaterController();
        // Never loads the saved game, so collected items and killed enemies are still shown.
        this.checkpointManager = new CheckpointManager();

        this.drag = null; // { startClientX, startClientY, startCameraX, startCameraY }
        this.hoveredTile = null;
        this.selectedTile = null;
        // Entries of the level file under the selected tile (what "Delete" removes) and their
        // rectangles, flattened once because the renderer draws them every frame.
        this.entriesToDelete = [];
        this.deleteRects = [];

        this.loop = this.loop.bind(this);
    }

    // Read by drawEntity()
    get showDebug() {
        return this.debugToggle.isOn;
    }

    loadLevel() {
        const levelData = LEVELS[this.levelId]();
        const loaded = LevelLoader.load(levelData, {
            elevatorController: this.elevatorController,
            enemyController: this.enemyController,
            collectibleController: this.collectibleController,
            combatController: this.combatController,
            messageController: this.messageController,
            exitController: this.exitController,
            teleportController: this.teleportController,
            hiddenWallController: this.hiddenWallController,
            hackPanelController: this.hackPanelController,
            temporaryPlatformController: this.temporaryPlatformController,
            waterController: this.waterController,
            checkpointManager: this.checkpointManager,
        });
        this.worldSize = loaded.worldSize;
        this.platforms = loaded.platforms;
        this.foregroundItems = loaded.foregroundItems;
        this.preForegroundItems = loaded.preForegroundItems;
        this.backgroundItems = loaded.backgroundItems;
        this.preBackgroundItems = loaded.preBackgroundItems;
        this.parallaxItems = loaded.parallaxItems;
        this.background = loaded.background;
        this.pools = levelData.pools ?? [];
        // Only the level's own messages (the message controller also holds hack panel and checkpoint ones)
        this.messages = levelData.messages ?? [];

        // Drawn at the level start position as a reference point
        this.player = GameFactory.player({ weapon: GameFactory.weapon() });
        Object.assign(
            this.player,
            GameFactory.playerRespawn({
                player: this.player,
                checkpoint: null,
                levelData,
                posture: "standing",
                baseMaxLife: GameFactory.DEFAULT_MAX_LIFE,
            })
        );
    }

    start() {
        this.loadLevel();
        this.stats.show(this.countObjects());
        this.restoreCameraFromUrl();
        this.attachMouse();
        this.attachKeyboard();
        this.undoButton.addEventListener("click", () => this.undoLastEntry());
        this.zoom.button.addEventListener("click", () =>
            this.zoomTo(this.zoom.getNextScaleForButton(), this.getCanvasCenter())
        );
        this.updateStatus();
        window.requestAnimationFrame(this.loop);
    }

    loop(now) {
        EditorSceneRenderer.draw(this.ctx, this, now);
        window.requestAnimationFrame(this.loop);
    }

    // ====== CAMERA ======

    // The camera position lives in the URL, so the view stays in place after a reload.
    restoreCameraFromUrl() {
        const params = new URLSearchParams(window.location.search);
        const x = parseFloat(params.get("camX"));
        const y = parseFloat(params.get("camY"));
        if (Number.isFinite(x) && Number.isFinite(y)) {
            this.cameraController.camera.x = x;
            this.cameraController.camera.y = y;
            this.cameraController.clampCameraToWorld(this.worldSize);
        } else {
            this.cameraController.resetToPlayerStart(this.player, this.worldSize);
        }
    }

    saveCameraToUrl() {
        const url = new URL(window.location.href);
        url.searchParams.set("camX", String(this.cameraController.camera.x));
        url.searchParams.set("camY", String(this.cameraController.camera.y));
        window.history.replaceState(null, "", url);
    }

    // ====== ZOOM ======

    // Zooming out shows a bigger part of the world on the same 1920x1080 canvas: the renderer
    // scales the world down (ctx.scale), so the camera's viewport in world pixels grows
    // (which also keeps culling and clamping correct). The camera snaps to whole screen
    // pixels (1 / scale world px), so the pixel art does not shimmer while panning.
    fitCameraToZoom() {
        const camera = this.cameraController.camera;
        camera.width = this.canvas.width / this.zoom.scale;
        camera.height = this.canvas.height / this.zoom.scale;
        this.cameraController.setSnapStep(1 / this.zoom.scale);
    }

    getCanvasCenter() {
        return { x: this.canvas.width / 2, y: this.canvas.height / 2 };
    }

    // anchor: a canvas point (1920x1080 space) that stays on the same world point.
    zoomTo(scale, anchor) {
        if (scale === this.zoom.scale) {
            return;
        }
        const camera = this.cameraController.camera;
        const anchorWorldX = camera.x + anchor.x / this.zoom.scale;
        const anchorWorldY = camera.y + anchor.y / this.zoom.scale;
        this.zoom.setScale(scale);
        this.fitCameraToZoom();
        camera.x = anchorWorldX - anchor.x / scale;
        camera.y = anchorWorldY - anchor.y / scale;
        this.cameraController.clampCameraToWorld(this.worldSize);
        this.saveCameraToUrl();
        this.updateStatus();
    }

    // Wheel down = zoom out, wheel up = zoom in, around the mouse pointer.
    handleWheel(e) {
        e.preventDefault();
        const { rect, x: scaleX, y: scaleY } = this.getCanvasScale();
        const anchor = { x: (e.clientX - rect.left) * scaleX, y: (e.clientY - rect.top) * scaleY };
        this.zoomTo(this.zoom.getScaleAfterSteps(Math.sign(e.deltaY)), anchor);
    }

    // ====== KEYBOARD ======

    attachKeyboard() {
        window.addEventListener("keydown", (e) => this.handleKeyDown(e));
    }

    handleKeyDown(e) {
        if (isTypingInForm(e)) {
            return;
        }
        if (e.ctrlKey && e.code === "KeyZ") {
            e.preventDefault();
            this.undoLastEntry();
            return;
        }
        // Without modifiers, so browser shortcuts like Ctrl+H still work
        const toggle = this.toggles.find((t) => t.key === e.code);
        if (toggle && !e.ctrlKey && !e.altKey && !e.metaKey) {
            e.preventDefault();
            toggle.toggle();
        }
    }

    // ====== MOUSE ======

    attachMouse() {
        this.canvas.addEventListener("mousedown", (e) => this.handleMouseDown(e));
        window.addEventListener("mousemove", (e) => this.handleMouseMove(e));
        window.addEventListener("mouseup", (e) => this.handleMouseUp(e));
        this.canvas.addEventListener("contextmenu", (e) => this.handleContextMenu(e));
        this.canvas.addEventListener("dblclick", (e) => this.handleDoubleClick(e));
        this.canvas.addEventListener("wheel", (e) => this.handleWheel(e), { passive: false });
    }

    // The canvas is 1920x1080 internally but scaled with CSS, so mouse deltas need scaling.
    getCanvasScale() {
        const rect = this.canvas.getBoundingClientRect();
        return {
            rect,
            x: this.canvas.width / rect.width,
            y: this.canvas.height / rect.height,
        };
    }

    getTileUnderMouse(e) {
        const { rect, x: scaleX, y: scaleY } = this.getCanvasScale();
        const camera = this.cameraController.camera;
        const worldX = ((e.clientX - rect.left) * scaleX) / this.zoom.scale + camera.x;
        const worldY = ((e.clientY - rect.top) * scaleY) / this.zoom.scale + camera.y;
        return {
            x: Math.floor(worldX / GameFactory.GRID),
            y: Math.floor(worldY / GameFactory.GRID),
        };
    }

    handleMouseDown(e) {
        if (e.button !== 0) {
            return;
        }
        this.drag = {
            startClientX: e.clientX,
            startClientY: e.clientY,
            startCameraX: this.cameraController.camera.x,
            startCameraY: this.cameraController.camera.y,
        };
        this.canvas.classList.add("dragging");
    }

    handleMouseMove(e) {
        if (e.target === this.canvas) {
            this.hoveredTile = this.getTileUnderMouse(e);
            this.updateStatus();
        }
        if (!this.drag) {
            return;
        }
        const scale = this.getCanvasScale();
        const camera = this.cameraController.camera;
        const screenToWorld = 1 / this.zoom.scale;
        camera.x =
            this.drag.startCameraX - (e.clientX - this.drag.startClientX) * scale.x * screenToWorld;
        camera.y =
            this.drag.startCameraY - (e.clientY - this.drag.startClientY) * scale.y * screenToWorld;
        this.cameraController.clampCameraToWorld(this.worldSize);
    }

    handleMouseUp(e) {
        if (e.button !== 0 || !this.drag) {
            return;
        }
        this.drag = null;
        this.canvas.classList.remove("dragging");
        this.saveCameraToUrl();
    }

    handleContextMenu(e) {
        e.preventDefault();
        const tile = this.getTileUnderMouse(e);
        this.selectedTile = tile;
        this.setEntriesToDelete([]);
        this.panel.showKindMenu(
            tile,
            EDITOR_OBJECT_KINDS,
            (kindKey) => this.openForm(kindKey),
            () => this.closePanel()
        );
        this.findEntriesAtTile(tile);
    }

    // Left double click: opens the form of the most recently saved kind on the clicked tile
    // and saves it right away with the remembered values. Does nothing when there is no such
    // kind yet.
    handleDoubleClick(e) {
        const kindKey = loadLastKindKey();
        if (e.button !== 0 || !(kindKey in EDITOR_OBJECT_KINDS)) {
            return;
        }
        this.selectedTile = this.getTileUnderMouse(e);
        this.openForm(kindKey);
        this.panel.submitForm();
    }

    updateStatus() {
        const tile = this.hoveredTile ? `x: ${this.hoveredTile.x}, y: ${this.hoveredTile.y}` : "-";
        this.status.textContent = `Level ${this.levelId} | tile ${tile} | LMB drag: move map | LMB x2: add last used object | Wheel: zoom | RMB: add/edit/delete object | Ctrl+Z: undo | ${KEYS_MAP.debugToggle}: debug | ${HIDDEN_WALLS_TOGGLE_KEY.replace("Key", "")}: hidden walls | ${COLLECTIBLES_TOGGLE_KEY.replace("Key", "")}: collectibles | ${ENEMIES_TOGGLE_KEY.replace("Key", "")}: enemies`;
    }

    // ====== ADDING OBJECTS ======

    closePanel() {
        this.selectedTile = null;
        this.setEntriesToDelete([]);
        this.panel.hide();
    }

    collectUsedIds(group) {
        const ids = new Set();
        for (const items of ID_GROUPS[group](this)) {
            for (const item of items) {
                ids.add(item.id);
            }
        }
        return ids;
    }

    // Counts all loaded objects, also the ones hidden by the view toggles.
    countObjects() {
        const counts = {};
        for (const { group } of EDITOR_STATS_ROWS) {
            counts[group] = ID_GROUPS[group](this).reduce((sum, items) => sum + items.length, 0);
        }
        return counts;
    }

    getNewId(kind) {
        if (kind.id === null) {
            return null;
        }
        const { group, firstId, block, prefix = "" } = kind.id;
        const usedIds = this.collectUsedIds(group);
        const findId = block ? findIdAfterHighest : findFirstFreeId;
        if (!prefix) {
            return findId(usedIds, firstId);
        }
        // Ids like "msg-3": the number is chosen among the ids with the same prefix
        const usedNumbers = new Set(
            [...usedIds]
                .filter((id) => typeof id === "string" && id.startsWith(prefix))
                .map((id) => Number(id.slice(prefix.length)))
                .filter(Number.isInteger)
        );
        return `${prefix}${findId(usedNumbers, firstId)}`;
    }

    openForm(kindKey) {
        const kind = EDITOR_OBJECT_KINDS[kindKey];
        this.setEntriesToDelete([]);
        this.panel.showForm(
            kindKey,
            kind,
            { id: this.getNewId(kind), x: this.selectedTile.x, y: this.selectedTile.y },
            ({ factoryName, props }) => this.saveEntry(kindKey, factoryName, props),
            () => this.closePanel()
        );
    }

    // Sends plain data only; the dev server validates it and builds the line of level code.
    async saveEntry(kindKey, factoryName, props) {
        try {
            await postToEditorServer(ADD_ENTRY_ENDPOINT, {
                level: this.levelId,
                kind: kindKey,
                factoryName,
                props,
            });
        } catch (error) {
            window.alert(`Saving failed: ${error.message}`);
            return;
        }
        // No manual reload: Vite sees the changed level file and reloads the page itself
        // (only then is the fresh module served). The camera position survives it via the URL.
        this.saveCameraToUrl();
    }

    // ====== EDITING OBJECTS ======

    // Opens the form of an entry found on the clicked tile, filled with the values from the
    // level file; the entry stays highlighted while its form is open.
    openEditForm(entry) {
        const { kindKey, factoryName, props } = entry.edit;
        const kind = EDITOR_OBJECT_KINDS[kindKey];
        this.panel.showForm(
            kindKey,
            kind,
            { id: kind.id === null ? null : (props[kind.id.field] ?? null) },
            ({ factoryName: newFactoryName, props: newProps }) =>
                this.replaceEntry(entry, kindKey, newFactoryName, newProps),
            () => this.closePanel(),
            { factoryName, props }
        );
        this.setEntriesToDelete([entry]);
    }

    // Like saveEntry, but the server swaps the line the entry came from (it checks that the
    // line is still there). Vite reloads the page like after saving.
    async replaceEntry(entry, kindKey, factoryName, props) {
        try {
            await postToEditorServer(REPLACE_ENTRY_ENDPOINT, {
                level: this.levelId,
                entry: { section: entry.section, lineIndex: entry.lineIndex, line: entry.line },
                kind: kindKey,
                factoryName,
                props,
            });
        } catch (error) {
            window.alert(`Saving failed: ${error.message}`);
            return;
        }
        this.saveCameraToUrl();
    }

    // ====== DELETING OBJECTS ======

    setEntriesToDelete(entries) {
        this.entriesToDelete = entries;
        this.deleteRects = entries.flatMap((entry) => entry.rects);
    }

    // Asks the dev server which entries of the level file occupy the tile; they get
    // highlighted and listed in the panel. The answer is ignored when another tile was
    // clicked (or the panel closed) in the meantime.
    async findEntriesAtTile(tile) {
        try {
            const { entries } = await postToEditorServer(FIND_ENTRIES_ENDPOINT, {
                level: this.levelId,
                tile,
            });
            if (this.selectedTile !== tile || !this.panel.isKindMenuShown) {
                return;
            }
            this.setEntriesToDelete(entries);
            this.panel.showDeleteSection(
                entries,
                (entriesToRemove) => this.deleteEntries(entriesToRemove),
                (entriesToPreview) => this.setEntriesToDelete(entriesToPreview),
                (entry) => this.openEditForm(entry)
            );
        } catch (error) {
            if (this.selectedTile === tile) {
                this.panel.showDeleteError(error.message);
            }
        }
    }

    // Sends back only what the server found (section, line index and its text); the server
    // checks that the line is still there. Vite reloads the page like after saving.
    async deleteEntries(entries) {
        try {
            await postToEditorServer(DELETE_ENTRIES_ENDPOINT, {
                level: this.levelId,
                entries: entries.map(({ section, lineIndex, line }) => ({
                    section,
                    lineIndex,
                    line,
                })),
            });
        } catch (error) {
            window.alert(`Deleting failed: ${error.message}`);
            return;
        }
        this.saveCameraToUrl();
    }

    // ====== UNDO ======

    // Reverts the most recent change (added or deleted entries); Vite reloads the page
    // like after saving.
    async undoLastEntry() {
        try {
            await postToEditorServer(UNDO_ENDPOINT, { level: this.levelId });
        } catch (error) {
            window.alert(`Undo failed: ${error.message}`);
        }
    }
}
