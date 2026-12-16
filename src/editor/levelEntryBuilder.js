// Turns validated form values into one line of level source code, e.g.
// GameFactory.grid.solid({ id: 16, x: 10, y: 120, w: 3, h: 1, layout: "metal" }),
// buildEntryLine runs on the dev server (level-editor-plugin.js), the id helpers in the editor.

export function findFirstFreeId(usedIds, firstId) {
    let id = firstId;
    while (usedIds.has(id)) {
        id++;
    }
    return id;
}

// A block of ids (e.g. startId of rectOfCollectibles) has an unknown size up front,
// so it starts after the highest used id – then it can never overlap existing ids.
export function findIdAfterHighest(usedIds, firstId) {
    return Math.max(firstId - 1, ...usedIds) + 1;
}

function formatValue(value) {
    if (Array.isArray(value)) {
        return `[${value.map(formatValue).join(", ")}]`;
    }
    return typeof value === "string" ? JSON.stringify(value) : String(value);
}

// keptCode: source text of the kept props (see keptProps in editorObjectKinds.js), copied
// as it is, e.g. { message: "MESSAGES.LEVEL_2.ARTIFACTS.CD001" }.
export function buildEntryLine(kind, factoryName, formProps, keptCode = {}) {
    const props = { ...formProps, ...kind.fixedProps };
    const args = Object.entries(props)
        .map(([key, value]) => `${key}: ${keptCode[key] ?? formatValue(value)}`)
        .join(", ");
    // Some factories (e.g. grass, rowOfSpikes) return an array that must be spread.
    const returnsArray = Array.isArray(kind.factoryOwner[factoryName](props));
    const spread = returnsArray ? "..." : "";
    return `${spread}${kind.factoryPath}.${factoryName}({ ${args} }),`;
}
