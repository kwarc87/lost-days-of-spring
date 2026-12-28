import { GameFactory } from "../factories/GameFactory.js";

export const LEVEL_003 = {
    worldSize: {
        width: GameFactory.GRID * 140,
        height: GameFactory.GRID * 280,
    },
    playerStart: {
        x: GameFactory.GRID * 1,
        y: GameFactory.GRID * 271.75,
    },
    background: GameFactory.backgrounds.planetStars(),
    platforms: [
        GameFactory.grid.solid({ id: 1, x: -1, y: 277, w: 142, h: 4, layout: "groundBrick" }),
        GameFactory.grid.solid({ id: 2, x: 8, y: 269, w: 8, h: 4 }),
        GameFactory.grid.solid({ id: 3, x: 20, y: 275, w: 2, h: 2, layout: "box001" }),
        GameFactory.grid.solid({ id: 4, x: 13, y: 267, w: 2, h: 2, layout: "box001" }),
        GameFactory.grid.solid({ id: 5, x: 32, y: 275, w: 2, h: 2, layout: "box001" }),
        GameFactory.grid.solid({ id: 6, x: 34, y: 275, w: 2, h: 2, layout: "box001" }),
        GameFactory.grid.solid({ id: 7, x: 33, y: 273, w: 2, h: 2, layout: "box001" }),
        GameFactory.grid.solid({ id: 8, x: 47, y: 275, w: 2, h: 2, layout: "metal" }),
        GameFactory.grid.solid({ id: 9, x: 22, y: 275, w: 2, h: 2, layout: "metal" }),
        GameFactory.grid.solid({ id: 10, x: 22, y: 269, w: 4, h: 1, layout: "board" }),
        GameFactory.grid.solid({ id: 11, x: 39, y: 271, w: 4, h: 1, layout: "board" }),
        GameFactory.grid.solid({ id: 12, x: 31, y: 262, w: 4, h: 1, layout: "bridge002" }),
        GameFactory.grid.solid({ id: 13, x: 35, y: 262, w: 4, h: 1, layout: "pipeHorizontal" }),
        GameFactory.grid.solid({ id: 14, x: 39, y: 262, w: 4, h: 1, layout: "bridge003" }),
        GameFactory.grid.solid({ id: 15, x: 43, y: 262, w: 2, h: 1, layout: "bridge004" }),
        GameFactory.grid.solid({ id: 16, x: 52, y: 266, w: 8, h: 1, layout: "board" }),
        GameFactory.grid.solid({ id: 17, x: 52, y: 267, w: 8, h: 3 }),
        GameFactory.grid.solid({ id: 18, x: 67, y: 266, w: 6, h: 4 }),
        GameFactory.grid.solid({ id: 19, x: 80, y: 275, w: 4, h: 6, layout: "groundBrick" }),
        GameFactory.grid.solid({ id: 20, x: 94, y: 275, w: 4, h: 6, layout: "groundBrick" }),
    ],
    preBackgroundItems: [
        GameFactory.grid.environment.computer002({ x: 10, y: 269 }),
        GameFactory.grid.environment.computer002({ x: 39, y: 262 }),
    ],
    backgroundItems: [
        GameFactory.grid.environment.plate001({ x: 69, y: 266, flipHorizontal: true }),
        GameFactory.grid.environment.plate001({ x: 54, y: 267 }),
        GameFactory.grid.environment.terminalDirection({ x: 68, y: 267, direction: "noise" }),
        GameFactory.grid.environment.terminalDirection({ x: 13, y: 270, direction: "noise" }),
    ],
    preForegroundItems: [],
    foregroundItems: [
        GameFactory.grid.environment.rock001({ x: 10, y: 270.5 }),
        GameFactory.grid.environment.rock001({ x: 62, y: 279 }),
        GameFactory.grid.environment.rock001({ x: 40, y: 278.5 }),
        GameFactory.grid.environment.rock001({ x: 133, y: 279 }),
    ],
    pools: [GameFactory.grid.pool({ id: 3, x: 84, y: 275, w: 10, h: 5 })],
    exits: [],
    collectibles: {
        coins: [],
        splinters: [],
        artifacts: [],
    },
};
