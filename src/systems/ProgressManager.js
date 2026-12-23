import { ProgressStorage } from "../services/ProgressStorage.js";
import { isPerfectRun } from "../utils/levelStats.js";

// Owns the story progress (current level + results of completed levels) and
// persists it through ProgressStorage. Counterpart of CheckpointManager, which
// owns the state *inside* a single level.
export class ProgressManager {
    constructor() {
        this.progress = ProgressStorage.load();
    }

    getCurrentLevelId() {
        return this.progress.currentLevelId;
    }

    hasProgress() {
        return Object.keys(this.progress.completedLevels).length > 0;
    }

    getCompletedLevels() {
        return this.progress.completedLevels;
    }

    // State the player carries into the level, or null when this level has no carried state
    // (e.g. it is played outside the story order) and its preconditions apply instead.
    getLoadoutFor(levelId) {
        return levelId === this.progress.currentLevelId ? (this.progress.loadout ?? null) : null;
    }

    // stats: result of buildLevelStats(). nextLevelId is null when there is no next
    // story level (last level or a bonus level) — the current level and loadout then stay unchanged.
    // nextLevelLoadout: { maxLife, weaponKey, jetPack } the player takes into the next level.
    recordLevelCompleted(levelId, stats, nextLevelId, nextLevelLoadout) {
        this.progress.completedLevels[levelId] = {
            completedAt: new Date().toISOString(),
            playTimeMs: stats.playTimeMs,
            deathCount: stats.deathCount,
            coins: { collected: stats.coinsCount, total: stats.currentLevelCoinsCount },
            splinters: { collected: stats.splintersCount, total: stats.currentLevelSplintersCount },
            artifacts: {
                collected: stats.artifactsCount,
                total: stats.currentLevelArtifactsCount,
                ids: stats.collectedArtifactIds,
            },
            enemies: { defeated: stats.enemiesDefeated, total: stats.currentLevelEnemiesCount },
            perfect: isPerfectRun(stats),
        };
        // Remember the state the level started with so it can be replayed later. Only story
        // progress knows it: a level played outside the story order has no start loadout.
        if (levelId === this.progress.currentLevelId) {
            this.progress.completedLevels[levelId].startLoadout = structuredClone(
                this.progress.loadout
            );
        }
        if (nextLevelId !== null) {
            this.progress.currentLevelId = nextLevelId;
            this.progress.loadout = structuredClone(nextLevelLoadout);
        }
        ProgressStorage.save(this.progress);
    }

    // Moves the story back to the start of an already completed level, with the same loadout
    // the player had when first entering it. Does nothing when that start state is unknown
    // (level played outside the story order, or completed in an older save).
    restartCompletedLevel(levelId) {
        const record = this.progress.completedLevels[levelId];
        if (!record || !("startLoadout" in record)) {
            return;
        }
        this.progress.currentLevelId = levelId;
        this.progress.loadout = structuredClone(record.startLoadout);
        ProgressStorage.save(this.progress);
    }

    reset() {
        ProgressStorage.clear();
        this.progress = ProgressStorage.load();
    }
}
