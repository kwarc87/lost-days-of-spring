import { GameFactory } from "../factories/GameFactory.js";

const FONT_FAMILY = '"Permanent Marker"';
const ALPHA_THRESHOLD = 128;
// Line box height as a multiple of fontSize; the font's glyphs are taller than the em box.
const LINE_HEIGHT_FACTOR = 1.5;
// Distance between the baselines of two lines, as a multiple of fontSize.
const LINE_SPACING_FACTOR = 1.2;
const SPRITE_PADDING = 2;

// Text is drawn once per unique look into a small canvas (1 canvas pixel = 1 game pixel),
// then scaled up by SCALE without smoothing, so letters get the same chunky pixels as sprites.
// Keys are made of the visual props, so equal graffiti share one canvas.
const spriteCache = new Map();
const measureCtx = document.createElement("canvas").getContext("2d");

function fontOf(item) {
    return `${item.fontSize}px ${FONT_FAMILY}`;
}

// The sprite is sized to the rotated text block, not to the item box, so nothing gets clipped.
function measureSpriteSize(item, lines) {
    measureCtx.font = fontOf(item);
    const textW = Math.max(...lines.map((line) => measureCtx.measureText(line).width));
    const textH =
        item.fontSize * LINE_HEIGHT_FACTOR +
        (lines.length - 1) * item.fontSize * LINE_SPACING_FACTOR;
    const angle = (item.tilt * Math.PI) / 180;
    const cos = Math.abs(Math.cos(angle));
    const sin = Math.abs(Math.sin(angle));
    return {
        width: Math.ceil(textW * cos + textH * sin) + SPRITE_PADDING * 2,
        height: Math.ceil(textW * sin + textH * cos) + SPRITE_PADDING * 2,
    };
}

// Canvas text is anti-aliased; snapping alpha to 0/255 removes the blurry edge pixels.
function snapAlpha(ctx, w, h) {
    const image = ctx.getImageData(0, 0, w, h);
    const data = image.data;
    for (let i = 3; i < data.length; i += 4) {
        data[i] = data[i] >= ALPHA_THRESHOLD ? 255 : 0;
    }
    ctx.putImageData(image, 0, 0);
}

function createSprite(item) {
    const lines = item.text.split("\n");
    const canvas = document.createElement("canvas");
    const size = measureSpriteSize(item, lines);
    canvas.width = size.width;
    canvas.height = size.height;
    const ctx = canvas.getContext("2d", { willReadFrequently: true });

    ctx.translate(canvas.width / 2, canvas.height / 2);
    ctx.rotate((item.tilt * Math.PI) / 180);
    ctx.font = fontOf(item);
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillStyle = item.color;
    const lineStep = item.fontSize * LINE_SPACING_FACTOR;
    lines.forEach((line, i) => {
        ctx.fillText(line, 0, (i - (lines.length - 1) / 2) * lineStep);
    });
    ctx.setTransform(1, 0, 0, 1, 0, 0);

    snapAlpha(ctx, canvas.width, canvas.height);
    return canvas;
}

function getSprite(item) {
    const key = `${item.text}|${item.color}|${item.fontSize}|${item.tilt}`;
    let sprite = spriteCache.get(key);
    if (!sprite) {
        sprite = createSprite(item);
        spriteCache.set(key, sprite);
    }
    return sprite;
}

export const GraffitiRenderer = {
    draw(ctx, item) {
        const sprite = getSprite(item);
        const prevSmoothing = ctx.imageSmoothingEnabled;
        const prevAlpha = ctx.globalAlpha;
        ctx.imageSmoothingEnabled = false;
        ctx.globalAlpha = prevAlpha * item.opacity;
        const scale = GameFactory.SCALE;
        const spriteW = sprite.width * scale;
        const spriteH = sprite.height * scale;
        // Centered in the item box, snapped to the game pixel grid.
        const dx = Math.round((item.x + item.w / 2 - spriteW / 2) / scale) * scale;
        const dy = Math.round((item.y + item.h / 2 - spriteH / 2) / scale) * scale;
        ctx.drawImage(sprite, dx, dy, spriteW, spriteH);
        ctx.globalAlpha = prevAlpha;
        ctx.imageSmoothingEnabled = prevSmoothing;
    },
};
