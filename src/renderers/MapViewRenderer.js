import { MessageRenderer } from "./MessageRenderer.js";
import { MAP_MARKER_COLORS } from "./MapRenderers.js";
import { MESSAGES } from "../messages.js";

const FONT_TITLE = `normal 24px "Silkscreen", monospace`;
const FONT_BODY = `normal 18px "Silkscreen", monospace`;
const SHADOW_COLOR = "rgba(0, 0, 0, 0.55)";
const DIVIDER_COLOR = "rgba(115,116,180,0.6)";
const PANEL_BG = "#3b1158";
const PANEL_BORDER = { color: "#fff", width: 2, steps: 3 };
const DISABLED_ALPHA = 0.35;
const PIP_FILLED_COLOR = "#f5c542";
const PIP_EMPTY_COLOR = "#7a8a99";

const SCREEN_MARGIN = 12;
const PAD_X = 28;
const PAD_Y = 14;
const TITLE_H = 32;
const LINE_H = 18;
const TITLE_GAP = 4;
const ROW_GAP = 12;
const DIVIDER_H = 2;
const SEGMENT_GAP = 36;
const SWATCH_SIZE = 14;
const KEY_TEXT_GAP = 10;
const PIP_SIZE = 8;
const PIP_GAP = 4;

const TEXT = MESSAGES.MAP;

function drawShadowedText(ctx, text, x, y, color) {
    ctx.fillStyle = SHADOW_COLOR;
    ctx.fillText(text, x + 1, y + 1);
    ctx.fillStyle = color;
    ctx.fillText(text, x, y);
}

function drawSwatch(ctx, shape, color, x, y) {
    ctx.fillStyle = color;
    if (shape === "circle") {
        ctx.beginPath();
        ctx.arc(x + SWATCH_SIZE / 2, y + SWATCH_SIZE / 2, SWATCH_SIZE / 2, 0, Math.PI * 2);
        ctx.fill();
    } else if (shape === "flag") {
        ctx.fillRect(x + 2, y, 3, SWATCH_SIZE);
        ctx.beginPath();
        ctx.moveTo(x + 5, y);
        ctx.lineTo(x + SWATCH_SIZE, y + SWATCH_SIZE / 4 + 1);
        ctx.lineTo(x + 5, y + SWATCH_SIZE / 2 + 2);
        ctx.closePath();
        ctx.fill();
    } else {
        ctx.fillRect(x, y, SWATCH_SIZE, SWATCH_SIZE);
    }
}

function getPipsWidth(count) {
    return count * PIP_SIZE + (count - 1) * PIP_GAP;
}

// Legend and controls rows share one layout: items are measured, then centered as a group.
const LEGEND_ITEMS = [
    { shape: "circle", color: MAP_MARKER_COLORS.player, text: TEXT.LEGEND.PLAYER },
    { shape: "square", color: MAP_MARKER_COLORS.checkpoint, text: TEXT.LEGEND.CHECKPOINT },
    {
        shape: "square",
        color: MAP_MARKER_COLORS.checkpointReached,
        text: TEXT.LEGEND.CHECKPOINT_REACHED,
    },
    { shape: "flag", color: MAP_MARKER_COLORS.exit, text: TEXT.LEGEND.EXIT },
];

function getLegendItemWidth(ctx, item) {
    return SWATCH_SIZE + KEY_TEXT_GAP + ctx.measureText(item.text).width;
}

function getControlItemWidth(ctx, item) {
    const pipsW = item.pips ? KEY_TEXT_GAP + getPipsWidth(item.pips.count) : 0;
    return (
        ctx.measureText(item.keys).width + KEY_TEXT_GAP + ctx.measureText(item.text).width + pipsW
    );
}

function getRowWidth(widths) {
    return widths.reduce((sum, w) => sum + w, 0) + (widths.length - 1) * SEGMENT_GAP;
}

function drawLegendRow(ctx, left, y) {
    let x = left;
    ctx.textAlign = "left";
    for (const item of LEGEND_ITEMS) {
        drawSwatch(ctx, item.shape, item.color, x, y + (LINE_H - SWATCH_SIZE) / 2);
        drawShadowedText(ctx, item.text, x + SWATCH_SIZE + KEY_TEXT_GAP, y, "#fff");
        x += getLegendItemWidth(ctx, item) + SEGMENT_GAP;
    }
}

function drawControlsRow(ctx, left, y, items) {
    let x = left;
    ctx.textAlign = "left";
    for (const item of items) {
        ctx.globalAlpha = item.enabled ? 1 : DISABLED_ALPHA;
        drawShadowedText(ctx, item.keys, x, y, TEXT.KEY_COLOR);
        const textX = x + ctx.measureText(item.keys).width + KEY_TEXT_GAP;
        drawShadowedText(ctx, item.text, textX, y, TEXT.TEXT_COLOR);
        if (item.pips) {
            let pipX = textX + ctx.measureText(item.text).width + KEY_TEXT_GAP;
            const pipY = y + (LINE_H - PIP_SIZE) / 2;
            for (let i = 0; i < item.pips.count; i++) {
                ctx.fillStyle = i <= item.pips.active ? PIP_FILLED_COLOR : PIP_EMPTY_COLOR;
                ctx.fillRect(pipX, pipY, PIP_SIZE, PIP_SIZE);
                pipX += PIP_SIZE + PIP_GAP;
            }
        }
        x += getControlItemWidth(ctx, item) + SEGMENT_GAP;
        ctx.globalAlpha = 1;
    }
}

function drawHeader(ctx, canvas, levelName) {
    ctx.font = FONT_BODY;
    const panelW = Math.max(300, Math.ceil(ctx.measureText(levelName).width) + PAD_X * 2);
    const panelH = PAD_Y * 2 + TITLE_H + TITLE_GAP + LINE_H;
    const panelX = Math.round((canvas.width - panelW) / 2);
    MessageRenderer.drawBackground(
        ctx,
        panelX,
        SCREEN_MARGIN,
        panelW,
        panelH,
        PANEL_BORDER,
        PANEL_BG
    );

    const centerX = canvas.width / 2;
    ctx.textAlign = "center";
    ctx.font = FONT_TITLE;
    drawShadowedText(ctx, TEXT.TITLE.text, centerX, SCREEN_MARGIN + PAD_Y, TEXT.TITLE.color);
    ctx.font = FONT_BODY;
    drawShadowedText(ctx, levelName, centerX, SCREEN_MARGIN + PAD_Y + TITLE_H + TITLE_GAP, "#fff");
}

function drawFooter(ctx, canvas, state) {
    ctx.font = FONT_BODY;
    const controls = [
        {
            keys: TEXT.HINTS.ZOOM_KEYS,
            text: TEXT.ZOOM_TEXT(state.zoom),
            enabled: state.canZoomIn || state.canZoomOut,
            pips: { count: state.zoomLevelsCount, active: state.zoomIndex },
        },
        { keys: TEXT.HINTS.MOVE_KEYS, text: TEXT.HINTS.MOVE, enabled: state.canMove },
        { keys: TEXT.HINTS.CLOSE_KEYS, text: TEXT.HINTS.CLOSE, enabled: true },
    ];
    const legendW = getRowWidth(LEGEND_ITEMS.map((item) => getLegendItemWidth(ctx, item)));
    const controlsW = getRowWidth(controls.map((item) => getControlItemWidth(ctx, item)));
    const contentW = Math.ceil(Math.max(legendW, controlsW));

    const panelW = contentW + PAD_X * 2;
    const panelH = PAD_Y * 2 + LINE_H + ROW_GAP * 2 + DIVIDER_H + LINE_H;
    const panelX = Math.round((canvas.width - panelW) / 2);
    const panelY = canvas.height - SCREEN_MARGIN - panelH;
    MessageRenderer.drawBackground(ctx, panelX, panelY, panelW, panelH, PANEL_BORDER, PANEL_BG);

    const contentX = panelX + PAD_X;
    let y = panelY + PAD_Y;
    drawLegendRow(ctx, Math.round(canvas.width / 2 - legendW / 2), y);
    y += LINE_H + ROW_GAP;
    ctx.fillStyle = DIVIDER_COLOR;
    ctx.fillRect(contentX, y, contentW, DIVIDER_H);
    y += DIVIDER_H + ROW_GAP;
    drawControlsRow(ctx, Math.round(canvas.width / 2 - controlsW / 2), y, controls);
}

// UI overlay of the map view: title panel at the top, legend + controls panel at the bottom.
// state: { levelName, zoom, zoomIndex, zoomLevelsCount, canZoomIn, canZoomOut, canMove }
export const MapViewRenderer = {
    draw(ctx, canvas, state) {
        ctx.save();
        ctx.textBaseline = "top";
        drawHeader(ctx, canvas, state.levelName);
        drawFooter(ctx, canvas, state);
        ctx.restore();
    },
};
