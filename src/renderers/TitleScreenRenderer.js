import { GameFactory } from "../factories/GameFactory.js";
import { getImg } from "../utils/imgCache.js";

const TITLE_BACKGROUND = GameFactory.backgrounds.planetDesert();
const TITLE_LAYER_SWAY = [
    { amplitude: 40, speed: 0.09, phase: 0 },
    { amplitude: 80, speed: 0.12, phase: 1.2 },
];

const TITLE_FONT = `normal 112px "Jacquard 12"`;
const PROMPT_FONT = `500 32px "Silkscreen", monospace`;
const CREDITS_FONT = `400 18px "Silkscreen", monospace`;

const TITLE_COLOR = "#73c3eb";
const PROMPT_COLOR = "#f0cc8b";
const CREDITS_COLOR = "#c8c8c8";
const OUTLINE_COLOR = "#3b1158";
const TITLE_OUTLINE_WIDTH = 18;
const TEXT_OUTLINE_WIDTH = 8;

function drawOutlinedText(ctx, text, x, y, fillColor, outlineColor, outlineWidth) {
    ctx.strokeStyle = outlineColor;
    ctx.lineWidth = outlineWidth;
    ctx.lineJoin = "mitel";
    ctx.strokeText(text, x, y);
    ctx.fillStyle = fillColor;
    ctx.fillText(text, x, y);
}

export const TitleScreenRenderer = {
    draw(ctx, canvas, hasSave) {
        const w = canvas.width;
        const h = canvas.height;

        ctx.save();
        ctx.imageSmoothingEnabled = false;

        // Background image (tiled), fallback to black
        ctx.fillStyle = "#000000";
        ctx.fillRect(0, 0, w, h);

        // Layers are drawn back to front, each one sways on its own sine wave.
        const t = performance.now() / 1000;
        TITLE_BACKGROUND.layers.forEach((layer, index) => {
            const { amplitude, speed, phase } = TITLE_LAYER_SWAY[index];
            const offset = Math.round(Math.sin(t * speed + phase) * amplitude);
            const img = getImg(layer.image);
            if (!img.complete || img.naturalWidth === 0) {
                return;
            }
            const drawW = Math.round(img.naturalWidth * (h / img.naturalHeight));
            const ox = ((offset % drawW) + drawW) % drawW;
            for (let x = ox - drawW; x < w; x += drawW) {
                ctx.drawImage(img, x, 0, drawW, h);
            }
        });

        // ── Title ──────────────────────────────────────────────
        ctx.font = TITLE_FONT;
        ctx.textAlign = "center";
        ctx.textBaseline = "top";
        const titleY = 90;

        drawOutlinedText(
            ctx,
            "Lost Days of Spring",
            w / 2,
            titleY,
            TITLE_COLOR,
            OUTLINE_COLOR,
            TITLE_OUTLINE_WIDTH
        );

        // ── Press Enter prompt (blinking) ──────────────────────
        const BLINK_PERIOD = 400; // ms for one full on/off cycle
        const visible = Math.floor(performance.now() / BLINK_PERIOD) % 2 === 0;

        if (visible) {
            const promptText = hasSave ? "Press Enter to continue" : "Press Enter to start";
            ctx.font = PROMPT_FONT;
            ctx.textBaseline = "middle";
            const promptY = Math.round(h * 0.54);

            ctx.strokeStyle = OUTLINE_COLOR;
            ctx.lineWidth = 8;
            ctx.lineJoin = "mitel";
            ctx.strokeText(promptText, w / 2, promptY);

            ctx.fillStyle = PROMPT_COLOR;
            ctx.fillText(promptText, w / 2, promptY);
        }

        // ── Credits ────────────────────────────────────────────
        ctx.font = CREDITS_FONT;
        ctx.textBaseline = "bottom";
        const creditsText = "\u00a9 Game created by Jakub Kwarcinski";
        const creditsY = h - 24;

        drawOutlinedText(
            ctx,
            creditsText,
            w / 2,
            creditsY,
            CREDITS_COLOR,
            OUTLINE_COLOR,
            TEXT_OUTLINE_WIDTH / 2
        );

        ctx.restore();
    },
};
