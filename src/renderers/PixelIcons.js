import { MESSAGES } from "../messages.js";

// Small pixel-art icons drawn from character maps (same approach as the HUD heart).
// 0=transparent, other digits index into `colors`. Each icon is rendered once to an offscreen canvas.
const PIXEL_ICONS = {
    star: {
        scale: 3,
        colors: [null, "#7a4a00", "#f5c542", "#fff7c2"],
        pixels: [
            [0, 0, 0, 0, 1, 0, 0, 0, 0],
            [0, 0, 0, 1, 2, 1, 0, 0, 0],
            [1, 1, 1, 1, 2, 1, 1, 1, 1],
            [0, 1, 2, 2, 3, 2, 2, 1, 0],
            [0, 0, 1, 2, 2, 2, 1, 0, 0],
            [0, 0, 1, 2, 2, 2, 1, 0, 0],
            [0, 1, 2, 2, 1, 2, 2, 1, 0],
            [0, 1, 2, 1, 0, 1, 2, 1, 0],
            [0, 0, 1, 0, 0, 0, 1, 0, 0],
        ],
    },
    skull: {
        scale: 3,
        colors: [null, "#1a0a24", "#e8e0f0", "#3b1158"],
        pixels: [
            [0, 1, 1, 1, 1, 1, 1, 0],
            [1, 2, 2, 2, 2, 2, 2, 1],
            [1, 2, 2, 2, 2, 2, 2, 1],
            [1, 2, 3, 2, 2, 3, 2, 1],
            [1, 2, 2, 2, 2, 2, 2, 1],
            [0, 1, 2, 1, 1, 2, 1, 0],
            [0, 0, 1, 2, 2, 1, 0, 0],
            [0, 0, 1, 1, 1, 1, 0, 0],
        ],
    },
    check: {
        scale: 3,
        colors: [null, MESSAGES.STATS.CHECK_COLOR],
        pixels: [
            [0, 0, 0, 0, 0, 0, 1, 1],
            [0, 0, 0, 0, 0, 1, 1, 0],
            [1, 0, 0, 0, 1, 1, 0, 0],
            [1, 1, 0, 1, 1, 0, 0, 0],
            [0, 1, 1, 1, 0, 0, 0, 0],
            [0, 0, 1, 0, 0, 0, 0, 0],
        ],
    },
};

const sprites = {};

export function getPixelIconSprite(name) {
    if (sprites[name]) {
        return sprites[name];
    }
    const { pixels, colors, scale } = PIXEL_ICONS[name];
    const sprite = document.createElement("canvas");
    sprite.width = pixels[0].length * scale;
    sprite.height = pixels.length * scale;
    const spriteCtx = sprite.getContext("2d");
    pixels.forEach((row, y) => {
        row.forEach((value, x) => {
            if (value !== 0) {
                spriteCtx.fillStyle = colors[value];
                spriteCtx.fillRect(x * scale, y * scale, scale, scale);
            }
        });
    });
    sprites[name] = sprite;
    return sprite;
}

// Draws the icon centered inside the given box.
export function drawPixelIcon(ctx, name, x, y, boxW, boxH) {
    const sprite = getPixelIconSprite(name);
    ctx.drawImage(
        sprite,
        Math.round(x + (boxW - sprite.width) / 2),
        Math.round(y + (boxH - sprite.height) / 2)
    );
}
