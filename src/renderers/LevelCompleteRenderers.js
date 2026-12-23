import { drawStatsPanel } from "./StatsPanelRenderer.js";
import { MESSAGES } from "../messages.js";
import { isPerfectRun } from "../utils/levelStats.js";

export const DefaultLevelCompleteRenderer = {
    // stats: result of buildLevelStats() — see src/utils/levelStats.js
    // elapsed: ms since the level was completed (drives the animations)
    draw: (ctx, canvas, stats, elapsed = 0) => {
        const text = MESSAGES.LEVEL_COMPLETE;
        drawStatsPanel(ctx, canvas, {
            title: text.TITLE,
            titleColor: text.TITLE_COLOR,
            subtitle: text.SUBTITLE,
            subtitle2: text.SUBTITLE2,
            subtitleColor: text.SUBTITLE_COLOR,
            stats,
            perfect: isPerfectRun(stats),
            deathsText: text.DEATHS_TEXT(stats.deathCount),
            deathsColor: text.DEATHS_COLOR,
            footerPrimary: text.CONTINUE_HINT,
            footerPrimaryColor: "#fff",
            footerSecondary: text.RESTART_HINT,
            footerSecondaryColor: MESSAGES.STATS.HINT_COLOR,
            elapsed,
        });
    },
};
