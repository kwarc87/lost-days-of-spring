import { GameFactory } from "../factories/GameFactory.js";

const FONT = '8px "Silkscreen"';
const TEXT_COLOR = "#72eb84";
const ALPHA_THRESHOLD = 128;
// Silkscreen capitals are 5 px high; baseline 7 centers them in the 9 px high screen.
const BASELINE_Y = 7;
const SCROLL_SPEED_PX_PER_SECOND = 16;

// The dark screen of the banner001 sprite, in source pixels (the sprite is 43 px wide).
const SPRITE_WIDTH = 43;
const SCREEN = { x: 5, y: 10, w: 32, h: 9 };

// Like GraffitiRenderer: the text is drawn once into a canvas where 1 pixel = 1 game pixel and
// scaled up without smoothing, so the letters get the same chunky pixels as the sprites.
const spriteCache = new Map();
const measureCtx = document.createElement("canvas").getContext("2d");

function createTextSprite(text) {
    measureCtx.font = FONT;
    const canvas = document.createElement("canvas");
    canvas.width = Math.max(1, Math.ceil(measureCtx.measureText(text).width));
    canvas.height = SCREEN.h;
    const ctx = canvas.getContext("2d", { willReadFrequently: true });
    ctx.font = FONT;
    ctx.textBaseline = "alphabetic";
    ctx.fillStyle = TEXT_COLOR;
    ctx.fillText(text, 0, BASELINE_Y);

    // Canvas text is anti-aliased; snapping alpha to 0/255 removes the blurry edge pixels.
    const image = ctx.getImageData(0, 0, canvas.width, canvas.height);
    for (let i = 3; i < image.data.length; i += 4) {
        image.data[i] = image.data[i] >= ALPHA_THRESHOLD ? 255 : 0;
    }
    ctx.putImageData(image, 0, 0);
    return canvas;
}

function getTextSprite(text) {
    let sprite = spriteCache.get(text);
    if (!sprite) {
        sprite = createTextSprite(text);
        spriteCache.set(text, sprite);
    }
    return sprite;
}

// Draws the item's scrollText moving right to left across the banner screen, in a loop:
// the text fully leaves on the left, then enters again from the right.
export const BannerTextRenderer = {
    draw(ctx, item, now) {
        const sprite = getTextSprite(item.scrollText);
        const scale = GameFactory.SCALE;
        const screenX = item.flipHorizontal ? SPRITE_WIDTH - SCREEN.x - SCREEN.w : SCREEN.x;

        const cycleLength = SCREEN.w + sprite.width;
        const offset = Math.floor((now / 1000) * SCROLL_SPEED_PX_PER_SECOND) % cycleLength;
        const textX = SCREEN.w - offset;

        const visibleStart = Math.max(0, textX);
        const visibleEnd = Math.min(SCREEN.w, textX + sprite.width);
        if (visibleEnd <= visibleStart) {
            return;
        }

        const prevSmoothing = ctx.imageSmoothingEnabled;
        ctx.imageSmoothingEnabled = false;
        ctx.drawImage(
            sprite,
            visibleStart - textX,
            0,
            visibleEnd - visibleStart,
            SCREEN.h,
            Math.round(item.x) + (screenX + visibleStart) * scale,
            Math.round(item.y) + SCREEN.y * scale,
            (visibleEnd - visibleStart) * scale,
            SCREEN.h * scale
        );
        ctx.imageSmoothingEnabled = prevSmoothing;
    },
};
