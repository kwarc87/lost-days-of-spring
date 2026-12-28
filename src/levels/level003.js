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
    ],
    preBackgroundItems: [],
    backgroundItems: [],
    preForegroundItems: [],
    foregroundItems: [
        GameFactory.grid.environment.plant002({ x: 8, y: 142, flipHorizontal: true }),
        GameFactory.grid.environment.rock001({ x: 10, y: 270.5 }),
    ],
    exits: [],
    collectibles: {
        coins: [],
        splinters: [],
        artifacts: [],
    },
};
