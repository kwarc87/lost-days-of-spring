// Counters shown in the right-top corner card: one row per object type of the loaded level.
// `group` is a key of ID_GROUPS in LevelEditor.js (the lists of loaded objects of that type).
export const EDITOR_STATS_ROWS = [
    { group: "coins", label: "Coins", color: "#f5c542" },
    { group: "splinters", label: "Splinters", color: "#4fc3f7" },
    { group: "artifacts", label: "Artifacts", color: "#c084fc" },
    { group: "enemies", label: "Enemies", color: "#ef4444" },
    { group: "cannons", label: "Cannons", color: "#9ca3af" },
    { group: "checkpoints", label: "Checkpoints", color: "#4ade80" },
];

// Read-only DOM card (like EditorPanel it knows nothing about the level): it only renders the
// numbers it is given. The level reloads after every save, so the numbers are set once on load.
export class EditorStats {
    constructor(element) {
        this.element = element;
    }

    // counts: { [group]: number }
    show(counts) {
        const rows = EDITOR_STATS_ROWS.map(({ group, label, color }) =>
            createRow(label, color, counts[group])
        );
        this.element.replaceChildren(...rows);
        this.element.hidden = false;
    }
}

function createRow(label, color, count) {
    const row = document.createElement("div");
    row.className = "editor-stats-row";

    const swatch = document.createElement("span");
    swatch.className = "editor-stats-swatch";
    swatch.style.background = color;

    const name = document.createElement("span");
    name.className = "editor-stats-label";
    name.textContent = label;

    const value = document.createElement("span");
    value.className = "editor-stats-count";
    value.textContent = String(count);

    row.append(swatch, name, value);
    return row;
}
