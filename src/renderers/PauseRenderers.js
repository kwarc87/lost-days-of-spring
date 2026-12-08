import { formatPlayTime } from "../messages.js";
import { MessageRenderer } from "./MessageRenderer.js";

const FONT_TITLE = `normal 24px "Silkscreen", monospace`;
const FONT_BODY = `normal 18px "Silkscreen", monospace`;
const TITLE_COLOR = "#f5c542";
const ITEM_COLOR = "#ffffff";
const ITEM_DIMMED_COLOR = "#7a8a99";
const TIME_COLOR = "#a0c4ff";
const TRIANGLE_COLOR = "#f5c542";
const SHADOW_COLOR = "rgba(0, 0, 0, 0.55)";
const SHADOW_OFFSET = 1;

export function getMenuItems(isFullscreen) {
    return [
        "Resume game",
        "Reset to last checkpoint",
        "Restart level",
        "Reset progress",
        "Artifact gallery",
        "Level statistics",
        isFullscreen ? "Exit fullscreen" : "Enter fullscreen",
        "Return to main screen",
    ];
}

// Indices into getMenuItems(), named to avoid magic numbers at call sites.
export const PAUSE_MENU_ACTION = {
    RESUME: 0,
    RESET_TO_CHECKPOINT: 1,
    RESTART_LEVEL: 2,
    RESET_PROGRESS: 3,
    GALLERY: 4,
    LEVEL_STATS: 5,
    TOGGLE_FULLSCREEN: 6,
    RETURN_TO_TITLE: 7,
};

export const PAUSE_MENU_ITEM_COUNT = Object.keys(PAUSE_MENU_ACTION).length;

const PAD_X = 24;
const PAD_Y = 18;

const TITLE_H = 24;
const TIME_GAP = 18;
const TIME_H = 24;
const TITLE_GAP = 18;
const ITEM_H = 18;
const ITEM_GAP = 9;
const TRIANGLE_W = 12;
const TRIANGLE_PAD = 12;

export const DefaultPauseRenderer = {
    // Full pause screen: dark overlay + panel. Call once when pausing.
    drawPauseScreen(ctx, canvas, selectedIndex = 0, playTimeMs = 0, isFullscreen = false) {
        this.drawPauseBackground(ctx, canvas);
        this.drawPausePanel(ctx, canvas, selectedIndex, playTimeMs, isFullscreen);
    },

    // Full-screen dark overlay only.
    drawPauseBackground(ctx, canvas) {
        ctx.save();
        ctx.fillStyle = "rgba(0, 0, 0, 0.62)";
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.restore();
    },

    // Panel + items only. Background is fully opaque so redrawing cleanly
    // replaces the previous panel without blending issues — no snapshot needed.
    drawPausePanel(ctx, canvas, selectedIndex = 0, playTimeMs = 0, isFullscreen = false) {
        const w = canvas.width;
        const h = canvas.height;
        const menuItems = getMenuItems(isFullscreen);
        const timeText = `Time: ${formatPlayTime(playTimeMs)}`;

        ctx.save();

        ctx.font = FONT_BODY;
        let maxItemW = 0;
        for (const item of menuItems) {
            maxItemW = Math.max(maxItemW, ctx.measureText(item).width);
        }

        const contentW = TRIANGLE_W + TRIANGLE_PAD + maxItemW;
        ctx.font = FONT_TITLE;
        const titleW = ctx.measureText("PAUSED").width;
        ctx.font = FONT_BODY;
        const timeW = ctx.measureText(timeText).width;
        const panelW = Math.ceil(Math.max(contentW, titleW, timeW)) + PAD_X * 2;
        const panelH =
            PAD_Y +
            TITLE_H +
            TIME_GAP +
            TIME_H +
            TITLE_GAP +
            menuItems.length * ITEM_H +
            (menuItems.length - 1) * ITEM_GAP +
            PAD_Y;

        const panelX = Math.round(w / 2 - panelW / 2);
        const panelY = Math.round(h / 2 - panelH / 2);

        MessageRenderer.drawBackground(
            ctx,
            panelX,
            panelY,
            panelW,
            panelH,
            { color: "#fff", width: 2, steps: 3 },
            "#3b1158"
        );

        // Title
        ctx.font = FONT_TITLE;
        ctx.textBaseline = "top";
        ctx.textAlign = "center";
        ctx.fillStyle = SHADOW_COLOR;
        ctx.fillText("PAUSED", w / 2 + SHADOW_OFFSET, panelY + PAD_Y + SHADOW_OFFSET);
        ctx.fillStyle = TITLE_COLOR;
        ctx.fillText("PAUSED", w / 2, panelY + PAD_Y);

        // Play time
        const timeY = panelY + PAD_Y + TITLE_H + TIME_GAP;
        ctx.font = FONT_BODY;
        ctx.fillStyle = SHADOW_COLOR;
        ctx.fillText(timeText, w / 2 + SHADOW_OFFSET, timeY + SHADOW_OFFSET);
        ctx.fillStyle = TIME_COLOR;
        ctx.fillText(timeText, w / 2, timeY);

        // Menu items
        ctx.font = FONT_BODY;
        ctx.textAlign = "left";
        ctx.textBaseline = "middle";

        const itemsStartY = panelY + PAD_Y + TITLE_H + TIME_GAP + TIME_H + TITLE_GAP;

        for (let i = 0; i < menuItems.length; i++) {
            const itemCenterY = itemsStartY + i * (ITEM_H + ITEM_GAP) + ITEM_H / 2;
            const isSelected = i === selectedIndex;
            const textX = panelX + PAD_X + TRIANGLE_W + TRIANGLE_PAD;

            if (isSelected) {
                const tx = panelX + PAD_X;
                ctx.fillStyle = TRIANGLE_COLOR;
                ctx.beginPath();
                ctx.moveTo(tx, itemCenterY - TRIANGLE_W / 2);
                ctx.lineTo(tx, itemCenterY + TRIANGLE_W / 2);
                ctx.lineTo(tx + TRIANGLE_W, itemCenterY);
                ctx.closePath();
                ctx.fill();
            }

            ctx.fillStyle = SHADOW_COLOR;
            ctx.fillText(menuItems[i], textX + SHADOW_OFFSET, itemCenterY + SHADOW_OFFSET);
            ctx.fillStyle = isSelected ? ITEM_COLOR : ITEM_DIMMED_COLOR;
            ctx.fillText(menuItems[i], textX, itemCenterY);
        }

        ctx.restore();
    },
};
