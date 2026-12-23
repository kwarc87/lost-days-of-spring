// Pure time/stat calculations shared by the level-complete, game-over, and pause-menu HUD.
export function computePlayTimeMs(now, levelStartAt, totalPausedTime, accumulatedPlayTime) {
    return now - levelStartAt - totalPausedTime + accumulatedPlayTime;
}

// context: { player, enemies, artifacts, currentLevelCoinsCount, currentLevelSplintersCount,
// currentLevelArtifactsCount, currentLevelEnemiesCount, levelStartAt, totalPausedTime,
// accumulatedPlayTime, deathCount }
// "Perfection": every coin, splinter and artifact collected and every enemy defeated.
// A level with nothing to collect or defeat is never perfect.
function allCompleted(pairs) {
    return pairs.some(([, total]) => total > 0) && pairs.every(([done, total]) => done >= total);
}

// stats: result of buildLevelStats()
export function isPerfectRun(stats) {
    return allCompleted([
        [stats.coinsCount, stats.currentLevelCoinsCount],
        [stats.splintersCount, stats.currentLevelSplintersCount],
        [stats.artifactsCount, stats.currentLevelArtifactsCount],
        [stats.enemiesDefeated, stats.currentLevelEnemiesCount],
    ]);
}

// record: saved level result (see ProgressManager). Saves from before Perfection existed have no
// `perfect` flag, so it is derived from the stored counts.
export function isPerfectRecord(record) {
    return (
        record.perfect ??
        allCompleted([
            [record.coins.collected, record.coins.total],
            [record.splinters.collected, record.splinters.total],
            [record.artifacts.collected, record.artifacts.total],
            [record.enemies.defeated, record.enemies.total],
        ])
    );
}

export function buildLevelStats(completedAt, context) {
    const {
        player,
        enemies,
        artifacts,
        currentLevelCoinsCount,
        currentLevelSplintersCount,
        currentLevelArtifactsCount,
        currentLevelEnemiesCount,
        levelStartAt,
        totalPausedTime,
        accumulatedPlayTime,
        deathCount,
    } = context;

    return {
        coinsCount: player.coinsCount,
        currentLevelCoinsCount,
        splintersCount: player.splintersCount,
        currentLevelSplintersCount,
        enemiesDefeated: enemies.filter((e) => e.dead || e.dying).length,
        currentLevelEnemiesCount,
        playTimeMs: computePlayTimeMs(
            completedAt,
            levelStartAt,
            totalPausedTime,
            accumulatedPlayTime
        ),
        deathCount,
        artifactsCount: player.artifactsCount,
        currentLevelArtifactsCount,
        collectedArtifactIds: artifacts.filter((a) => a.collected).map((a) => a.id),
    };
}
