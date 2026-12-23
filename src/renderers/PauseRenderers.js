import { MessageRenderer } from "./MessageRenderer.js";
import { PAUSE_MENU_ITEMS } from "../config/pauseMenu.js";
import { KEYS_MAP } from "../config/keysMap.js";
import { MESSAGES, formatPlayTime } from "../messages.js";

const FONT_TITLE = `normal 24px "Silkscreen", monospace`;
const FONT_BODY = `normal 18px "Silkscreen", monospace`;
const SHADOW_COLOR = "rgba(0, 0, 0, 0.55)";
const DIVIDER_COLOR = "rgba(115,116,180,0.6)";
const BAR_COLOR = "#5b2a86";
const DANGER_BAR_COLOR = "#6e2150";
const OVERLAY_COLOR = "rgba(0, 0, 0, 0.62)";

const PANEL_W = 600;
const PAD_X = 40;
const PAD_Y = 28;
const CONTENT_W = PANEL_W - PAD_X * 2;

const TITLE_H = 32;
const LINE_H = 18;
const TITLE_GAP = 10;
const SECTION_GAP = 16;
const DIVIDER_H = 2;
const ITEM_H = 32;
const ITEM_GAP = 2;
const GROUP_GAP = 8; // on both sides of the divider between item groups
const TEXT_OFFSET_Y = Math.round((ITEM_H - LINE_H) / 2);
const ITEM_PAD_X = 14;
const TRIANGLE_W = 10;
const TRIANGLE_H = 14;
const TEXT_OFFSET_X = ITEM_PAD_X + TRIANGLE_W + 14;
const CONFIRM_LINE_GAP = 6;
const FOOTER_GAP = 40;

const COLORS = MESSAGES.PAUSE.COLORS;

function drawShadowedText(ctx, text, x, y, color) {
    ctx.fillStyle = SHADOW_COLOR;
    ctx.fillText(text, x + 1, y + 1);
    ctx.fillStyle = color;
    ctx.fillText(text, x, y);
}

function drawDivider(ctx, x, y) {
    ctx.fillStyle = DIVIDER_COLOR;
    ctx.fillRect(x, y, CONTENT_W, DIVIDER_H);
}

// "KeyI" -> "I", "Escape" -> "ESC"
function formatKeyCode(code) {
    if (code.startsWith("Key")) {
        return code.slice(3);
    }
    return code === "Escape" ? "ESC" : code.toUpperCase();
}

// Height of the rows block, including the dividers between groups.
function getItemsHeight(items) {
    let height = 0;
    items.forEach((item, i) => {
        if (i > 0) {
            height += item.group === items[i - 1].group ? ITEM_GAP : GROUP_GAP * 2 + DIVIDER_H;
        }
        height += ITEM_H;
    });
    return height;
}

// One selectable row: highlight bar + triangle when selected, optional shortcut on the right.
function drawRow(ctx, x, y, { label, hint, selected, danger }) {
    if (selected) {
        ctx.fillStyle = danger ? DANGER_BAR_COLOR : BAR_COLOR;
        ctx.fillRect(x, y, CONTENT_W, ITEM_H);

        ctx.fillStyle = danger ? COLORS.DANGER_SELECTED : COLORS.ACCENT;
        const centerY = y + ITEM_H / 2;
        ctx.beginPath();
        ctx.moveTo(x + ITEM_PAD_X, centerY - TRIANGLE_H / 2);
        ctx.lineTo(x + ITEM_PAD_X, centerY + TRIANGLE_H / 2);
        ctx.lineTo(x + ITEM_PAD_X + TRIANGLE_W, centerY);
        ctx.closePath();
        ctx.fill();
    }

    let color = danger ? COLORS.DANGER : COLORS.ITEM;
    if (selected) {
        color = danger ? COLORS.DANGER_SELECTED : COLORS.ITEM_SELECTED;
    }
    ctx.textAlign = "left";
    drawShadowedText(ctx, label, x + TEXT_OFFSET_X, y + TEXT_OFFSET_Y, color);
    if (hint) {
        ctx.textAlign = "right";
        ctx.fillStyle = COLORS.KEY_HINT;
        ctx.fillText(hint, x + CONTENT_W - ITEM_PAD_X, y + TEXT_OFFSET_Y);
    }
}

// Controls hints: the primary one ends and the secondary one starts at the panel center.
function drawFooter(ctx, centerX, y, { primary, secondary }) {
    ctx.textAlign = "right";
    ctx.fillStyle = "#fff";
    ctx.fillText(primary, centerX - FOOTER_GAP / 2, y);
    ctx.textAlign = "left";
    ctx.fillStyle = COLORS.KEY_HINT;
    ctx.fillText(secondary, centerX + FOOTER_GAP / 2, y);
}

function drawPanelBackground(ctx, canvas, panelH) {
    const panelX = Math.round((canvas.width - PANEL_W) / 2);
    const panelY = Math.round((canvas.height - panelH) / 2);
    MessageRenderer.drawBackground(
        ctx,
        panelX,
        panelY,
        PANEL_W,
        panelH,
        { color: "#fff", width: 2, steps: 3 },
        "#3b1158"
    );
    return { panelX, panelY };
}

export const DefaultPauseRenderer = {
    // Full pause screen: dark overlay + panel. The panel is opaque but its size differs between
    // the menu and the confirmation, so redraw the game frame first (see redrawPauseScreen).
    // state: { selectedIndex, isFullscreen, confirmAction, confirmIndex,
    //          levelName, playTimeMs, deathCount }
    drawPauseScreen(ctx, canvas, state) {
        ctx.save();
        ctx.fillStyle = OVERLAY_COLOR;
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.textBaseline = "top";

        const confirmItem =
            state.confirmAction === null
                ? null
                : PAUSE_MENU_ITEMS.find((item) => item.action === state.confirmAction);
        if (confirmItem) {
            this.drawConfirmPanel(ctx, canvas, confirmItem, state.confirmIndex);
        } else {
            this.drawMenuPanel(ctx, canvas, state);
        }

        ctx.restore();
    },

    drawMenuPanel(ctx, canvas, state) {
        const items = PAUSE_MENU_ITEMS;
        const centerX = canvas.width / 2;
        const panelH =
            PAD_Y +
            TITLE_H +
            TITLE_GAP +
            LINE_H +
            SECTION_GAP +
            DIVIDER_H +
            SECTION_GAP +
            getItemsHeight(items) +
            SECTION_GAP +
            DIVIDER_H +
            SECTION_GAP +
            LINE_H +
            PAD_Y;
        const { panelX, panelY } = drawPanelBackground(ctx, canvas, panelH);
        const contentX = panelX + PAD_X;
        const contentRight = contentX + CONTENT_W;

        // Header: title, then level / time / deaths
        let y = panelY + PAD_Y;
        ctx.textAlign = "center";
        ctx.font = FONT_TITLE;
        drawShadowedText(ctx, MESSAGES.PAUSE.TITLE.text, centerX, y, MESSAGES.PAUSE.TITLE.color);
        y += TITLE_H + TITLE_GAP;
        ctx.font = FONT_BODY;
        ctx.textAlign = "left";
        drawShadowedText(ctx, state.levelName, contentX, y, "#fff");
        ctx.textAlign = "center";
        drawShadowedText(
            ctx,
            MESSAGES.STATS.TIME_TEXT(formatPlayTime(state.playTimeMs)),
            centerX,
            y,
            MESSAGES.STATS.TIME_COLOR
        );
        ctx.textAlign = "right";
        drawShadowedText(
            ctx,
            MESSAGES.LEVEL_COMPLETE.DEATHS_TEXT(state.deathCount),
            contentRight,
            y,
            MESSAGES.LEVEL_COMPLETE.DEATHS_COLOR
        );
        y += LINE_H + SECTION_GAP;
        drawDivider(ctx, contentX, y);
        y += DIVIDER_H + SECTION_GAP;

        // Rows
        items.forEach((item, i) => {
            if (i > 0) {
                if (item.group === items[i - 1].group) {
                    y += ITEM_GAP;
                } else {
                    y += GROUP_GAP;
                    drawDivider(ctx, contentX, y);
                    y += DIVIDER_H + GROUP_GAP;
                }
            }
            drawRow(ctx, contentX, y, {
                label:
                    state.isFullscreen && item.labelWhenFullscreen
                        ? item.labelWhenFullscreen
                        : item.label,
                hint: item.keyAction ? formatKeyCode(KEYS_MAP[item.keyAction]) : null,
                selected: i === state.selectedIndex,
                danger: item.danger,
            });
            y += ITEM_H;
        });

        y += SECTION_GAP;
        drawDivider(ctx, contentX, y);
        y += DIVIDER_H + SECTION_GAP;
        drawFooter(ctx, centerX, y, MESSAGES.PAUSE.HINTS.MENU);
    },

    // Confirmation of a destructive action: Cancel (preselected) or the action itself.
    drawConfirmPanel(ctx, canvas, item, confirmIndex) {
        const { title, lines, confirmLabel } = item.confirm;
        const centerX = canvas.width / 2;
        const linesH = lines.length * LINE_H + (lines.length - 1) * CONFIRM_LINE_GAP;
        const panelH =
            PAD_Y +
            TITLE_H +
            TITLE_GAP +
            linesH +
            SECTION_GAP +
            DIVIDER_H +
            SECTION_GAP +
            ITEM_H * 2 +
            ITEM_GAP +
            SECTION_GAP +
            DIVIDER_H +
            SECTION_GAP +
            LINE_H +
            PAD_Y;
        const { panelX, panelY } = drawPanelBackground(ctx, canvas, panelH);
        const contentX = panelX + PAD_X;

        let y = panelY + PAD_Y;
        ctx.textAlign = "center";
        ctx.font = FONT_TITLE;
        drawShadowedText(ctx, title, centerX, y, COLORS.DANGER);
        y += TITLE_H + TITLE_GAP;
        ctx.font = FONT_BODY;
        for (const line of lines) {
            drawShadowedText(ctx, line, centerX, y, "#fff");
            y += LINE_H + CONFIRM_LINE_GAP;
        }
        y += SECTION_GAP - CONFIRM_LINE_GAP;
        drawDivider(ctx, contentX, y);
        y += DIVIDER_H + SECTION_GAP;

        drawRow(ctx, contentX, y, {
            label: MESSAGES.PAUSE.CANCEL,
            selected: confirmIndex === 0,
            danger: false,
        });
        y += ITEM_H + ITEM_GAP;
        drawRow(ctx, contentX, y, {
            label: confirmLabel,
            selected: confirmIndex === 1,
            danger: true,
        });
        y += ITEM_H + SECTION_GAP;

        drawDivider(ctx, contentX, y);
        y += DIVIDER_H + SECTION_GAP;
        drawFooter(ctx, centerX, y, MESSAGES.PAUSE.HINTS.CONFIRM);
    },
};
