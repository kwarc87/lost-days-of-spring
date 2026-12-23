import { drawStatsPanel } from "./StatsPanelRenderer.js";
import { MESSAGES } from "../messages.js";

export const DefaultGameOverRenderer = {
    // stats: result of buildLevelStats() — see src/utils/levelStats.js
    // elapsed: ms since the game-over screen appeared; remaining: seconds until auto-restart
    draw(ctx, canvas, stats, remaining, elapsed = 0) {
        const text = MESSAGES.GAME_OVER;
        drawStatsPanel(ctx, canvas, {
            title: text.TITLE,
            titleColor: text.TITLE_COLOR,
            subtitle: text.SUBTITLE,
            subtitle2: text.SUBTITLE2,
            subtitleColor: text.SUBTITLE_COLOR,
            stats,
            deathsText: text.DEATHS_TEXT(stats.deathCount),
            deathsColor: text.DEATHS_COLOR,
            footerPrimary: text.RESTART_HINT,
            footerPrimaryColor: "#fff",
            footerSecondary: MESSAGES.STATS.COUNTDOWN_TEXT(remaining),
            footerSecondaryColor: MESSAGES.STATS.HINT_COLOR,
            elapsed,
        });
    },
};
