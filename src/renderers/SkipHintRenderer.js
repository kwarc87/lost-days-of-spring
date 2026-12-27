import { KEYS_MAP } from "../config/keysMap.js";
import { MessageRenderer } from "./MessageRenderer.js";

const FONT = `700 14px "Silkscreen", monospace`;
const LABEL = "SKIP";
const KEY_LABEL = KEYS_MAP.skipMessage.replace("Key", "");

// Palette shared with the rest of the UI: panel purple + the gold of coins / gallery header.
const TAB_BG = "#3b1158";
const TAB_BORDER = { color: "#f5c542", width: 2, steps: 2 };
const TAB_SHADOW = { color: "rgba(0, 0, 0, 0.55)", width: 2, steps: 2 };
const KEY_FACE = "#f5c542";
const KEY_HIGHLIGHT = "#fff7c2";
const KEY_EDGE = "#7a4a00";
const LABEL_COLOR = "#f0cc8b";

const TAB_H = 30;
const TAB_OVERLAP = 10; // how far the tab reaches below the panel's top edge
const TAB_PAD_X = 8;
const TAB_GAP = 8;
const TAB_SHADOW_OFFSET = 2;
const KEY_W = 18;
const KEY_H = 20;
const KEY_EDGE_H = 2; // 3D "thickness" at the bottom of the keycap
const EDGE_INSET = 16;

// Pixel-art "[S] SKIP" tab sitting on the top edge of a message panel, so it takes no room inside.
// Solid colours and a hard drop shadow keep it crisp like the rest of the UI; opacity is only
// used for the short fade-in.
export const SkipHintRenderer = {
    draw(ctx, panelRect, opacity = 1) {
        ctx.save();
        ctx.globalAlpha = opacity;
        ctx.font = FONT;
        ctx.textBaseline = "middle";

        const labelW = ctx.measureText(LABEL).width;
        const tabW = Math.ceil(TAB_PAD_X + KEY_W + TAB_GAP + labelW + TAB_PAD_X + 2);
        const tabX = Math.max(
            panelRect.x + EDGE_INSET / 2,
            panelRect.x + panelRect.w - tabW - EDGE_INSET
        );
        const tabY = Math.round(panelRect.y + TAB_OVERLAP - TAB_H);
        const midY = tabY + TAB_H / 2;

        MessageRenderer.drawBackground(
            ctx,
            tabX,
            tabY + TAB_SHADOW_OFFSET,
            tabW,
            TAB_H,
            TAB_SHADOW,
            null
        );
        MessageRenderer.drawBackground(ctx, tabX, tabY, tabW, TAB_H, TAB_BORDER, TAB_BG);

        const keyX = tabX + TAB_PAD_X;
        const keyY = Math.round(midY - KEY_H / 2);
        const faceH = KEY_H - KEY_EDGE_H;
        ctx.fillStyle = KEY_EDGE;
        ctx.fillRect(keyX, keyY, KEY_W, KEY_H);
        ctx.fillStyle = KEY_FACE;
        ctx.fillRect(keyX, keyY, KEY_W, faceH);
        ctx.fillStyle = KEY_HIGHLIGHT;
        ctx.fillRect(keyX + 2, keyY, KEY_W - 4, 2);

        ctx.fillStyle = TAB_BG;
        ctx.textAlign = "center";
        ctx.fillText(KEY_LABEL, keyX + KEY_W / 2, keyY + faceH / 2 + 2);

        ctx.fillStyle = LABEL_COLOR;
        ctx.textAlign = "left";
        ctx.fillText(LABEL, keyX + KEY_W + TAB_GAP, midY + 1);

        ctx.restore();
    },
};
