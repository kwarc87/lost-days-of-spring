import { rectsCollide } from "../utils/collision.js";

// Which world rectangles (px) the objects of a level section occupy. Runs on the dev server
// (level-editor-plugin.js finds the entries under a clicked tile) and sends the rectangles to
// the editor, so it highlights exactly what will be deleted.

const hasRect = (obj) => [obj.x, obj.y, obj.w, obj.h].every(Number.isFinite);

// Section-specific shapes; every other object is a plain { x, y, w, h } box.
const RECTS_BY_SECTION = {
    // A pool is built from a water zone and the solid body below it
    pools: (pool) => [pool.waterZone, ...pool.platforms],
};

export function getObjectRects(section, obj) {
    const getRects = RECTS_BY_SECTION[section];
    const rects = getRects
        ? getRects(obj)
        : hasRect(obj)
          ? [{ x: obj.x, y: obj.y, w: obj.w, h: obj.h }]
          : [];
    // Only the first rectangle carries the id, so the editor draws one label per object
    return rects.map((rect, index) => (index === 0 ? { ...rect, id: obj.id } : rect));
}

// All rectangles of the objects one line of level code produced (a line may produce many,
// e.g. a row of coins). Returns only the rectangles, so the response stays small.
export function getEntryRects(section, objects) {
    return objects.flatMap((obj) => getObjectRects(section, obj));
}

export function isTileHit(rects, tile, gridSize) {
    const tileRect = { x: tile.x * gridSize, y: tile.y * gridSize, w: gridSize, h: gridSize };
    return rects.some((rect) => rectsCollide(rect, tileRect));
}
