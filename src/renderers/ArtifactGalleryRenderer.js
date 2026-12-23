import { getImg } from "../utils/imgCache.js";
import { MessageRenderer } from "./MessageRenderer.js";

const ICON_SIZE = 80;
const ICON_OUTLINE = 6;
const ICON_SLOT = ICON_SIZE + ICON_OUTLINE * 2; // 92
const ICON_GAP = 16;
const VISIBLE = 7;
const CAROUSEL_W = VISIBLE * ICON_SLOT + (VISIBLE - 1) * ICON_GAP; // 740
const PANEL_PAD = 32;
const PANEL_PAD_X = 40;
// Wide enough for the longest artifact line (~87 characters of the 18 px font) with side margins
const PANEL_W = 1200;
const INDICATOR_H = 12;
const INDICATOR_GAP = 8;
const SECTION_GAP = 16;
const DESC_GAP = 24;
const DIVIDER_H = 2;
const HEADER_H = 24;
const FOOTER_H = 18;
const TITLE_LINE_H = 32 + 6;
const BODY_LINE_H = 18 + 6;
const MIN_DESC_H = 18 + BODY_LINE_H; // "???" + "Not found yet"
const NAV_W = 10;
const NAV_H = 16;
const NAV_GAP = 28;
const ANIM_DURATION = 150;
const FONT_TITLE = `normal 24px "Silkscreen", monospace`;
const FONT_BODY = `normal 18px "Silkscreen", monospace`;
const HEADER_COLOR = "#f5c542";
const COUNTER_COLOR = "#a0c4ff";
const HINT_COLOR = "#7a8a99";
const DIVIDER_COLOR = "rgba(115,116,180,0.6)";
const SHADOW_COLOR = "rgba(0,0,0,0.55)";

// Outer border: all offsets within radius ICON_OUTLINE (circle fill → only boundary is visible after sprite drawn on top)
const OUTLINE_OFFSETS = [];
for (let ox = -ICON_OUTLINE; ox <= ICON_OUTLINE; ox++) {
    for (let oy = -ICON_OUTLINE; oy <= ICON_OUTLINE; oy++) {
        if (ox * ox + oy * oy <= ICON_OUTLINE * ICON_OUTLINE && (ox !== 0 || oy !== 0)) {
            OUTLINE_OFFSETS.push([ox, oy]);
        }
    }
}

let _iconOc = null,
    _iconOctx = null;
let _borderOc = null,
    _borderOctx = null;

function getIconCanvas() {
    if (!_iconOc) {
        _iconOc = document.createElement("canvas");
        _iconOc.width = ICON_SLOT;
        _iconOc.height = ICON_SLOT;
        _iconOctx = _iconOc.getContext("2d");
    }
    return [_iconOc, _iconOctx];
}

function getBorderCanvas() {
    if (!_borderOc) {
        _borderOc = document.createElement("canvas");
        _borderOc.width = ICON_SLOT;
        _borderOc.height = ICON_SLOT;
        _borderOctx = _borderOc.getContext("2d");
    }
    return [_borderOc, _borderOctx];
}

function estimateDescHeight(artifact) {
    if (!artifact?.collected || !artifact.message) {
        return MIN_DESC_H;
    }
    const { title, lines = [] } = artifact.message;
    let h = 0;
    if (title) {
        h += TITLE_LINE_H;
    }
    if (lines.length > 0) {
        h += lines.length * BODY_LINE_H - (BODY_LINE_H - 18);
    }
    return Math.max(h, MIN_DESC_H);
}

function drawShadowedText(ctx, text, x, y, color) {
    ctx.fillStyle = SHADOW_COLOR;
    ctx.fillText(text, x + 1, y + 1);
    ctx.fillStyle = color;
    ctx.fillText(text, x, y);
}

function drawDivider(ctx, x, y, w) {
    ctx.fillStyle = DIVIDER_COLOR;
    ctx.fillRect(x, y, w, DIVIDER_H);
}

export class ArtifactGalleryRenderer {
    constructor() {
        this.isOpen = false;
        this.artifacts = [];
        this.selectedIndex = 0;
        this._animOffset = 0;
        this._animStartOffset = 0;
        this._animStartAt = 0;
        this._maxDescH = MIN_DESC_H;
        this._collectedCount = 0;
    }

    open(artifacts, startIndex = 0) {
        this.isOpen = true;
        this.artifacts = artifacts;
        this._collectedCount = artifacts.filter((a) => a.collected).length;
        this.selectedIndex = Math.min(Math.max(startIndex, 0), Math.max(artifacts.length - 1, 0));
        this._animOffset = 0;
        this._animStartOffset = 0;
        this._maxDescH =
            artifacts.length > 0 ? Math.max(...artifacts.map(estimateDescHeight)) : MIN_DESC_H;
    }

    close() {
        this.isOpen = false;
    }

    navigateLeft() {
        if (this.selectedIndex <= 0) {
            return;
        }
        this.selectedIndex--;
        this._animOffset = -(ICON_SLOT + ICON_GAP);
        this._animStartOffset = this._animOffset;
        this._animStartAt = performance.now();
    }

    navigateRight() {
        if (this.selectedIndex >= this.artifacts.length - 1) {
            return;
        }
        this.selectedIndex++;
        this._animOffset = ICON_SLOT + ICON_GAP;
        this._animStartOffset = this._animOffset;
        this._animStartAt = performance.now();
    }

    draw(ctx, canvas, now) {
        if (!this.isOpen || this.artifacts.length === 0) {
            return;
        }

        if (this._animOffset !== 0) {
            const t = Math.min((now - this._animStartAt) / ANIM_DURATION, 1);
            this._animOffset = this._animStartOffset * (1 - t);
            if (t >= 1) {
                this._animOffset = 0;
            }
        }

        const cw = canvas.width;
        const ch = canvas.height;
        const carouselX = Math.round(cw / 2 - CAROUSEL_W / 2);
        const panelX = Math.round(cw / 2 - PANEL_W / 2);
        const centerX = cw / 2;
        const contentX = panelX + PANEL_PAD_X;
        const contentW = PANEL_W - PANEL_PAD_X * 2;

        const CAROUSEL_SECTION =
            INDICATOR_H + INDICATOR_GAP + ICON_SLOT + INDICATOR_GAP + INDICATOR_H;
        const PANEL_H =
            PANEL_PAD +
            HEADER_H +
            SECTION_GAP +
            DIVIDER_H +
            SECTION_GAP +
            CAROUSEL_SECTION +
            DESC_GAP +
            this._maxDescH +
            DESC_GAP +
            DIVIDER_H +
            SECTION_GAP +
            FOOTER_H +
            PANEL_PAD;

        const panelY = Math.round(ch / 2 - PANEL_H / 2);
        const headerY = panelY + PANEL_PAD;
        const topDividerY = headerY + HEADER_H + SECTION_GAP;
        const carouselSectionY = topDividerY + DIVIDER_H + SECTION_GAP;
        const carouselY = carouselSectionY + INDICATOR_H + INDICATOR_GAP;
        const descAreaY = carouselSectionY + CAROUSEL_SECTION + DESC_GAP;
        const bottomDividerY = descAreaY + this._maxDescH + DESC_GAP;
        const footerY = bottomDividerY + DIVIDER_H + SECTION_GAP;

        ctx.save();

        ctx.fillStyle = "rgba(0,0,0,0.72)";
        ctx.fillRect(0, 0, cw, ch);

        MessageRenderer.drawBackground(
            ctx,
            panelX,
            panelY,
            PANEL_W,
            PANEL_H,
            { color: "#fff", width: 2, steps: 3 },
            "#3b1158"
        );

        // Header: title on the left, collected / total counter on the right
        ctx.font = FONT_TITLE;
        ctx.textBaseline = "top";
        ctx.textAlign = "left";
        drawShadowedText(ctx, "ARTIFACTS", contentX, headerY, HEADER_COLOR);
        ctx.textAlign = "right";
        drawShadowedText(
            ctx,
            `${this._collectedCount} / ${this.artifacts.length}`,
            contentX + contentW,
            headerY,
            COUNTER_COLOR
        );
        drawDivider(ctx, contentX, topDividerY, contentW);

        // Carousel clipped region (extended vertically to show icon border)
        ctx.save();
        ctx.beginPath();
        ctx.rect(carouselX, carouselY - ICON_OUTLINE, CAROUSEL_W, ICON_SLOT + ICON_OUTLINE * 2);
        ctx.clip();

        for (let slot = -1; slot <= VISIBLE; slot++) {
            const idx = this.selectedIndex - 3 + slot;
            if (idx < 0 || idx >= this.artifacts.length) {
                continue;
            }
            const slotX = carouselX + slot * (ICON_SLOT + ICON_GAP) + this._animOffset;
            this._drawArtifactIcon(
                ctx,
                this.artifacts[idx],
                slotX,
                carouselY,
                idx === this.selectedIndex
            );
        }
        ctx.restore();

        // Selection indicator triangles (▼ above, ▲ below center slot)
        const TRI_W = 12,
            TRI_H = 10;
        ctx.fillStyle = "#fff";

        const aboveY = carouselSectionY;
        ctx.beginPath();
        ctx.moveTo(centerX - TRI_W / 2, aboveY);
        ctx.lineTo(centerX + TRI_W / 2, aboveY);
        ctx.lineTo(centerX, aboveY + TRI_H);
        ctx.closePath();
        ctx.fill();

        const belowY = carouselY + ICON_SLOT + INDICATOR_GAP;
        ctx.beginPath();
        ctx.moveTo(centerX - TRI_W / 2, belowY + TRI_H);
        ctx.lineTo(centerX + TRI_W / 2, belowY + TRI_H);
        ctx.lineTo(centerX, belowY);
        ctx.closePath();
        ctx.fill();

        // Nav arrows (left / right, shown when items exist beyond the 7-item viewport)
        const navCY = carouselY + ICON_SLOT / 2;

        if (this.selectedIndex - 3 > 0) {
            const ax = carouselX - NAV_GAP - NAV_W;
            ctx.fillStyle = "#fff";
            ctx.beginPath();
            ctx.moveTo(ax + NAV_W, navCY - NAV_H / 2);
            ctx.lineTo(ax + NAV_W, navCY + NAV_H / 2);
            ctx.lineTo(ax, navCY);
            ctx.closePath();
            ctx.fill();
        }

        if (this.selectedIndex + 3 < this.artifacts.length - 1) {
            const ax = carouselX + CAROUSEL_W + NAV_GAP;
            ctx.fillStyle = "#fff";
            ctx.beginPath();
            ctx.moveTo(ax, navCY - NAV_H / 2);
            ctx.lineTo(ax, navCY + NAV_H / 2);
            ctx.lineTo(ax + NAV_W, navCY);
            ctx.closePath();
            ctx.fill();
        }

        // Description — plain text, vertically centered in the fixed-height area
        ctx.textAlign = "center";
        ctx.textBaseline = "top";

        const artifact = this.artifacts[this.selectedIndex];
        const descH = estimateDescHeight(artifact);
        let curY = descAreaY + Math.round((this._maxDescH - descH) / 2);
        if (artifact?.collected && artifact.message) {
            const { title, lines = [] } = artifact.message;
            if (title) {
                ctx.font = FONT_TITLE;
                drawShadowedText(ctx, title.text, centerX, curY, title.color ?? "#fff");
                curY += TITLE_LINE_H;
            }
            ctx.font = FONT_BODY;
            for (const line of lines) {
                drawShadowedText(ctx, line.text, centerX, curY, line.color ?? "#fff");
                curY += BODY_LINE_H;
            }
        } else {
            ctx.font = FONT_BODY;
            drawShadowedText(ctx, "???", centerX, curY, "#fff");
            drawShadowedText(ctx, "Not found yet", centerX, curY + BODY_LINE_H, HINT_COLOR);
        }

        // Footer: controls hint
        drawDivider(ctx, contentX, bottomDividerY, contentW);
        ctx.font = FONT_BODY;
        ctx.fillStyle = HINT_COLOR;
        ctx.fillText("ARROWS \u2013 browse      ESC \u2013 return to game", centerX, footerY);

        ctx.restore();
    }

    _drawArtifactIcon(ctx, artifact, slotX, slotY, isSelected) {
        const img = getImg(artifact.url ?? "textures/icons.png");
        if (!img) {
            return;
        }

        const outlineColor = isSelected ? "#fff" : "#7374b4";
        const [oc, octx] = getIconCanvas();

        octx.clearRect(0, 0, ICON_SLOT, ICON_SLOT);
        octx.imageSmoothingEnabled = false;
        octx.drawImage(
            img,
            artifact.cordX,
            artifact.cordY,
            16,
            16,
            ICON_OUTLINE,
            ICON_OUTLINE,
            ICON_SIZE,
            ICON_SIZE
        );

        if (!artifact.collected) {
            octx.globalCompositeOperation = "source-atop";
            octx.fillStyle = "#a0c4ff";
            octx.fillRect(0, 0, ICON_SLOT, ICON_SLOT);
            octx.globalCompositeOperation = "source-over";
        }

        const [bc, bctx] = getBorderCanvas();
        bctx.clearRect(0, 0, ICON_SLOT, ICON_SLOT);
        bctx.drawImage(oc, 0, 0);
        bctx.globalCompositeOperation = "source-atop";
        bctx.fillStyle = outlineColor;
        bctx.fillRect(0, 0, ICON_SLOT, ICON_SLOT);
        bctx.globalCompositeOperation = "source-over";

        for (const [ox, oy] of OUTLINE_OFFSETS) {
            ctx.drawImage(bc, slotX + ox, slotY + oy);
        }
        ctx.drawImage(oc, slotX, slotY);
    }
}
