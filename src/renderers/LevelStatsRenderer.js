import { MessageRenderer } from "./MessageRenderer.js";
import { drawPixelIcon, getPixelIconSprite } from "./PixelIcons.js";
import { MESSAGES, formatPlayTime } from "../messages.js";
import { isPerfectRecord } from "../utils/levelStats.js";

const PAD_X = 32;
const PAD_Y = 24;
const TITLE_H = 32;
const LINE_H = 18;
const ROW_GAP = 14;
const SECTION_GAP = 24;
const COLUMN_GAP = 40;
const STAR_GAP = 12; // between a level name and its Perfection star
const LEGEND_H = 24;
const TITLE_FONT = `normal 24px "Silkscreen", monospace`;
const BODY_FONT = `normal 18px "Silkscreen", monospace`;

const fraction = (part, total) => `${part} / ${total}`;

// One entry per table column; `format` turns a saved level record (see ProgressManager)
// into the cell text.
const COLUMNS = [
    {
        header: "Level",
        color: MESSAGES.LEVEL_STATS.NAME_COLOR,
        format: (levelId) => MESSAGES.LEVEL_STATS.LEVEL_NAME(levelId),
    },
    {
        header: "Time",
        color: MESSAGES.STATS.TIME_COLOR,
        format: (_levelId, record) => formatPlayTime(record.playTimeMs),
    },
    {
        header: "Deaths",
        color: MESSAGES.LEVEL_COMPLETE.DEATHS_COLOR,
        format: (_levelId, record) => String(record.deathCount),
    },
    {
        header: "Coins",
        color: MESSAGES.STATS.COINS_COLOR,
        format: (_levelId, record) => fraction(record.coins.collected, record.coins.total),
    },
    {
        header: "Splinters",
        color: MESSAGES.STATS.SPLINTERS_COLOR,
        format: (_levelId, record) => fraction(record.splinters.collected, record.splinters.total),
    },
    {
        header: "Artifacts",
        color: MESSAGES.STATS.ARTIFACTS_COLOR,
        format: (_levelId, record) => fraction(record.artifacts.collected, record.artifacts.total),
    },
    {
        header: "Enemies",
        color: MESSAGES.STATS.ENEMIES_COLOR,
        format: (_levelId, record) => fraction(record.enemies.defeated, record.enemies.total),
    },
];

export const LevelStatsRenderer = {
    // completedLevels: levelId -> record, as stored in the story progress.
    // Static screen: draw it once on top of the frozen game frame.
    draw(ctx, canvas, completedLevels) {
        const w = canvas.width;
        const h = canvas.height;
        const entries = Object.entries(completedLevels);
        const hasRows = entries.length > 0;
        const { TITLE, TITLE_COLOR, HEADER_COLOR, EMPTY_TEXT, CLOSE_HINT } = MESSAGES.LEVEL_STATS;

        ctx.save();

        const rows = entries.map(([levelId, record]) =>
            COLUMNS.map((column) => column.format(levelId, record))
        );
        const perfectRows = entries.map(([, record]) => isPerfectRecord(record));
        const hasPerfect = perfectRows.includes(true);
        const starW = getPixelIconSprite("star").width;

        ctx.font = BODY_FONT;
        // The first column also holds the Perfection star after the level name
        const cellWidth = (row, rowIndex, i) =>
            ctx.measureText(row[i]).width +
            (i === 0 && perfectRows[rowIndex] ? STAR_GAP + starW : 0);
        const columnWidths = COLUMNS.map((column, i) =>
            Math.ceil(
                Math.max(
                    ctx.measureText(column.header).width,
                    ...rows.map((row, rowIndex) => cellWidth(row, rowIndex, i))
                )
            )
        );
        const tableW =
            columnWidths.reduce((sum, cw) => sum + cw, 0) + COLUMN_GAP * (COLUMNS.length - 1);
        const hintW = Math.ceil(ctx.measureText(CLOSE_HINT).width);
        const emptyW = Math.ceil(ctx.measureText(EMPTY_TEXT).width);
        ctx.font = TITLE_FONT;
        const titleW = Math.ceil(ctx.measureText(TITLE).width);

        const contentW = Math.max(hasRows ? tableW : emptyW, titleW, hintW);
        const headerAndRowsH = LINE_H + (ROW_GAP + LINE_H) * rows.length;
        const bodyH = hasRows ? headerAndRowsH : LINE_H;
        const panelW = contentW + PAD_X * 2;
        const panelH =
            PAD_Y +
            TITLE_H +
            SECTION_GAP +
            bodyH +
            SECTION_GAP +
            (hasPerfect ? LEGEND_H + SECTION_GAP : 0) +
            LINE_H +
            PAD_Y;
        const panelX = Math.round((w - panelW) / 2);
        const panelY = Math.round((h - panelH) / 2);

        ctx.fillStyle = "rgba(0, 0, 0, 0.72)";
        ctx.fillRect(0, 0, w, h);
        MessageRenderer.drawBackground(
            ctx,
            panelX,
            panelY,
            panelW,
            panelH,
            { color: "#fff", width: 2, steps: 3 },
            "#3b1158"
        );

        ctx.textBaseline = "top";
        ctx.textAlign = "center";
        ctx.font = TITLE_FONT;
        ctx.fillStyle = "rgba(0,0,0,0.55)";
        ctx.fillText(TITLE, w / 2 + 1, panelY + PAD_Y + 1);
        ctx.fillStyle = TITLE_COLOR;
        ctx.fillText(TITLE, w / 2, panelY + PAD_Y);

        ctx.font = BODY_FONT;
        const bodyY = panelY + PAD_Y + TITLE_H + SECTION_GAP;

        if (hasRows) {
            ctx.textAlign = "left";
            let columnX = Math.round((w - tableW) / 2);
            COLUMNS.forEach((column, i) => {
                ctx.fillStyle = HEADER_COLOR;
                ctx.fillText(column.header, columnX, bodyY);
                ctx.fillStyle = column.color;
                rows.forEach((row, rowIndex) => {
                    const rowY = bodyY + (LINE_H + ROW_GAP) * (rowIndex + 1);
                    ctx.fillText(row[i], columnX, rowY);
                    if (i === 0 && perfectRows[rowIndex]) {
                        const starX = columnX + ctx.measureText(row[i]).width + STAR_GAP;
                        drawPixelIcon(ctx, "star", starX, rowY, starW, LINE_H);
                    }
                });
                columnX += columnWidths[i] + COLUMN_GAP;
            });
        } else {
            ctx.fillStyle = HEADER_COLOR;
            ctx.fillText(EMPTY_TEXT, w / 2, bodyY);
        }

        // Legend explaining the star, only when some level has it
        ctx.textAlign = "center";
        ctx.fillStyle = HEADER_COLOR;
        if (hasPerfect) {
            const legendText = MESSAGES.STATS.PERFECTION.LEGEND;
            const legendW = starW + STAR_GAP + Math.ceil(ctx.measureText(legendText).width);
            const legendX = Math.round((w - legendW) / 2);
            const legendY = bodyY + bodyH + SECTION_GAP;
            drawPixelIcon(ctx, "star", legendX, legendY, starW, LEGEND_H);
            ctx.textAlign = "left";
            ctx.fillText(
                legendText,
                legendX + starW + STAR_GAP,
                legendY + Math.round((LEGEND_H - LINE_H) / 2)
            );
            ctx.textAlign = "center";
        }

        ctx.fillText(CLOSE_HINT, w / 2, panelY + panelH - PAD_Y - LINE_H);

        ctx.restore();
    },
};
