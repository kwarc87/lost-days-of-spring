// Form fields prefilled from the clicked tile, and which tile axis each one takes.
const TILE_PROP_AXIS = { x: "x", y: "y", startX: "x", startY: "y", targetX: "x", targetY: "y" };

// Right-side DOM panel: first a menu with object kinds, then a small properties form.
// A separate left-side panel (deleteElement) lists the objects that can be deleted on the
// clicked tile, so the number of delete buttons never moves the buttons of the right panel.
// Knows nothing about the level or saving – it only reports what the user picked/entered.
export class EditorPanel {
    constructor(element, deleteElement) {
        this.element = element;
        this.deleteElement = deleteElement;
        this.isKindMenuShown = false;
        this.form = null;
    }

    hide() {
        this.isKindMenuShown = false;
        this.element.hidden = true;
        this.element.replaceChildren();
        this.hideDeletePanel();
    }

    show(title, ...children) {
        const heading = document.createElement("h2");
        heading.textContent = title;
        this.isKindMenuShown = false;
        this.form = null;
        this.element.replaceChildren(heading, ...children);
        this.element.hidden = false;
        this.hideDeletePanel();
    }

    hideDeletePanel() {
        this.deleteElement.hidden = true;
        this.deleteElement.replaceChildren();
    }

    // Shown in the delete panel (see showDeleteSection) once the server tells what is on the tile.
    showKindMenu(tile, kinds, onPick, onCancel) {
        const buttons = Object.entries(kinds).map(([kindKey, kind]) =>
            createButton(kind.label, () => onPick(kindKey))
        );
        this.show(
            `Add at x: ${tile.x}, y: ${tile.y}`,
            ...buttons,
            createButton("Cancel", onCancel)
        );
        this.isKindMenuShown = true;
    }

    // The delete panel appears only when there is something to delete or edit. It has one button
    // that deletes all entries under the tile and, when they come from more than one section
    // (layer), one button per section; the (scrollable) list of lines is below the buttons, so
    // the buttons keep their place. A line that can be edited is a button that opens its form
    // (onEdit(entry)). Hovering a button previews what it affects via onPreview(entries). Does
    // nothing when the kind menu is no longer shown (e.g. a form was opened in the meantime).
    showDeleteSection(entries, onDelete, onPreview, onEdit) {
        if (!this.isKindMenuShown) {
            return;
        }
        if (entries.length === 0) {
            this.hideDeletePanel();
            return;
        }
        const heading = document.createElement("h2");
        heading.textContent = "On this tile";
        const list = document.createElement("ul");
        list.className = "editor-delete-list";
        for (const entry of entries) {
            const item = document.createElement("li");
            const text = `${entry.section}: ${entry.line}`;
            if (entry.edit) {
                const editButton = createButton(`Edit ${text}`, () => onEdit(entry));
                editButton.classList.add("editor-edit-button");
                editButton.addEventListener("mouseenter", () => onPreview([entry]));
                item.append(editButton);
            } else {
                item.textContent = text;
            }
            item.title = text;
            list.append(item);
        }
        list.addEventListener("mouseleave", () => onPreview(entries));
        const actions = document.createElement("div");
        actions.className = "editor-delete-actions";
        actions.append(
            createDeleteButton(
                `Delete all ${entries.length} on this tile`,
                entries,
                onDelete,
                onPreview
            )
        );
        const entriesBySection = Map.groupBy(entries, (entry) => entry.section);
        if (entriesBySection.size > 1) {
            for (const [section, sectionEntries] of entriesBySection) {
                actions.append(
                    createDeleteButton(
                        `Delete ${section} (${sectionEntries.length})`,
                        sectionEntries,
                        onDelete,
                        onPreview
                    )
                );
            }
        }
        actions.addEventListener("mouseleave", () => onPreview(entries));
        this.deleteElement.replaceChildren(heading, actions, list);
        this.deleteElement.hidden = false;
    }

    showDeleteError(message) {
        if (!this.isKindMenuShown) {
            return;
        }
        this.deleteElement.replaceChildren(createNote(`Cannot look for objects: ${message}`));
        this.deleteElement.hidden = false;
    }

    // onSave receives { factoryName, props } where props holds only the filled-in fields.
    // `existing` ({ factoryName, props } of a line already in the level) switches to editing:
    // the form starts with its values instead of the clicked tile and remembered ones, and
    // saving does not change what is remembered for new objects.
    showForm(kindKey, kind, { id, x, y }, onSave, onCancel, existing = null) {
        const isEditing = existing !== null;
        const remembered = isEditing
            ? { factoryName: existing.factoryName, fields: {} }
            : loadRememberedForm(kindKey);
        const form = document.createElement("form");
        const factorySelect = createSelect(kind.factoryNames, false);
        restoreControlValue(factorySelect, remembered.factoryName);
        form.append(createRow("factory", factorySelect));

        if (id !== null) {
            const idOutput = document.createElement("output");
            idOutput.textContent = String(id);
            form.append(createRow(kind.id.field, idOutput));
        }

        const tile = { x, y };
        const prefilled = {};
        for (const field of kind.fields) {
            if (!isEditing && field.name in TILE_PROP_AXIS) {
                prefilled[field.name] = tile[TILE_PROP_AXIS[field.name]];
            }
        }
        const inputs = kind.fields.map((field) => {
            const input = createInput(
                field,
                isEditing ? undefined : (prefilled[field.name] ?? field.defaultValue)
            );
            if (isEditing) {
                restoreControlValue(input, toControlValue(field, existing.props[field.name]));
            } else if (!(field.name in prefilled)) {
                restoreControlValue(input, remembered.fields[field.name]);
            }
            form.append(createRow(field.name, input));
            return { field, input };
        });

        const saveButton = document.createElement("button");
        saveButton.type = "submit";
        saveButton.textContent = "Save";
        form.append(saveButton, createButton("Cancel", onCancel));

        form.addEventListener("submit", (e) => {
            e.preventDefault();
            saveButton.disabled = true;
            if (!isEditing) {
                saveRememberedForm(kindKey, factorySelect, inputs, prefilled);
            }
            const props = id === null ? {} : { [kind.id.field]: id };
            for (const { field, input } of inputs) {
                const value = readInputValue(field, input);
                if (value !== null) {
                    props[field.name] = value;
                }
            }
            onSave({ factoryName: factorySelect.value, props }).finally(() => {
                saveButton.disabled = false;
            });
        });

        this.show(isEditing ? `Edit ${kind.label}` : kind.label, form);
        this.form = form;
    }

    // Saves the open form exactly as if the user pressed "Save" (used by the double click).
    submitForm() {
        this.form?.requestSubmit();
    }
}

function createButton(label, onClick) {
    const button = document.createElement("button");
    button.type = "button";
    button.textContent = label;
    button.addEventListener("click", onClick);
    return button;
}

function createDeleteButton(label, entries, onDelete, onPreview) {
    const button = createButton(label, () => onDelete(entries));
    button.classList.add("editor-delete-button");
    button.addEventListener("mouseenter", () => onPreview(entries));
    return button;
}

function createNote(text) {
    const note = document.createElement("p");
    note.className = "editor-note";
    note.textContent = text;
    return note;
}

function createRow(label, control) {
    const row = document.createElement("label");
    const name = document.createElement("span");
    name.textContent = label;
    row.append(name, control);
    return row;
}

function createOption(value) {
    const option = document.createElement("option");
    option.value = value;
    option.textContent = value === "" ? "(default)" : value;
    return option;
}

// withEmptyOption: adds a "(default)" choice that leaves the factory default in place.
// optionGroups (optional): [{ label, options }] shown as <optgroup> sections instead of a flat list.
function createSelect(options, withEmptyOption, optionGroups) {
    const select = document.createElement("select");
    if (withEmptyOption) {
        select.append(createOption(""));
    }
    if (!optionGroups) {
        select.append(...options.map(createOption));
        return select;
    }
    for (const group of optionGroups) {
        const optgroup = document.createElement("optgroup");
        optgroup.label = group.label;
        optgroup.append(...group.options.map(createOption));
        select.append(optgroup);
    }
    return select;
}

function createInput(field, initialValue) {
    if (field.input === "select") {
        return createSelect(field.options, true, field.optionGroups);
    }
    if (field.input === "textarea" || field.input === "textLines") {
        const textarea = document.createElement("textarea");
        textarea.rows = 3;
        textarea.value = initialValue ?? "";
        return textarea;
    }
    const input = document.createElement("input");
    if (field.input === "checkbox") {
        input.type = "checkbox";
        return input;
    }
    input.type = field.input === "numberList" ? "text" : field.input;
    if (field.input === "number") {
        input.step = "any";
    }
    input.value = initialValue ?? "";
    return input;
}

// Lists are shown as text in the form: "1, 2, 3" for numberList, one item per line for textLines.
function toControlValue(field, value) {
    if (!Array.isArray(value)) {
        return value;
    }
    return value.join(field.input === "textLines" ? "\n" : ",");
}

// Returns null for an empty field so it is left out of the saved entry.
function readInputValue(field, input) {
    if (field.input === "checkbox") {
        return input.checked ? true : null;
    }
    if (input.value === "") {
        return null;
    }
    if (field.input === "numberList") {
        return input.value.split(",").map(Number);
    }
    if (field.input === "textLines") {
        return input.value.split("\n").filter((line) => line.trim() !== "");
    }
    return field.input === "number" ? Number(input.value) : input.value;
}

// The editor page reloads after every save (Vite HMR), so the last used form values per kind
// are kept in localStorage. Position (x, y) is never remembered – it comes from the clicked tile.
const REMEMBERED_FORMS_KEY = "ldos_editor_forms";
const LAST_KIND_KEY = "ldos_editor_last_kind";

// The kind last saved from a form; the left double click adds it again.
export function loadLastKindKey() {
    return localStorage.getItem(LAST_KIND_KEY);
}

function loadAllRememberedForms() {
    try {
        return JSON.parse(localStorage.getItem(REMEMBERED_FORMS_KEY)) ?? {};
    } catch {
        return {};
    }
}

function loadRememberedForm(kindKey) {
    const saved = loadAllRememberedForms()[kindKey];
    return { factoryName: saved?.factoryName, fields: saved?.fields ?? {} };
}

function saveRememberedForm(kindKey, factorySelect, inputs, prefilled) {
    const fields = {};
    for (const { field, input } of inputs) {
        if (!(field.name in prefilled)) {
            fields[field.name] = field.input === "checkbox" ? input.checked : input.value;
        }
    }
    const all = loadAllRememberedForms();
    all[kindKey] = { factoryName: factorySelect.value, fields };
    localStorage.setItem(REMEMBERED_FORMS_KEY, JSON.stringify(all));
    localStorage.setItem(LAST_KIND_KEY, kindKey);
}

// Ignores values that no longer exist (e.g. a select option removed from the kinds table).
function restoreControlValue(control, value) {
    if (value === undefined) {
        return;
    }
    if (control.type === "checkbox") {
        control.checked = value === true;
        return;
    }
    if (
        control.tagName === "SELECT" &&
        !Array.from(control.options).some((o) => o.value === value)
    ) {
        return;
    }
    control.value = value;
}
