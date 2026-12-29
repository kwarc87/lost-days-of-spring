import {
    repeatHorizontal3x3,
    alternatingTiles3x3,
    oneDirectionBoard3x3,
    repeatAllTiles3x3,
    repeatTopRowOnly3x3,
    repeatTopBand3x3,
    topCap3x3,
    bottomCap3x3,
    leftCap3x3,
    rightCap3x3,
    topLeftEdgeCap3x3,
    topRightEdgeCap3x3,
    leftBottomEdgeCap3x3,
    leftTopEdgeCap3x3,
    rightBottomEdgeCap3x3,
    rightTopEdgeCap3x3,
    bottomLeftEdgeCap3x3,
    bottomRightEdgeCap3x3,
    horizontalConnector3x3,
    horizontalConnectorRightClean3x3,
    horizontalConnectorLeftClean3x3,
    horizontalConnectorTopClean3x3,
    horizontalConnectorBottomClean3x3,
    horizontalConnectorBothClean3x3,
    verticalConnector3x3,
    verticalConnector3x3TopClean,
    verticalConnector3x3BottomClean,
    verticalConnector3x3BothClean,
    onlyLeft,
    onlyRight,
    onlyBottom,
    onlyTop,
    onlyBottomClean,
    onlyTopClean,
    oneLineTop,
    oneLineBottom,
    oneLineLeft,
    oneLineRight,
    onlyTopLeftClean,
    onlyTopRightClean,
    onlyLeftClean,
    onlyRightClean,
    onlyRightTopClean,
    onlyRightBottomClean,
    onlyLeftTopClean,
    onlyLeftBottomClean,
    verticalConnector3x3RightClean,
    verticalConnector3x3LeftClean,
    topLeftCorner3x3,
    topRightCorner3x3,
    bottomLeftCorner3x3,
    bottomRightCorner3x3,
} from "./PlatformHelpers.js";
import { getImg } from "../utils/imgCache.js";
import { GameFactory } from "../factories/GameFactory.js";

const BASE_TILESET = {
    path: "textures/tilesets.png",
    tileWidthSrc: 16,
    tileHeightSrc: 16,
    scale: GameFactory.SCALE,
};

// Bridge sprites overhang their hitbox (padTop/padBottom), so with h > 1 the rows are drawn
// bottom-up: the upper row ends up on top and its overhang is not covered by the row below.
const BRIDGE_TILESET = {
    ...BASE_TILESET,
    drawRowsBottomUp: true,
};

const TILESET_2 = {
    ...BASE_TILESET,
    path: "textures/tilesets-2.png",
};

const GROUND_FULL = {
    tLeft: { x: 208, y: 112, padLeft: 4, padTop: 5 },
    tMid: [
        { x: 224, y: 112, padTop: 5 },
        { x: 240, y: 112, padTop: 5 },
    ],
    tRight: { x: 256, y: 112, padRight: 4, padTop: 5 },

    left: [
        { x: 208, y: 128, padLeft: 4 },
        { x: 208, y: 144, padLeft: 4 },
    ],
    mid: { x: 224, y: 128 },

    right: [
        { x: 256, y: 128, padRight: 4 },
        { x: 256, y: 144, padRight: 4 },
    ],

    bLeft: { x: 208, y: 162, padLeft: 4, padBottom: 8 },
    bMid: [
        { x: 224, y: 162, padBottom: 8 },
        { x: 240, y: 162, padBottom: 8 },
    ],
    bRight: { x: 256, y: 162, padRight: 4, padBottom: 8 },
};

const BASE_CRACKS_TILESET = {
    path: "textures/tilesets.png",
    tileWidthSrc: 16,
    tileHeightSrc: 16,
    scale: GameFactory.SCALE,
};

const CRACKS_FULL = {
    tLeft: { x: 208, y: 192, padLeft: 4, padTop: 5 },
    tMid: [
        { x: 224, y: 192, padTop: 5 },
        { x: 240, y: 192, padTop: 5 },
    ],
    tRight: { x: 256, y: 192, padRight: 4, padTop: 5 },

    left: [
        { x: 208, y: 208, padLeft: 4 },
        { x: 208, y: 224, padLeft: 4 },
    ],
    mid: { x: 224, y: 208 },

    right: [
        { x: 256, y: 208, padRight: 4 },
        { x: 256, y: 224, padRight: 4 },
    ],

    bLeft: { x: 208, y: 242, padLeft: 4, padBottom: 8 },
    bMid: [
        { x: 224, y: 242, padBottom: 8 },
        { x: 240, y: 242, padBottom: 8 },
    ],
    bRight: { x: 256, y: 242, padRight: 4, padBottom: 8 },
};

export const platformCaves = {
    ground: {
        ...BASE_TILESET,
        midFill: "#3b1158",
        sprites: GROUND_FULL,
    },

    groundTopCap: {
        ...BASE_TILESET,
        sprites: topCap3x3(GROUND_FULL),
    },
    groundBottomCap: {
        ...BASE_TILESET,
        sprites: bottomCap3x3(GROUND_FULL),
    },
    groundLeftCap: {
        ...BASE_TILESET,
        sprites: leftCap3x3(GROUND_FULL),
    },
    groundRightCap: {
        ...BASE_TILESET,
        sprites: rightCap3x3(GROUND_FULL),
    },

    groundTopLeftEdgeCap: {
        ...BASE_TILESET,
        sprites: topLeftEdgeCap3x3(GROUND_FULL),
    },
    groundTopRightEdgeCap: {
        ...BASE_TILESET,
        sprites: topRightEdgeCap3x3(GROUND_FULL),
    },

    groundBottomLeftEdgeCap: {
        ...BASE_TILESET,
        sprites: bottomLeftEdgeCap3x3(GROUND_FULL),
    },
    groundBottomRightEdgeCap: {
        ...BASE_TILESET,
        sprites: bottomRightEdgeCap3x3(GROUND_FULL),
    },

    groundLeftBottomEdgeCap: {
        ...BASE_TILESET,
        sprites: leftBottomEdgeCap3x3(GROUND_FULL),
    },
    groundLeftTopEdgeCap: {
        ...BASE_TILESET,
        sprites: leftTopEdgeCap3x3(GROUND_FULL),
    },

    groundRightBottomEdgeCap: {
        ...BASE_TILESET,
        sprites: rightBottomEdgeCap3x3(GROUND_FULL),
    },
    groundRightTopEdgeCap: {
        ...BASE_TILESET,
        sprites: rightTopEdgeCap3x3(GROUND_FULL),
    },

    groundTopLeftCorner: {
        ...BASE_TILESET,
        sprites: topLeftCorner3x3(GROUND_FULL),
    },
    groundTopRightCorner: {
        ...BASE_TILESET,
        sprites: topRightCorner3x3(GROUND_FULL),
    },
    groundBottomLeftCorner: {
        ...BASE_TILESET,
        sprites: bottomLeftCorner3x3(GROUND_FULL),
    },
    groundBottomRightCorner: {
        ...BASE_TILESET,
        sprites: bottomRightCorner3x3(GROUND_FULL),
    },

    groundHorizontalConnector: {
        ...BASE_TILESET,
        sprites: horizontalConnector3x3(GROUND_FULL),
    },
    groundHorizontalConnectorLeftClean: {
        ...BASE_TILESET,
        sprites: horizontalConnectorLeftClean3x3(GROUND_FULL),
    },
    groundHorizontalConnectorRightClean: {
        ...BASE_TILESET,
        sprites: horizontalConnectorRightClean3x3(GROUND_FULL),
    },
    groundHorizontalConnectorTopClean: {
        ...BASE_TILESET,
        sprites: horizontalConnectorTopClean3x3(GROUND_FULL),
    },
    groundHorizontalConnectorBottomClean: {
        ...BASE_TILESET,
        sprites: horizontalConnectorBottomClean3x3(GROUND_FULL),
    },
    groundHorizontalConnectorBothClean: {
        ...BASE_TILESET,
        sprites: horizontalConnectorBothClean3x3(GROUND_FULL),
    },
    groundVerticalConnector: {
        ...BASE_TILESET,
        sprites: verticalConnector3x3(GROUND_FULL),
    },
    groundVerticalConnectorBottomClean: {
        ...BASE_TILESET,
        sprites: verticalConnector3x3BottomClean(GROUND_FULL),
    },
    groundVerticalConnectorTopClean: {
        ...BASE_TILESET,
        sprites: verticalConnector3x3TopClean(GROUND_FULL),
    },
    groundVerticalConnectorLeftClean: {
        ...BASE_TILESET,
        sprites: verticalConnector3x3LeftClean(GROUND_FULL),
    },
    groundVerticalConnectorRightClean: {
        ...BASE_TILESET,
        sprites: verticalConnector3x3RightClean(GROUND_FULL),
    },
    groundVerticalConnectorBothClean: {
        ...BASE_TILESET,
        sprites: verticalConnector3x3BothClean(GROUND_FULL),
    },

    groundOnlyBottom: {
        ...BASE_TILESET,
        sprites: onlyBottom(GROUND_FULL),
    },
    groundOnlyBottomClean: {
        ...BASE_TILESET,
        sprites: onlyBottomClean(GROUND_FULL),
    },
    groundOnlyTop: {
        ...BASE_TILESET,
        sprites: onlyTop(GROUND_FULL),
    },
    groundOnlyTopClean: {
        ...BASE_TILESET,
        sprites: onlyTopClean(GROUND_FULL),
    },

    groundOnlyLeft: {
        ...BASE_TILESET,
        sprites: onlyLeft(GROUND_FULL),
    },
    groundOnlyLeftClean: {
        ...BASE_TILESET,
        sprites: onlyLeftClean(GROUND_FULL),
    },
    groundOnlyRight: {
        ...BASE_TILESET,
        sprites: onlyRight(GROUND_FULL),
    },
    groundOnlyRightClean: {
        ...BASE_TILESET,
        sprites: onlyRightClean(GROUND_FULL),
    },

    groundOneLineTop: {
        ...BASE_TILESET,
        sprites: oneLineTop(GROUND_FULL),
    },
    groundOneLineBottom: {
        ...BASE_TILESET,
        sprites: oneLineBottom(GROUND_FULL),
    },
    groundOneLineLeft: {
        ...BASE_TILESET,
        sprites: oneLineLeft(GROUND_FULL),
    },
    groundOneLineRight: {
        ...BASE_TILESET,
        sprites: oneLineRight(GROUND_FULL),
    },

    cracks: {
        ...BASE_CRACKS_TILESET,
        midFill: "#3b1158",
        sprites: CRACKS_FULL,
    },
    cracksTopCap: {
        ...BASE_CRACKS_TILESET,
        sprites: topCap3x3(CRACKS_FULL),
    },
    cracksBottomCap: {
        ...BASE_CRACKS_TILESET,
        sprites: bottomCap3x3(CRACKS_FULL),
    },
    cracksLeftCap: {
        ...BASE_CRACKS_TILESET,
        sprites: leftCap3x3(CRACKS_FULL),
    },
    cracksRightCap: {
        ...BASE_CRACKS_TILESET,
        sprites: rightCap3x3(CRACKS_FULL),
    },
    cracksTopLeftEdgeCap: {
        ...BASE_CRACKS_TILESET,
        sprites: topLeftEdgeCap3x3(CRACKS_FULL),
    },
    cracksTopRightEdgeCap: {
        ...BASE_CRACKS_TILESET,
        sprites: topRightEdgeCap3x3(CRACKS_FULL),
    },
    cracksLeftBottomEdgeCap: {
        ...BASE_CRACKS_TILESET,
        sprites: leftBottomEdgeCap3x3(CRACKS_FULL),
    },
    cracksLeftTopEdgeCap: {
        ...BASE_CRACKS_TILESET,
        sprites: leftTopEdgeCap3x3(CRACKS_FULL),
    },
    cracksRightBottomEdgeCap: {
        ...BASE_CRACKS_TILESET,
        sprites: rightBottomEdgeCap3x3(CRACKS_FULL),
    },
    cracksRightTopEdgeCap: {
        ...BASE_CRACKS_TILESET,
        sprites: rightTopEdgeCap3x3(CRACKS_FULL),
    },
    cracksHorizontalConnector: {
        ...BASE_CRACKS_TILESET,
        sprites: horizontalConnector3x3(CRACKS_FULL),
    },
    cracksHorizontalConnectorRightClean: {
        ...BASE_CRACKS_TILESET,
        sprites: horizontalConnectorRightClean3x3(CRACKS_FULL),
    },
    cracksHorizontalConnectorLeftClean: {
        ...BASE_CRACKS_TILESET,
        sprites: horizontalConnectorLeftClean3x3(CRACKS_FULL),
    },
    cracksVerticalConnector: {
        ...BASE_CRACKS_TILESET,
        sprites: verticalConnector3x3(CRACKS_FULL),
    },
    cracksVerticalConnectorTopClean: {
        ...BASE_CRACKS_TILESET,
        sprites: verticalConnector3x3TopClean(CRACKS_FULL),
    },
    cracksVerticalConnectorBottomClean: {
        ...BASE_CRACKS_TILESET,
        sprites: verticalConnector3x3BottomClean(CRACKS_FULL),
    },
    cracksVerticalConnectorRightClean: {
        ...BASE_CRACKS_TILESET,
        sprites: verticalConnector3x3RightClean(CRACKS_FULL),
    },
    cracksVerticalConnectorLeftClean: {
        ...BASE_CRACKS_TILESET,
        sprites: verticalConnector3x3LeftClean(CRACKS_FULL),
    },
    cracksVerticalConnectorBothClean: {
        ...BASE_CRACKS_TILESET,
        sprites: verticalConnector3x3BothClean(CRACKS_FULL),
    },
    cracksOnlyLeft: {
        ...BASE_CRACKS_TILESET,
        sprites: onlyLeft(CRACKS_FULL),
    },
    cracksOnlyRight: {
        ...BASE_CRACKS_TILESET,
        sprites: onlyRight(CRACKS_FULL),
    },
    cracksOnlyRightBothClean: {
        ...BASE_CRACKS_TILESET,
        sprites: onlyRightClean(CRACKS_FULL),
    },
    cracksOnlyRightTopClean: {
        ...BASE_CRACKS_TILESET,
        sprites: onlyRightTopClean(CRACKS_FULL),
    },
    cracksOnlyRightBottomClean: {
        ...BASE_CRACKS_TILESET,
        sprites: onlyRightBottomClean(CRACKS_FULL),
    },
    cracksOnlyLeftBothClean: {
        ...BASE_CRACKS_TILESET,
        sprites: onlyLeftClean(CRACKS_FULL),
    },
    cracksOnlyLeftTopClean: {
        ...BASE_CRACKS_TILESET,
        sprites: onlyLeftTopClean(CRACKS_FULL),
    },
    cracksOnlyLeftBottomClean: {
        ...BASE_CRACKS_TILESET,
        sprites: onlyLeftBottomClean(CRACKS_FULL),
    },
    cracksOnlyBottom: {
        ...BASE_CRACKS_TILESET,
        sprites: onlyBottom(CRACKS_FULL),
    },
    cracksOnlyBottomBothClean: {
        ...BASE_CRACKS_TILESET,
        sprites: onlyBottomClean(CRACKS_FULL),
    },
    cracksOnlyTop: {
        ...BASE_CRACKS_TILESET,
        sprites: onlyTop(CRACKS_FULL),
    },
    cracksOnlyTopLeftClean: {
        ...BASE_CRACKS_TILESET,
        sprites: onlyTopLeftClean(CRACKS_FULL),
    },
    cracksOnlyTopRightClean: {
        ...BASE_CRACKS_TILESET,
        sprites: onlyTopRightClean(CRACKS_FULL),
    },
    plain: {
        ...BASE_CRACKS_TILESET,
        sprites: repeatAllTiles3x3(CRACKS_FULL.mid),
    },
    board: {
        ...BASE_TILESET,
        sprites: repeatHorizontal3x3({ x: 32, y: 16 }, { x: 128, y: 16 }, { x: 96, y: 16 }),
    },
    water: {
        ...BASE_TILESET,
        tileWidthSrc: 16,
        tileHeightSrc: 16,
        bodyFill: "#2a6091",
        sprites: repeatTopRowOnly3x3({ x: 352, y: 48 }),
    },
    groundBrick: {
        ...TILESET_2,
        bodyFill: "#3b1158",
        sprites: repeatTopBand3x3({ x: 16, y: 64, widthTiles: 4, heightTiles: 2 }),
    },
    boardOneDirection: {
        ...BASE_TILESET,
        sprites: oneDirectionBoard3x3({ x: 32, y: 16 }),
    },
    boardOneDirectionLeftCap: {
        ...BASE_TILESET,
        sprites: oneDirectionBoard3x3({ x: 32, y: 16, connectorRight: { x: 128, y: 16 } }),
    },
    boardOneDirectionRightCap: {
        ...BASE_TILESET,
        sprites: oneDirectionBoard3x3({ x: 32, y: 16, connectorLeft: { x: 128, y: 16 } }),
    },
    boardRightCap: {
        ...BASE_TILESET,
        sprites: repeatHorizontal3x3({ x: 128, y: 16 }, { x: 128, y: 16 }, { x: 96, y: 16 }),
    },
    boardLeftCap: {
        ...BASE_TILESET,
        sprites: repeatHorizontal3x3({ x: 32, y: 16 }, { x: 128, y: 16 }, { x: 128, y: 16 }),
    },
    boardConnector: {
        ...BASE_TILESET,
        sprites: repeatAllTiles3x3({ x: 128, y: 16 }),
    },
    ice: {
        ...BASE_TILESET,
        sprites: repeatHorizontal3x3({ x: 208, y: 356 }, { x: 304, y: 356 }, { x: 272, y: 356 }),
    },
    iceOneDirection: {
        ...BASE_TILESET,
        sprites: oneDirectionBoard3x3({ x: 208, y: 356 }),
    },
    boardTemporary: {
        ...BASE_TILESET,
        sprites: repeatHorizontal3x3({ x: 208, y: 411 }, { x: 304, y: 411 }, { x: 272, y: 411 }),
    },
    boardTemporaryOneDirection: {
        ...BASE_TILESET,
        sprites: oneDirectionBoard3x3({ x: 208, y: 411 }),
    },
    boardTemporaryRightCap: {
        ...BASE_TILESET,
        sprites: repeatHorizontal3x3({ x: 304, y: 411 }, { x: 304, y: 411 }, { x: 272, y: 411 }),
    },
    boardTemporaryLeftCap: {
        ...BASE_TILESET,
        sprites: repeatHorizontal3x3({ x: 208, y: 411 }, { x: 304, y: 411 }, { x: 304, y: 411 }),
    },
    temporarySpringWall: {
        ...BASE_TILESET,
        sprites: repeatAllTiles3x3({ x: 336, y: 411 }),
    },
    // temporarySpringWall rotated for horizontal platforms
    temporarySpringGround: {
        ...BASE_TILESET,
        sprites: repeatAllTiles3x3({ x: 364, y: 411 }),
    },
    booster: {
        ...BASE_TILESET,
        sprites: repeatHorizontal3x3(
            { x: 208, y: 16, padLeft: 6 },
            { x: 208, y: 16 },
            { x: 272, y: 16, padRight: 6 }
        ),
    },
    boosterTemporary: {
        ...BASE_TILESET,
        sprites: repeatHorizontal3x3(
            { x: 208, y: 384, padLeft: 6 },
            { x: 208, y: 384 },
            { x: 272, y: 384, padRight: 6 }
        ),
    },
    pipeVertical: {
        ...BASE_TILESET,
        sprites: repeatAllTiles3x3({ x: 304, y: 16 }),
    },
    pipeHorizontal: {
        ...BASE_TILESET,
        sprites: repeatAllTiles3x3({ x: 176, y: 16, padBottom: 1, offsetY: 1 }),
    },
    brick001: {
        ...BASE_TILESET,
        path: "textures/tilesets.png",
        sprites: repeatAllTiles3x3({ x: 240, y: 294 }),
    },
    brick002: {
        ...BASE_TILESET,
        path: "textures/tilesets.png",
        sprites: repeatAllTiles3x3({ x: 256, y: 294 }),
    },
    brickPink001: {
        ...BASE_TILESET,
        path: "textures/tilesets.png",
        sprites: repeatAllTiles3x3({ x: 336, y: 16 }),
    },
    brickPink002: {
        ...BASE_TILESET,
        path: "textures/tilesets.png",
        sprites: repeatAllTiles3x3({ x: 352, y: 16 }),
    },
    // only 2 units size is allowed
    metal: {
        ...BASE_TILESET,
        tileWidthSrc: 32,
        tileHeightSrc: 32,
        sprites: repeatAllTiles3x3({ x: 0, y: 452 }),
    },
    metalSmall: {
        ...BASE_TILESET,
        tileWidthSrc: 16,
        tileHeightSrc: 16,
        sprites: repeatAllTiles3x3({ x: 16, y: 160 }),
    },
    // fragile001 is a single 16 px tile, so any w and h work
    fragile001: {
        ...BASE_TILESET,
        sprites: repeatAllTiles3x3({ x: 240, y: 80 }),
    },
    fragilePink: {
        ...BASE_TILESET,
        sprites: repeatAllTiles3x3({ x: 208, y: 80 }),
    },
    // only 2 units size is allowed
    box001: {
        ...BASE_TILESET,
        tileWidthSrc: 32,
        tileHeightSrc: 32,
        sprites: repeatAllTiles3x3({ x: 464, y: 112 }),
    },
    // trigger: only 2 x 4 units size (or multiples of it) is allowed
    trigger: {
        ...BASE_TILESET,
        tileWidthSrc: 32,
        tileHeightSrc: 64,
        sprites: repeatAllTiles3x3({ x: 288, y: 112 }),
    },
    triggerPink: {
        ...BASE_TILESET,
        tileWidthSrc: 32,
        tileHeightSrc: 64,
        sprites: repeatAllTiles3x3({ x: 336, y: 112 }),
    },
    // concrete and pillar: only 2 units size (or multiples of 2) is allowed, like box001
    concrete001: {
        ...BASE_TILESET,
        tileWidthSrc: 32,
        tileHeightSrc: 32,
        sprites: repeatAllTiles3x3({ x: 384, y: 48 }),
    },
    concrete002: {
        ...BASE_TILESET,
        tileWidthSrc: 32,
        tileHeightSrc: 32,
        sprites: repeatAllTiles3x3({ x: 416, y: 48 }),
    },
    pillar001: {
        ...BASE_TILESET,
        tileWidthSrc: 32,
        tileHeightSrc: 32,
        sprites: repeatAllTiles3x3({ x: 384, y: 240 }),
    },
    pillar002: {
        ...BASE_TILESET,
        tileWidthSrc: 32,
        tileHeightSrc: 32,
        sprites: repeatAllTiles3x3({ x: 432, y: 240 }),
    },
    pillar003: {
        ...BASE_TILESET,
        tileWidthSrc: 32,
        tileHeightSrc: 32,
        sprites: repeatAllTiles3x3({ x: 432, y: 208 }),
    },
    pillar002Navy: {
        ...BASE_TILESET,
        tileWidthSrc: 32,
        tileHeightSrc: 32,
        sprites: repeatAllTiles3x3({ x: 464, y: 240 }),
    },
    pillar003Navy: {
        ...BASE_TILESET,
        tileWidthSrc: 32,
        tileHeightSrc: 32,
        sprites: repeatAllTiles3x3({ x: 464, y: 208 }),
    },
    // Bridges: the 16 px tall hitbox is the platform itself, padTop/padBottom draw the rest of
    // the sprite around it (same trick as the ground tiles).
    // bridge001 is stretchable: 16 px caps taken from the two halves of the 32 px sprite, the
    // middle repeats its centre, so any width of 2 or more tiles works.
    bridge001: {
        ...BRIDGE_TILESET,
        sprites: repeatHorizontal3x3(
            { x: 288, y: 441, padTop: 4, padBottom: 3 },
            { x: 296, y: 441, padTop: 4, padBottom: 3 },
            { x: 304, y: 441, padTop: 4, padBottom: 3 }
        ),
    },
    // bridge002-005 are single sprites per tile, so use w = 2 (bridge002-004) or w = 6
    // (bridge005), or multiples of that.
    bridge002: {
        ...BRIDGE_TILESET,
        tileWidthSrc: 32,
        sprites: repeatAllTiles3x3({ x: 288, y: 441, padTop: 4, padBottom: 3 }),
    },
    bridge003: {
        ...BRIDGE_TILESET,
        tileWidthSrc: 32,
        sprites: repeatAllTiles3x3({ x: 320, y: 441, padTop: 4, padBottom: 15 }),
    },
    bridge004: {
        ...BRIDGE_TILESET,
        tileWidthSrc: 32,
        sprites: repeatAllTiles3x3({ x: 352, y: 441, padTop: 4, padBottom: 3 }),
    },
    bridge005: {
        ...BRIDGE_TILESET,
        tileWidthSrc: 96,
        sprites: repeatAllTiles3x3({ x: 177, y: 441, padTop: 6, padBottom: 45 }),
    },
    // Alternates bridge002 and bridge003 along the width. Each sprite is 32 px, so w must be
    // even (2, 4, 6, ...).
    bridge: {
        ...BRIDGE_TILESET,
        tileWidthSrc: 32,
        sprites: alternatingTiles3x3(
            { x: 288, y: 441, padTop: 4, padBottom: 3 },
            { x: 320, y: 441, padTop: 4, padBottom: 15 }
        ),
    },
    // Pink variants: same layout as bridge001 (stretchable), bridge002 and bridge003.
    bridgePink001: {
        ...BRIDGE_TILESET,
        sprites: repeatHorizontal3x3(
            { x: 64, y: 457, padTop: 4, padBottom: 3 },
            { x: 72, y: 457, padTop: 4, padBottom: 3 },
            { x: 80, y: 457, padTop: 4, padBottom: 3 }
        ),
    },
    bridgePink002: {
        ...BRIDGE_TILESET,
        tileWidthSrc: 32,
        sprites: repeatAllTiles3x3({ x: 64, y: 457, padTop: 4, padBottom: 3 }),
    },
    bridgePink003: {
        ...BRIDGE_TILESET,
        tileWidthSrc: 32,
        sprites: repeatAllTiles3x3({ x: 96, y: 457, padTop: 4, padBottom: 15 }),
    },
    // Alternates bridgePink002 and bridgePink003 along the width. Like bridgePink002/003 each
    // sprite is 32 px, so w must be even (2, 4, 6, ...).
    bridgePink: {
        ...BRIDGE_TILESET,
        tileWidthSrc: 32,
        sprites: alternatingTiles3x3(
            { x: 64, y: 457, padTop: 4, padBottom: 3 },
            { x: 96, y: 457, padTop: 4, padBottom: 15 }
        ),
    },
};

function getLayoutDef(layout) {
    return platformCaves[layout] ?? platformCaves.ground;
}

function isImgReady(img) {
    return img.complete && img.naturalWidth > 0;
}

function getTileKey(col, row, cols, rows) {
    const isLeft = col === 0;
    const isRight = col === cols - 1;
    const isTop = row === 0;
    const isBottom = row === rows - 1;

    if (isTop) {
        if (isLeft) {
            return "tLeft";
        }
        if (isRight) {
            return "tRight";
        }
        return "tMid";
    }

    if (isBottom) {
        if (isLeft) {
            return "bLeft";
        }
        if (isRight) {
            return "bRight";
        }
        return "bMid";
    }

    if (isLeft) {
        return "left";
    }
    if (isRight) {
        return "right";
    }
    return "mid";
}

// A one row / one column thick platform only resolves top / left keys, so layouts may provide
// `oneRow` / `oneCol` maps that override them for that case.
function getSpriteDef(sprites, key, cols, rows) {
    return (
        (rows === 1 && sprites.oneRow?.[key]) ||
        (cols === 1 && sprites.oneCol?.[key]) ||
        sprites[key]
    );
}

// A sprite def is a single sprite, an array of variants cycled per tile, or a function
// `(col, cols, row) => sprite` for layouts that depend on the platform width or the row.
function pickSpriteVariant(spriteDef, sprites, col, row, cols) {
    if (typeof spriteDef === "function") {
        return spriteDef(col, cols, row);
    }
    if (!Array.isArray(spriteDef)) {
        return spriteDef;
    }
    if (spriteDef.length === 0) {
        return null;
    }
    // Side-column variants alternate down the rows, also when reused for corner tiles
    // (e.g. `onlyLeft` puts `left` into bLeft); all other variants alternate along the columns.
    const isSideColumn = spriteDef === sprites.left || spriteDef === sprites.right;
    const idx = isSideColumn ? row : col;
    return spriteDef[idx % spriteDef.length];
}

function drawSprite(ctx, img, sprite, def, dxBase, dyBase) {
    const { tileWidthSrc, tileHeightSrc, scale } = def;
    const pT = sprite.padTop ?? 0;
    const pB = sprite.padBottom ?? 0;
    const pL = sprite.padLeft ?? 0;
    const pR = sprite.padRight ?? 0;
    // offsetY moves only the drawn sprite up (in source px), the hitbox stays where it is
    const offsetY = sprite.offsetY ?? 0;
    ctx.drawImage(
        img,
        sprite.x - pL,
        sprite.y - pT,
        tileWidthSrc + pL + pR,
        tileHeightSrc + pT + pB,
        dxBase - pL * scale,
        dyBase - (pT + offsetY) * scale,
        (tileWidthSrc + pL + pR) * scale,
        (tileHeightSrc + pT + pB) * scale
    );
}

// Returns the first and last tile indices (inclusive) visible in the viewport
// for a given axis. Expands by camera.margin on each side.
function cullRange(cameraPos, cameraSize, margin, platformPos, tileSize, count) {
    const viewMin = cameraPos - margin;
    const viewMax = cameraPos + cameraSize + margin;
    const start = Math.max(0, Math.floor((viewMin - platformPos) / tileSize));
    const end = Math.min(count - 1, Math.floor((viewMax - platformPos) / tileSize) + 1);
    return { start, end };
}

// Resolves the sprite for one tile of the platform, or null when the layout has none there.
function resolveSprite(def, key, col, row, cols, rows) {
    const spriteDef = getSpriteDef(def.sprites, key, cols, rows);
    if (!spriteDef) {
        return null;
    }
    return pickSpriteVariant(spriteDef, def.sprites, col, row, cols);
}

// Shared geometry of a tiled platform: pixel-snapped origin, size in tiles and the range of
// tiles visible in the camera. Returns null when there is nothing to draw.
function getTileGrid(ctx, platform, def, camera) {
    const { w, h } = platform;
    if (!def?.sprites || w <= 0 || h <= 0) {
        return null;
    }

    const x = Math.round(platform.x);
    const y = Math.round(platform.y);
    const { tileWidthSrc, tileHeightSrc, scale = 1 } = def;
    const tileWidth = tileWidthSrc * scale;
    const tileHeight = tileHeightSrc * scale;
    const cols = Math.ceil(w / tileWidth);
    const rows = Math.ceil(h / tileHeight);

    const margin = camera?.margin ?? 0;
    const camX = camera?.x ?? 0;
    const camY = camera?.y ?? 0;
    const camW = camera?.width ?? ctx.canvas.width;
    const camH = camera?.height ?? ctx.canvas.height;

    const { start: startCol, end: endCol } = cullRange(camX, camW, margin, x, tileWidth, cols);
    const { start: startRow, end: endRow } = cullRange(camY, camH, margin, y, tileHeight, rows);

    return { x, y, cols, rows, tileWidth, tileHeight, startCol, endCol, startRow, endRow };
}

function drawTiled(ctx, platform, def, showDebug, camera) {
    const grid = getTileGrid(ctx, platform, def, camera);
    if (!grid) {
        return;
    }
    const { x, y, cols, rows, tileWidth, tileHeight, startCol, endCol, startRow, endRow } = grid;
    const { w, h } = platform;

    const img = getImg(def.path);
    const imgReady = isImgReady(img);
    if (!def.midFill && !def.bodyFill && !imgReady) {
        return;
    }

    // Avoid ctx.save()/restore() — manually track only what we change.
    const prevSmoothing = ctx.imageSmoothingEnabled;
    ctx.imageSmoothingEnabled = false;

    // --- Interior fill (single call instead of N×M per-tile calls) ---
    if (def.midFill && cols >= 3 && rows >= 3) {
        const c0 = Math.max(1, startCol);
        const c1 = Math.min(cols - 2, endCol);
        const r0 = Math.max(1, startRow);
        const r1 = Math.min(rows - 2, endRow);
        if (c0 <= c1 && r0 <= r1) {
            ctx.fillStyle = def.midFill;
            ctx.fillRect(
                x + c0 * tileWidth,
                y + r0 * tileHeight,
                (c1 - c0 + 1) * tileWidth,
                (r1 - r0 + 1) * tileHeight
            );
        }
    }

    // --- Body fill: everything below the top row ---
    if (def.bodyFill && rows >= 2) {
        const r0 = Math.max(1, startRow);
        if (r0 <= endRow) {
            ctx.fillStyle = def.bodyFill;
            ctx.fillRect(
                x + startCol * tileWidth,
                y + r0 * tileHeight,
                (endCol - startCol + 1) * tileWidth,
                (endRow - r0 + 1) * tileHeight
            );
        }
    }

    // --- Border tiles ---
    if (imgReady) {
        for (let i = startRow; i <= endRow; i++) {
            const row = def.drawRowsBottomUp ? endRow - (i - startRow) : i;
            for (let col = startCol; col <= endCol; col++) {
                const key = getTileKey(col, row, cols, rows);
                if (key === "mid" && def.midFill) {
                    continue;
                }

                const sprite = resolveSprite(def, key, col, row, cols, rows);
                if (!sprite) {
                    continue;
                }

                drawSprite(ctx, img, sprite, def, x + col * tileWidth, y + row * tileHeight);
            }
        }
    }

    ctx.imageSmoothingEnabled = prevSmoothing;

    // --- Debug overlay ---
    if (showDebug) {
        ctx.save();
        ctx.strokeStyle = "red";
        ctx.lineWidth = 1;
        ctx.strokeRect(x, y, w, h);
        if (platform.id !== null && platform.id !== undefined) {
            ctx.font = "bold 24px monospace";
            ctx.fillStyle = "white";
            ctx.fillText(platform.id, x + 2, y + h - 2);
        }
        ctx.restore();
    }
}

// Second pass for platforms with `overhangOnTop`: redraws whole bottom-row tiles that have
// `padBottom` (they hang below the hitbox), so they can be layered above the player, enemies etc.
// (see SceneRenderer).
function drawBottomOverhang(ctx, platform, def, camera) {
    const grid = getTileGrid(ctx, platform, def, camera);
    if (!grid) {
        return;
    }
    const { x, y, cols, rows, tileWidth, tileHeight, startCol, endCol, startRow, endRow } = grid;

    const lastRow = rows - 1;
    if (lastRow < startRow || lastRow > endRow) {
        return;
    }

    const img = getImg(def.path);
    if (!isImgReady(img)) {
        return;
    }

    const prevSmoothing = ctx.imageSmoothingEnabled;
    ctx.imageSmoothingEnabled = false;

    for (let col = startCol; col <= endCol; col++) {
        const key = getTileKey(col, lastRow, cols, rows);
        const sprite = resolveSprite(def, key, col, lastRow, cols, rows);
        if (!sprite?.padBottom) {
            continue;
        }

        drawSprite(ctx, img, sprite, def, x + col * tileWidth, y + lastRow * tileHeight);
    }

    ctx.imageSmoothingEnabled = prevSmoothing;
}

const SIMPLE_PLATFORM_DEFAULT_COLOR = "#3b1158";

function drawSimpleTiled(ctx, platform) {
    ctx.fillStyle = platform.color ?? SIMPLE_PLATFORM_DEFAULT_COLOR;
    ctx.fillRect(platform.x, platform.y, platform.w, platform.h);
}

const HIDDEN_WALL_OPACITY_ENTERED = 0.25;
const HIDDEN_WALL_OPACITY_DEFAULT = 1;
const HIDDEN_WALL_TRANSITION_DURATION = 150;
const TEMPORARY_PLATFORM_OPACITY_INACTIVE = 0.5;

export const DefaultPlatformRenderer = {
    draw(ctx, platform, { debug: showDebug = false, camera } = {}) {
        if (platform.layout === "simple") {
            drawSimpleTiled(ctx, platform);
            return;
        }
        drawTiled(ctx, platform, getLayoutDef(platform.layout), showDebug, camera);
    },
    drawOverhang(ctx, platform, { camera } = {}) {
        if (platform.layout === "simple") {
            return;
        }
        drawBottomOverhang(ctx, platform, getLayoutDef(platform.layout), camera);
    },
    drawHiddenWall(ctx, wall, { debug: showDebug = false, camera } = {}) {
        const opacityTarget = wall.entered
            ? HIDDEN_WALL_OPACITY_ENTERED
            : HIDDEN_WALL_OPACITY_DEFAULT;
        const prevEntered = wall._prevEntered ?? false;
        if (wall.entered !== prevEntered) {
            wall.opacityFrom =
                wall.opacityCurrent ??
                (prevEntered ? HIDDEN_WALL_OPACITY_ENTERED : HIDDEN_WALL_OPACITY_DEFAULT);
            wall.opacityTransitionStart = performance.now();
            wall._prevEntered = wall.entered;
        }
        const opacityFrom = wall.opacityFrom ?? opacityTarget;
        const elapsed = performance.now() - (wall.opacityTransitionStart ?? 0);
        const t = Math.min(elapsed / HIDDEN_WALL_TRANSITION_DURATION, 1);
        const opacity = opacityFrom + (opacityTarget - opacityFrom) * t;
        wall.opacityCurrent = opacity;

        const prev = ctx.globalAlpha;
        ctx.globalAlpha = prev * opacity;
        drawTiled(ctx, wall, getLayoutDef(wall.layout), showDebug, camera);
        ctx.globalAlpha = prev;
    },
    drawTemporaryPlatform(ctx, platform, opts) {
        if (platform.active) {
            this.draw(ctx, platform, opts);
            return;
        }
        const prev = ctx.globalAlpha;
        ctx.globalAlpha = prev * TEMPORARY_PLATFORM_OPACITY_INACTIVE;
        this.draw(ctx, platform, opts);
        ctx.globalAlpha = prev;
    },
};
