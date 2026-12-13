import { GameFactory } from "../factories/GameFactory.js";

// Spatial hash grid for objects that never move. The world is split into square cells and
// every object is registered in each cell it overlaps, so "what is near the camera?" only
// looks at a few cells instead of testing every object in the level.
// The query returns a superset of the visible objects (exact culling still happens in
// drawEntity), in their original order, so the draw order does not change.

// 8×8 tiles: a 1920×1080 camera (plus culling margin) touches about 6×4 cells.
const DEFAULT_CELL_SIZE = GameFactory.GRID * 8;

// Packs (col, row) into one number for the Map key; rows stay far below the stride.
const CELL_KEY_STRIDE = 1 << 16;
const byAscendingIndex = (a, b) => a - b;

function cellKey(col, row) {
    return col * CELL_KEY_STRIDE + row;
}

export class SpatialGrid {
    constructor(items, cellSize = DEFAULT_CELL_SIZE) {
        this.items = items;
        this.cellSize = cellSize;
        this.cells = new Map();
        // Per-query de-duplication: an object spanning several cells is collected once.
        this.seenAtQuery = new Uint32Array(items.length);
        this.queryId = 0;
        this.indices = [];
        this.result = [];

        items.forEach((item, index) => {
            const w = (item.w ?? 0) * (item.repeatX ?? 1);
            const h = (item.h ?? 0) * (item.repeatY ?? 1);
            const col0 = Math.floor(item.x / cellSize);
            const col1 = Math.floor((item.x + w) / cellSize);
            const row0 = Math.floor(item.y / cellSize);
            const row1 = Math.floor((item.y + h) / cellSize);
            for (let col = col0; col <= col1; col++) {
                for (let row = row0; row <= row1; row++) {
                    const key = cellKey(col, row);
                    let cell = this.cells.get(key);
                    if (!cell) {
                        cell = [];
                        this.cells.set(key, cell);
                    }
                    cell.push(index);
                }
            }
        });
    }

    // Returns the objects overlapping the rectangle. The array is reused by the next query.
    query(x, y, w, h) {
        this.queryId++;
        const indices = this.indices;
        indices.length = 0;

        const col0 = Math.floor(x / this.cellSize);
        const col1 = Math.floor((x + w) / this.cellSize);
        const row0 = Math.floor(y / this.cellSize);
        const row1 = Math.floor((y + h) / this.cellSize);
        for (let col = col0; col <= col1; col++) {
            for (let row = row0; row <= row1; row++) {
                const cell = this.cells.get(cellKey(col, row));
                if (!cell) {
                    continue;
                }
                for (const index of cell) {
                    if (this.seenAtQuery[index] !== this.queryId) {
                        this.seenAtQuery[index] = this.queryId;
                        indices.push(index);
                    }
                }
            }
        }

        indices.sort(byAscendingIndex);
        const result = this.result;
        result.length = indices.length;
        for (let i = 0; i < indices.length; i++) {
            result[i] = this.items[indices[i]];
        }
        return result;
    }
}
