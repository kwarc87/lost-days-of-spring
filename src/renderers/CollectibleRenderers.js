/**
 * Default collectible rendering strategy (Pixel Art Golden Coin)
 */
import { getImg } from "../utils/imgCache.js";
import { GameFactory } from "../factories/GameFactory.js";

const GEMS_IMG_PATH = "textures/gems-spritesheet.png";
const SPLINTER_FRAME_MS = 150;
const SPLINTER_SW = 12;
const SPLINTER_SH = 12;
const SPLINTER_SCALE = GameFactory.SCALE;

const SPLINTER_FRAMES = [...Array.from({ length: 7 }, (_, i) => ({ sx: 66 + i * 16, sy: 34 }))];

const WEAPON_IMG_PATH = "textures/tilesets.png";
const WEAPON_FRAME_MS = 250;
const WEAPON_SW = 16;
const WEAPON_SH = 16;
// Weapon pickup rendered at the global sprite scale.
const WEAPON_SCALE = GameFactory.SCALE;

const WEAPON_FRAMES = [...Array.from({ length: 5 }, (_, i) => ({ sx: i * 80, sy: 324 }))];

const JETPACK_IMG_PATH = "textures/jetpack.png";
const JETPACK_FRAME_MS = 150;
const JETPACK_SW = 16;
const JETPACK_SH = 24;
const JETPACK_SCALE = GameFactory.SCALE;

// 5 columns × 2 rows, played row by row.
const JETPACK_FRAMES = [
    ...Array.from({ length: 10 }, (_, i) => ({
        sx: (i % 5) * JETPACK_SW,
        sy: Math.floor(i / 5) * JETPACK_SH,
    })),
];

// 8×8 pixel art heart with outline — rendered at GameFactory.SCALE (8 × 4 = 32×32px)
// 0=transparent  1=outline  2=body  3=highlight  4=shadow
const HEART_PIXELS = [
    [0, 1, 1, 0, 0, 1, 1, 0],
    [1, 2, 3, 1, 1, 3, 2, 1],
    [1, 2, 2, 2, 2, 2, 2, 1],
    [1, 2, 2, 2, 2, 2, 4, 1],
    [0, 1, 2, 2, 2, 4, 1, 0],
    [0, 0, 1, 2, 2, 1, 0, 0],
    [0, 0, 0, 1, 1, 0, 0, 0],
    [0, 0, 0, 0, 0, 0, 0, 0],
];

const HEART_COLORS = [
    null,
    "#1a0000", // outline
    "#e8334a", // body
    "#ff9ab4", // highlight
    "#991b2e", // shadow
];

const HEART_SCALE = GameFactory.SCALE;
const HEART_SIZE = HEART_PIXELS.length * HEART_SCALE;
let heartSprite = null;

// The heart is static, so it is rendered once to an offscreen canvas: one drawImage per heart
// instead of ~40 fillRect calls (the HUD draws one heart per point of maxLife every frame).
function getHeartSprite() {
    if (heartSprite) {
        return heartSprite;
    }

    const sprite = document.createElement("canvas");
    sprite.width = HEART_SIZE;
    sprite.height = HEART_SIZE;
    drawHeartPixels(sprite.getContext("2d"), 0, 0, HEART_SCALE);

    heartSprite = sprite;
    return heartSprite;
}

const COIN_FRAME_MS = 150;
const COIN_SW = 12;
const COIN_SH = 12;
const COIN_SCALE = GameFactory.SCALE;

const COIN_FRAMES = [...Array.from({ length: 7 }, (_, i) => ({ sx: 450 + i * 16, sy: 34 }))];

const WEAPON_OUTLINE = 4;
const WEAPON_OUTLINE_COLOR = "#51b9db";
const WEAPON_OUTLINE_OFFSETS = [
    [-WEAPON_OUTLINE, 0],
    [WEAPON_OUTLINE, 0],
    [0, -WEAPON_OUTLINE],
    [0, WEAPON_OUTLINE],
    [-WEAPON_OUTLINE, -WEAPON_OUTLINE],
    [WEAPON_OUTLINE, -WEAPON_OUTLINE],
    [-WEAPON_OUTLINE, WEAPON_OUTLINE],
    [WEAPON_OUTLINE, WEAPON_OUTLINE],
];

let _woc = null,
    _woctx = null;
function getWeaponOffCanvas(w, h) {
    if (!_woc) {
        _woc = document.createElement("canvas");
        _woctx = _woc.getContext("2d");
    }
    if (_woc.width !== w || _woc.height !== h) {
        _woc.width = w;
        _woc.height = h;
    }
    return [_woc, _woctx];
}

// Draws a sprite frame with the blue pickup outline (frame tinted and stamped around it first).
function drawOutlinedSprite(ctx, img, sx, sy, sw, sh, dx, dy, dw, dh) {
    const [oc, octx] = getWeaponOffCanvas(dw, dh);
    octx.clearRect(0, 0, dw, dh);
    octx.imageSmoothingEnabled = false;
    octx.drawImage(img, sx, sy, sw, sh, 0, 0, dw, dh);
    octx.globalCompositeOperation = "source-atop";
    octx.fillStyle = WEAPON_OUTLINE_COLOR;
    octx.fillRect(0, 0, dw, dh);
    octx.globalCompositeOperation = "source-over";

    ctx.save();
    ctx.imageSmoothingEnabled = false;
    for (const [ox, oy] of WEAPON_OUTLINE_OFFSETS) {
        ctx.drawImage(oc, dx + ox, dy + oy);
    }
    ctx.drawImage(img, sx, sy, sw, sh, dx, dy, dw, dh);
    ctx.restore();
}

// Floating bob animation: ±4px sine wave, staggered per collectible ID
const HEART_BOB_PERIOD = 1800; // ms per full cycle
const HEART_BOB_AMPLITUDE = 4;

function getHeartBobOffset(collectible, now) {
    const phase = (collectible.id ?? 0) * 1.1;
    return Math.round(
        Math.sin((now / HEART_BOB_PERIOD) * Math.PI * 2 + phase) * HEART_BOB_AMPLITUDE
    );
}

function drawHeartPixels(ctx, x, y, scale, pixels = HEART_PIXELS) {
    for (let row = 0; row < pixels.length; row++) {
        for (let col = 0; col < pixels[row].length; col++) {
            const ci = pixels[row][col];
            if (!ci) {
                continue;
            }
            ctx.fillStyle = HEART_COLORS[ci];
            ctx.fillRect(x + col * scale, y + row * scale, scale, scale);
        }
    }
}

// Heart container = a dedicated 16×16 pixel-art heart (one full tile at SCALE 4, same palette)
// with the weapon-upgrade outline. The sprite is static, so it is rendered once to an
// offscreen canvas and reused.
const HEART_CONTAINER_PIXELS = [
    [0, 0, 0, 1, 1, 1, 1, 0, 0, 1, 1, 1, 1, 0, 0, 0],
    [0, 0, 1, 3, 3, 2, 2, 1, 1, 3, 3, 2, 2, 1, 0, 0],
    [0, 1, 2, 3, 3, 2, 2, 2, 2, 3, 3, 2, 2, 2, 1, 0],
    [1, 2, 2, 3, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 4, 1],
    [1, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 4, 1],
    [1, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 4, 1],
    [0, 1, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 4, 1, 0],
    [0, 1, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 4, 1, 0],
    [0, 0, 1, 2, 2, 2, 2, 2, 2, 2, 2, 2, 4, 1, 0, 0],
    [0, 0, 0, 1, 2, 2, 2, 2, 2, 2, 2, 4, 1, 0, 0, 0],
    [0, 0, 0, 0, 1, 2, 2, 2, 2, 2, 4, 1, 0, 0, 0, 0],
    [0, 0, 0, 0, 0, 1, 2, 2, 2, 4, 1, 0, 0, 0, 0, 0],
    [0, 0, 0, 0, 0, 0, 1, 2, 4, 1, 0, 0, 0, 0, 0, 0],
    [0, 0, 0, 0, 0, 0, 0, 1, 1, 0, 0, 0, 0, 0, 0, 0],
    [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
    [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
];
const HEART_CONTAINER_SIZE = HEART_CONTAINER_PIXELS.length * HEART_SCALE;
let heartContainerSprite = null;

function getHeartContainerSprite() {
    if (heartContainerSprite) {
        return heartContainerSprite;
    }

    const body = document.createElement("canvas");
    body.width = HEART_CONTAINER_SIZE;
    body.height = HEART_CONTAINER_SIZE;
    const bodyCtx = body.getContext("2d");
    drawHeartPixels(bodyCtx, 0, 0, HEART_SCALE, HEART_CONTAINER_PIXELS);

    const tint = document.createElement("canvas");
    tint.width = HEART_CONTAINER_SIZE;
    tint.height = HEART_CONTAINER_SIZE;
    const tintCtx = tint.getContext("2d");
    tintCtx.drawImage(body, 0, 0);
    tintCtx.globalCompositeOperation = "source-atop";
    tintCtx.fillStyle = WEAPON_OUTLINE_COLOR;
    tintCtx.fillRect(0, 0, HEART_CONTAINER_SIZE, HEART_CONTAINER_SIZE);

    const sprite = document.createElement("canvas");
    sprite.width = HEART_CONTAINER_SIZE + WEAPON_OUTLINE * 2;
    sprite.height = HEART_CONTAINER_SIZE + WEAPON_OUTLINE * 2;
    const spriteCtx = sprite.getContext("2d");
    for (const [ox, oy] of WEAPON_OUTLINE_OFFSETS) {
        spriteCtx.drawImage(tint, WEAPON_OUTLINE + ox, WEAPON_OUTLINE + oy);
    }
    spriteCtx.drawImage(body, WEAPON_OUTLINE, WEAPON_OUTLINE);

    heartContainerSprite = sprite;
    return heartContainerSprite;
}

export const DefaultCollectibleRenderer = {
    drawCoin: (ctx, collectible, { debug: showDebug = false, now = performance.now() } = {}) => {
        const img = getImg(GEMS_IMG_PATH);
        const { sx, sy } = COIN_FRAMES[Math.floor(now / COIN_FRAME_MS) % COIN_FRAMES.length];

        const dw = collectible.w ?? COIN_SW * COIN_SCALE;
        const dh = collectible.h ?? COIN_SH * COIN_SCALE;

        ctx.save();
        ctx.imageSmoothingEnabled = false;
        ctx.drawImage(
            img,
            sx,
            sy,
            COIN_SW,
            COIN_SH,
            Math.round(collectible.x),
            Math.round(collectible.y),
            dw,
            dh
        );
        ctx.restore();

        if (showDebug) {
            ctx.save();
            ctx.strokeStyle = "red";
            ctx.lineWidth = 1;
            ctx.strokeRect(collectible.x, collectible.y, collectible.w, collectible.h);
            ctx.restore();
        }
    },
    drawSplinter: (
        ctx,
        collectible,
        { debug: showDebug = false, now = performance.now() } = {}
    ) => {
        const img = getImg(GEMS_IMG_PATH);
        const { sx, sy } =
            SPLINTER_FRAMES[Math.floor(now / SPLINTER_FRAME_MS) % SPLINTER_FRAMES.length];

        const dw = collectible.w ?? SPLINTER_SW * SPLINTER_SCALE;
        const dh = collectible.h ?? SPLINTER_SH * SPLINTER_SCALE;

        ctx.save();
        ctx.imageSmoothingEnabled = false;
        ctx.drawImage(
            img,
            sx,
            sy,
            SPLINTER_SW,
            SPLINTER_SH,
            Math.round(collectible.x),
            Math.round(collectible.y),
            dw,
            dh
        );
        ctx.restore();

        if (showDebug) {
            ctx.save();
            ctx.strokeStyle = "red";
            ctx.lineWidth = 1;
            ctx.strokeRect(collectible.x, collectible.y, collectible.w, collectible.h);
            ctx.restore();
        }
    },
    drawWeaponUpgrade: (
        ctx,
        collectible,
        { debug: showDebug = false, now = performance.now() } = {}
    ) => {
        const img = getImg(WEAPON_IMG_PATH);
        const { sx, sy } = WEAPON_FRAMES[Math.floor(now / WEAPON_FRAME_MS) % WEAPON_FRAMES.length];

        const dw = WEAPON_SW * WEAPON_SCALE;
        const dh = WEAPON_SH * WEAPON_SCALE;
        const dx = Math.round(collectible.x);
        const dy = Math.round(collectible.y);

        drawOutlinedSprite(ctx, img, sx, sy, WEAPON_SW, WEAPON_SH, dx, dy, dw, dh);

        if (showDebug) {
            ctx.save();
            ctx.strokeStyle = "red";
            ctx.lineWidth = 1;
            ctx.strokeRect(collectible.x, collectible.y, collectible.w, collectible.h);
            ctx.restore();
        }
    },
    drawJetPack: (ctx, collectible, { debug: showDebug = false, now = performance.now() } = {}) => {
        const img = getImg(JETPACK_IMG_PATH);
        const { sx, sy } =
            JETPACK_FRAMES[Math.floor(now / JETPACK_FRAME_MS) % JETPACK_FRAMES.length];

        const dw = JETPACK_SW * JETPACK_SCALE;
        const dh = JETPACK_SH * JETPACK_SCALE;
        const dx = Math.round(collectible.x);
        const dy = Math.round(collectible.y);

        drawOutlinedSprite(ctx, img, sx, sy, JETPACK_SW, JETPACK_SH, dx, dy, dw, dh);

        if (showDebug) {
            ctx.save();
            ctx.strokeStyle = "red";
            ctx.lineWidth = 1;
            ctx.strokeRect(collectible.x, collectible.y, collectible.w, collectible.h);
            ctx.restore();
        }
    },
    drawHeart: (ctx, collectible, { debug: showDebug = false, now = performance.now() } = {}) => {
        const x = Math.round(collectible.x);
        const y = Math.round(collectible.y) + getHeartBobOffset(collectible, now);

        ctx.drawImage(getHeartSprite(), x, y);

        if (showDebug) {
            ctx.save();
            ctx.strokeStyle = "red";
            ctx.lineWidth = 1;
            ctx.strokeRect(collectible.x, collectible.y, collectible.w, collectible.h);
            ctx.restore();
        }
    },
    drawHeartContainer: (
        ctx,
        collectible,
        { debug: showDebug = false, now = performance.now() } = {}
    ) => {
        const x = Math.round(collectible.x) - WEAPON_OUTLINE;
        const y = Math.round(collectible.y) + getHeartBobOffset(collectible, now) - WEAPON_OUTLINE;

        ctx.save();
        ctx.imageSmoothingEnabled = false;
        ctx.drawImage(getHeartContainerSprite(), x, y);
        ctx.restore();

        if (showDebug) {
            ctx.save();
            ctx.strokeStyle = "red";
            ctx.lineWidth = 1;
            ctx.strokeRect(collectible.x, collectible.y, collectible.w, collectible.h);
            ctx.restore();
        }
    },
    drawArtifact: (
        ctx,
        collectible,
        { debug: showDebug = false, now = performance.now() } = {}
    ) => {
        const img = getImg(collectible.url ?? "textures/icons.png");
        const sx = collectible.cordX ?? 0;
        const sy = collectible.cordY ?? 0;
        const sw = 16;
        const sh = 16;
        const dw = collectible.w ?? 48;
        const dh = collectible.h ?? 48;
        const bobY = getHeartBobOffset(collectible, now);

        ctx.save();
        ctx.imageSmoothingEnabled = false;
        ctx.drawImage(
            img,
            sx,
            sy,
            sw,
            sh,
            Math.round(collectible.x),
            Math.round(collectible.y) + bobY,
            dw,
            dh
        );
        ctx.restore();

        if (showDebug) {
            ctx.save();
            ctx.strokeStyle = "red";
            ctx.lineWidth = 1;
            ctx.strokeRect(collectible.x, collectible.y, collectible.w, collectible.h);
            ctx.restore();
        }
    },
};
