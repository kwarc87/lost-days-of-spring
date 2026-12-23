import { DefaultCollectibleRenderer } from "./CollectibleRenderers.js";
import { MessageRenderer } from "./MessageRenderer.js";
import { drawPixelIcon, getPixelIconSprite } from "./PixelIcons.js";
import { MESSAGES, formatPlayTime } from "../messages.js";

const PANEL_W = 640;
const PAD_X = 40;
const PAD_Y = 28;
const CONTENT_W = PANEL_W - PAD_X * 2;

const TITLE_H = 32;
const LINE_H = 18;
const SUB_GAP = 6;
const SECTION_GAP = 16;
const DIVIDER_H = 2;
const ROW_H = 24;
const ROW_GAP = 14;
const ICON_SIZE = 24;
const ICON_GAP = 16;
const CHECK_COLUMN_W = 32;
const BANNER_H = 84;
const BANNER_PAD_Y = 14;
const BANNER_TITLE_H = 36;
const STAR_GAP = 16;
const FOOTER_GAP = 40;

const TITLE_FONT = `normal 24px "Silkscreen", monospace`;
const BODY_FONT = `normal 18px "Silkscreen", monospace`;
const SHADOW_COLOR = "rgba(0,0,0,0.55)";
const DIVIDER_COLOR = "rgba(115,116,180,0.6)";
const BANNER_BG = "#4a1670";
const BANNER_BORDER = "#f5c542";
const PULSE_MS = 500;
const STAR_BOB_MS = 300;

// One entry per result row; rows whose level total is 0 are skipped.
const RESULT_ROWS = [
    {
        label: MESSAGES.STATS.ROW_LABELS.coins,
        color: MESSAGES.STATS.COINS_COLOR,
        collected: (stats) => stats.coinsCount,
        total: (stats) => stats.currentLevelCoinsCount,
        drawIcon: (ctx, x, y, now) =>
            DefaultCollectibleRenderer.drawCoin(ctx, { x, y, w: ICON_SIZE, h: ICON_SIZE }, { now }),
    },
    {
        label: MESSAGES.STATS.ROW_LABELS.splinters,
        color: MESSAGES.STATS.SPLINTERS_COLOR,
        collected: (stats) => stats.splintersCount,
        total: (stats) => stats.currentLevelSplintersCount,
        drawIcon: (ctx, x, y, now) =>
            DefaultCollectibleRenderer.drawSplinter(
                ctx,
                { x, y, w: ICON_SIZE, h: ICON_SIZE },
                { now }
            ),
    },
    {
        label: MESSAGES.STATS.ROW_LABELS.artifacts,
        color: MESSAGES.STATS.ARTIFACTS_COLOR,
        collected: (stats) => stats.artifactsCount ?? 0,
        total: (stats) => stats.currentLevelArtifactsCount ?? 0,
        drawIcon: (ctx, x, y) =>
            DefaultCollectibleRenderer.drawArtifact(
                ctx,
                { x, y, w: ICON_SIZE, h: ICON_SIZE, cordX: 400, cordY: 48 },
                { debug: false, now: 0 }
            ),
    },
    {
        label: MESSAGES.STATS.ROW_LABELS.enemies,
        color: MESSAGES.STATS.ENEMIES_COLOR,
        collected: (stats) => stats.enemiesDefeated,
        total: (stats) => stats.currentLevelEnemiesCount,
        drawIcon: (ctx, x, y) => drawPixelIcon(ctx, "skull", x, y, ICON_SIZE, ICON_SIZE),
    },
];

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

function drawPerfectionBanner(ctx, x, y, elapsed) {
    const { TITLE, TEXT, TITLE_COLOR, TITLE_PULSE_COLOR, TEXT_COLOR } = MESSAGES.STATS.PERFECTION;
    const centerX = x + CONTENT_W / 2;

    MessageRenderer.drawBackground(
        ctx,
        x,
        y,
        CONTENT_W,
        BANNER_H,
        { color: BANNER_BORDER, width: 2, steps: 2 },
        BANNER_BG
    );

    ctx.textAlign = "center";
    ctx.font = TITLE_FONT;
    const titleW = Math.ceil(ctx.measureText(TITLE).width);
    const titleY = y + BANNER_PAD_Y;
    const pulse = Math.floor(elapsed / PULSE_MS) % 2 === 1;
    drawShadowedText(ctx, TITLE, centerX, titleY, pulse ? TITLE_PULSE_COLOR : TITLE_COLOR);

    // Stars flank the title and bob in opposite directions
    const starSize = getPixelIconSprite("star").width;
    const bob = Math.round(Math.sin(elapsed / STAR_BOB_MS) * 2);
    const starY = titleY + (TITLE_H - starSize) / 2;
    drawPixelIcon(
        ctx,
        "star",
        centerX - titleW / 2 - STAR_GAP - starSize,
        starY + bob,
        starSize,
        starSize
    );
    drawPixelIcon(ctx, "star", centerX + titleW / 2 + STAR_GAP, starY - bob, starSize, starSize);

    ctx.font = BODY_FONT;
    drawShadowedText(ctx, TEXT, centerX, titleY + BANNER_TITLE_H, TEXT_COLOR);
}

// Shared panel of the level-complete and game-over screens: header, results table, optional
// Perfection banner, time/deaths summary and a footer with two controls hints.
// stats: result of buildLevelStats() — see src/utils/levelStats.js
// elapsed: ms since the screen appeared (drives the animations)
export function drawStatsPanel(
    ctx,
    canvas,
    {
        title,
        titleColor,
        subtitle,
        subtitle2,
        subtitleColor,
        stats,
        perfect = false,
        deathsText,
        deathsColor,
        footerPrimary,
        footerPrimaryColor,
        footerSecondary,
        footerSecondaryColor,
        elapsed = 0,
    }
) {
    const w = canvas.width;
    const h = canvas.height;
    const centerX = w / 2;

    let rowCount = 0;
    for (const row of RESULT_ROWS) {
        if (row.total(stats) > 0) {
            rowCount++;
        }
    }
    const rowsH = rowCount * ROW_H + Math.max(rowCount - 1, 0) * ROW_GAP;

    const panelH =
        PAD_Y +
        TITLE_H +
        SUB_GAP +
        LINE_H +
        SUB_GAP +
        LINE_H +
        SECTION_GAP +
        DIVIDER_H +
        SECTION_GAP +
        rowsH +
        (perfect ? SECTION_GAP + BANNER_H : 0) +
        SECTION_GAP +
        DIVIDER_H +
        SECTION_GAP +
        LINE_H +
        SECTION_GAP +
        DIVIDER_H +
        SECTION_GAP +
        LINE_H +
        PAD_Y;
    const panelX = Math.round((w - PANEL_W) / 2);
    const panelY = Math.round((h - panelH) / 2);
    const contentX = panelX + PAD_X;
    const contentRight = contentX + CONTENT_W;

    ctx.save();
    ctx.fillStyle = "rgba(0, 0, 0, 0.72)";
    ctx.fillRect(0, 0, w, h);
    MessageRenderer.drawBackground(
        ctx,
        panelX,
        panelY,
        PANEL_W,
        panelH,
        { color: "#fff", width: 2, steps: 3 },
        "#3b1158"
    );
    ctx.imageSmoothingEnabled = false;
    ctx.textBaseline = "top";
    ctx.textAlign = "center";

    // Header
    let y = panelY + PAD_Y;
    ctx.font = TITLE_FONT;
    drawShadowedText(ctx, title, centerX, y, titleColor);
    y += TITLE_H + SUB_GAP;
    ctx.font = BODY_FONT;
    drawShadowedText(ctx, subtitle, centerX, y, subtitleColor);
    y += LINE_H + SUB_GAP;
    drawShadowedText(ctx, subtitle2, centerX, y, subtitleColor);
    y += LINE_H + SECTION_GAP;
    drawDivider(ctx, contentX, y);
    y += DIVIDER_H + SECTION_GAP;

    // Results: icon, label, value aligned to the right, check mark when complete
    const textOffY = Math.round((ROW_H - LINE_H) / 2);
    const valueRight = contentRight - CHECK_COLUMN_W;
    let isFirstRow = true;
    for (const row of RESULT_ROWS) {
        const total = row.total(stats);
        if (total <= 0) {
            continue;
        }
        if (!isFirstRow) {
            y += ROW_GAP;
        }
        isFirstRow = false;

        const collected = row.collected(stats);
        row.drawIcon(ctx, contentX, y, elapsed);
        ctx.font = BODY_FONT;
        ctx.textAlign = "left";
        drawShadowedText(ctx, row.label, contentX + ICON_SIZE + ICON_GAP, y + textOffY, "#fff");
        ctx.textAlign = "right";
        drawShadowedText(ctx, `${collected} / ${total}`, valueRight, y + textOffY, row.color);
        if (collected >= total) {
            drawPixelIcon(
                ctx,
                "check",
                contentRight - CHECK_COLUMN_W + ICON_GAP / 2,
                y,
                CHECK_COLUMN_W - ICON_GAP / 2,
                ROW_H
            );
        }
        y += ROW_H;
    }

    if (perfect) {
        y += SECTION_GAP;
        drawPerfectionBanner(ctx, contentX, y, elapsed);
        y += BANNER_H;
    }

    // Run summary: time on the left, deaths on the right
    y += SECTION_GAP;
    drawDivider(ctx, contentX, y);
    y += DIVIDER_H + SECTION_GAP;
    ctx.font = BODY_FONT;
    ctx.textAlign = "left";
    drawShadowedText(
        ctx,
        MESSAGES.STATS.TIME_TEXT(formatPlayTime(stats.playTimeMs)),
        contentX,
        y,
        MESSAGES.STATS.TIME_COLOR
    );
    ctx.textAlign = "right";
    drawShadowedText(ctx, deathsText, contentRight, y, deathsColor);
    y += LINE_H + SECTION_GAP;

    // Footer: the primary hint ends and the secondary one starts at the panel center, so the
    // primary one stays put while the secondary one changes (e.g. the game-over countdown)
    drawDivider(ctx, contentX, y);
    y += DIVIDER_H + SECTION_GAP;
    ctx.textAlign = "right";
    ctx.fillStyle = footerPrimaryColor;
    ctx.fillText(footerPrimary, centerX - FOOTER_GAP / 2, y);
    ctx.textAlign = "left";
    ctx.fillStyle = footerSecondaryColor;
    ctx.fillText(footerSecondary, centerX + FOOTER_GAP / 2, y);

    ctx.imageSmoothingEnabled = true;
    ctx.restore();
}
