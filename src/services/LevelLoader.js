import { GameFactory } from "../factories/GameFactory.js";
import { MapDiscovery } from "./MapDiscovery.js";
import { SpatialGrid } from "../utils/SpatialGrid.js";

// Builds a fresh level's runtime data (platforms, entities, layers, counts) and
// wires it into the level-scoped controllers. Pure w.r.t. the caller: it only
// mutates the controllers it's given and returns the plain data the core class
// needs to store on itself.
export const LevelLoader = {
    load(levelData, controllers) {
        const {
            elevatorController,
            enemyController,
            collectibleController,
            combatController,
            messageController,
            exitController,
            teleportController,
            hiddenWallController,
            hackPanelController,
            temporaryPlatformController,
            waterController,
            checkpointManager,
        } = controllers;

        const worldSize = levelData.worldSize;
        const mapDiscovery = new MapDiscovery(worldSize, GameFactory.GRID * 3);
        const platforms = levelData.platforms ?? [];
        elevatorController.setElevators(levelData.elevators);
        enemyController.setEnemies(levelData.enemies);
        collectibleController.setCollectibles(levelData.collectibles);
        combatController.setSpikes(levelData.spikes);
        exitController.setExits(levelData.exits);
        hiddenWallController.setHiddenWalls(levelData.hiddenWalls);
        hackPanelController.setHackPanels(levelData.hackPanels);
        const foregroundItems = levelData.foregroundItems ?? [];
        const preForegroundItems = levelData.preForegroundItems ?? [];
        const backgroundItems = levelData.backgroundItems ?? [];
        const preBackgroundItems = levelData.preBackgroundItems ?? [];
        const parallaxItems = levelData.parallax ?? [];
        combatController.setCannons(levelData.cannons);
        teleportController.setTeleports(levelData.teleports);

        const currentLevelCoinsCount = collectibleController.getCoins().length;
        const currentLevelSplintersCount = collectibleController.getSplinters().length;
        const currentLevelArtifactsCount = collectibleController.getArtifacts().length;
        const currentLevelEnemiesCount = enemyController.getEnemies().length;

        // Load checkpoints and extract embedded visual layers; all level messages are set below
        checkpointManager.setCheckpoints(levelData.checkpoints ?? []);
        const checkpointItems = checkpointManager.extractItems();
        preBackgroundItems.push(...checkpointItems.back);
        foregroundItems.push(...checkpointItems.front);
        messageController.setMessages([
            ...(levelData.messages ?? []),
            ...hackPanelController.extractMessages(),
            ...checkpointItems.messages,
        ]);
        platforms.push(...checkpointItems.platforms);
        const teleportItems = teleportController.extractItems();
        platforms.push(...teleportItems.platforms);
        for (const pool of levelData.pools ?? []) {
            foregroundItems.push(...pool.foreground);
            platforms.push(...pool.platforms);
        }
        waterController.setPools(levelData.pools);
        // Elevators first: same priority order as movePlayerY collision resolution.
        const solids = [...elevatorController.getElevators(), ...platforms];
        temporaryPlatformController.setTemporaryPlatforms(levelData.temporaryPlatforms, solids);

        // Restore checkpoint state (collected items, killed enemies, etc.)
        checkpointManager.restoreProgress({
            collectibleController,
            enemyController,
            elevatorController,
            messageController,
            mapDiscovery,
        });

        // Decoration layers and platforms never change after loading, so they are indexed once
        // for culling (elevators and temporary platforms live in their own controllers).
        const platformGrid = new SpatialGrid(platforms);
        const foregroundGrid = new SpatialGrid(foregroundItems);
        const preForegroundGrid = new SpatialGrid(preForegroundItems);
        const backgroundGrid = new SpatialGrid(backgroundItems);
        const preBackgroundGrid = new SpatialGrid(preBackgroundItems);

        return {
            worldSize,
            mapDiscovery,
            platforms,
            solids,
            platformGrid,
            foregroundItems,
            preForegroundItems,
            backgroundItems,
            preBackgroundItems,
            foregroundGrid,
            preForegroundGrid,
            backgroundGrid,
            preBackgroundGrid,
            parallaxItems,
            background: levelData.background,
            currentLevelCoinsCount,
            currentLevelSplintersCount,
            currentLevelArtifactsCount,
            currentLevelEnemiesCount,
        };
    },
};
