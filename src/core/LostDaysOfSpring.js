import { LEVELS, getNextStoryLevelId } from "../levels/levelsConfig.js";
import { GameFactory } from "../factories/GameFactory.js";
import { CameraController } from "../systems/CameraController.js";
import { MapViewController } from "../systems/MapViewController.js";
import { PLAYER_DYING_DURATION_MS } from "../renderers/PlayerRenderers.js";
import { DefaultPauseRenderer } from "../renderers/PauseRenderers.js";
import { PAUSE_MENU_ACTION, PAUSE_MENU_ITEMS } from "../config/pauseMenu.js";
import { MESSAGES } from "../messages.js";
import { DebugHudRenderer } from "../renderers/DebugRenderers.js";
import { SceneRenderer } from "../renderers/SceneRenderer.js";
import { DefaultLevelCompleteRenderer } from "../renderers/LevelCompleteRenderers.js";
import { DefaultGameOverRenderer } from "../renderers/GameOverRenderer.js";
import { CheckpointStorage } from "../services/CheckpointStorage.js";
import { CheckpointManager } from "../systems/CheckpointManager.js";
import { ProgressManager } from "../systems/ProgressManager.js";
import { LevelStatsController } from "../systems/LevelStatsController.js";
import { LevelStatsRenderer } from "../renderers/LevelStatsRenderer.js";
import { PauseController } from "../systems/PauseController.js";
import { ExitController } from "../systems/ExitController.js";
import { TitleScreenController } from "../systems/TitleScreenController.js";
import { ArtifactGalleryController } from "../systems/ArtifactGalleryController.js";
import { TeleportController } from "../systems/TeleportController.js";
import { HiddenWallController } from "../systems/HiddenWallController.js";
import { HackPanelController } from "../systems/HackPanelController.js";
import { WaterController } from "../systems/WaterController.js";
import { TemporaryPlatformController } from "../systems/TemporaryPlatformController.js";
import { CombatController } from "../systems/CombatController.js";
import { ElevatorController } from "../systems/ElevatorController.js";
import { EnemyController } from "../systems/EnemyController.js";
import { CollectibleController } from "../systems/CollectibleController.js";
import { MessageController } from "../systems/MessageController.js";
import { PlayerPhysicsController } from "../systems/PlayerPhysicsController.js";
import { PlayerPostureController } from "../systems/PlayerPostureController.js";
import { PlayerHealthController } from "../systems/PlayerHealthController.js";
import { LevelLoader } from "../services/LevelLoader.js";
import { InputController } from "../systems/InputController.js";
import { InputRouter } from "../systems/InputRouter.js";
import { KEYS_MAP } from "../config/keysMap.js";
import { PHYSICS } from "../config/physics.js";
import { DisplayController } from "../systems/DisplayController.js";
import { DebugMouseTracker } from "../systems/DebugMouseTracker.js";
import { TitleScreenRenderer } from "../renderers/TitleScreenRenderer.js";
import { TransitionRenderer } from "../renderers/TransitionRenderer.js";
import { ArtifactGalleryRenderer } from "../renderers/ArtifactGalleryRenderer.js";
import { buildLevelStats, computePlayTimeMs } from "../utils/levelStats.js";

const LEVEL_COMPLETION_REQUIREMENTS = {
    artifacts: 0.7,
    coins: 0.7,
    splinters: 0.5,
};

function hasCollectedRequiredAmount(collectedCount, totalCount, requiredRatio) {
    return collectedCount >= Math.ceil(totalCount * requiredRatio);
}

export class LostDaysOfSpring {
    constructor(
        canvasId,
        showDebug = true,
        initialHp = GameFactory.DEFAULT_MAX_LIFE,
        revealMap = false
    ) {
        this.canvas = document.getElementById(canvasId);
        this.ctx = this.canvas.getContext("2d");
        this.showDebug = showDebug;
        this.initialHp = initialHp;
        this.revealMap = revealMap;

        // ====== INPUT ======
        this.keysMap = KEYS_MAP;
        this.inputController = new InputController(this.keysMap);

        // ====== GAME STATE ======
        this.currentLevelId = null;
        this.pendingLevelId = null; // level to load at the start of the next update tick
        this.checkpointManager = new CheckpointManager();
        this.progressManager = new ProgressManager();
        this.pauseController = new PauseController();
        this.deathCount = 0;
        this.mapView = false;
        this.levelComplete = false;
        this.gameOver = false;
        this.titleScreenController = new TitleScreenController();
        this.gameFadeIn = { active: false, startTime: 0, duration: 750 };
        this.levelCompleteAt = 0; // timestamp (ms) when level was completed
        this.gameOverAt = 0; // timestamp (ms) when game over occurred
        this.levelStartAt = 0; // timestamp (ms) when the level was loaded
        this.accumulatedPlayTime = 0; // play time (ms) carried over from previous sessions via checkpoint
        this.gameOverDelay = 15000; // ms until auto-restart after game over
        this.levelCompleteInputDelay = 700; // ms before the level-complete screen accepts keys
        this.worldGroundId = "world-ground";
        this.verticalHitRecoilMultiplier = 1.5;
        this.mapDiscovery = null;

        // ====== PLAYER (Base static attributes set by factory) ======
        this.player = GameFactory.player({
            weapon: GameFactory.weapon(),
            life: this.initialHp,
            maxLife: this.initialHp,
        });

        // ====== PHYSICS ======
        this.physics = PHYSICS;
        this.playerPhysicsController = new PlayerPhysicsController(this.physics);

        // ====== PROJECTILES (bullets, cannons, spikes) ======
        this.combatController = new CombatController();

        // ====== ELEVATORS ======
        this.elevatorController = new ElevatorController();

        // ====== ENEMIES ======
        this.enemyController = new EnemyController(this.playerPhysicsController);

        // ====== COLLECTIBLES ======
        this.collectibleController = new CollectibleController();

        // ====== MESSAGES ======
        this.messageController = new MessageController();

        // ====== TELEPORTS ======
        this.teleportController = new TeleportController(this.playerPhysicsController);

        // ====== EXITS ======
        this.exitController = new ExitController();

        // ====== HIDDEN WALLS ======
        this.hiddenWallController = new HiddenWallController();

        // ====== TEMPORARY PLATFORMS ======
        this.temporaryPlatformController = new TemporaryPlatformController();

        // ====== HACK PANELS ======
        this.hackPanelController = new HackPanelController(this.temporaryPlatformController);

        // ====== WATER ======
        this.waterController = new WaterController();

        // ====== CAMERA ======
        this.cameraController = new CameraController(this.canvas.width, this.canvas.height);
        this.displayController = new DisplayController(this.canvas, this.cameraController);
        this.mapViewController = new MapViewController(this.canvas.width, this.canvas.height);

        // ====== POSTURES ======
        this.playerPostures = {
            STANDING: "standing",
            CROUCH: "crouch",
        };
        this.playerPostureController = new PlayerPostureController(
            this.playerPostures,
            this.playerPhysicsController
        );

        // ====== PLAYER HEALTH ======
        this.playerHealthController = new PlayerHealthController(
            this.verticalHitRecoilMultiplier,
            this.playerPhysicsController,
            this.combatController
        );

        // ====== DEBUG ======
        this.debug = {
            updateInterval: 50, // ms
            lastUpdate: 0,
        };

        // ====== GAME LOOP CONFIG ======
        this.gameLoop = {
            fixedDt: 1 / 60,
            maxFrameTime: 0.25,
        };

        this.galleryController = new ArtifactGalleryController(new ArtifactGalleryRenderer());
        this.levelStatsController = new LevelStatsController();
        this.inputRouter = new InputRouter(
            this.keysMap,
            this.titleScreenController,
            this.galleryController,
            this.levelStatsController,
            this.pauseController
        );

        this.lastTime = performance.now();
        this.accumulator = 0;
        this.simulatedTime = 0; // independent simulation clock, advanced by fixedDt per step
        this.loop = this.loop.bind(this);
        this.isRunning = false;

        this.mouse = new DebugMouseTracker(this.canvas, () => this.cameraController.camera);
        if (this.showDebug) {
            this.mouse.attach(() => this.updateDebugIfStopped());
        }
        this.inputHandlers = {
            title: (e) => this.handleTitleScreenKeyDown(e),
            gallery: (e) => this.handleGalleryKeyDown(e),
            levelStats: (e) => this.handleLevelStatsKeyDown(e),
            pause: (e) => this.handlePauseMenuKey(e.code),
            gameplay: (e) => this.handleGameplayKeyDown(e),
        };
        this.initControls();

        this.displayController.resizeCanvasToFit();
        this.displayController.attach(() => this.redrawPauseScreenIfPaused());
    }

    redrawPauseScreenIfPaused() {
        if (this.pauseController.isPaused) {
            this.redrawPauseScreen();
        }
    }

    // The menu and the confirmation panels differ in size, so the game frame is drawn again
    // under the overlay instead of painting just a new panel over the old one.
    redrawPauseScreen() {
        this.draw(this.simulatedTime);
        DefaultPauseRenderer.drawPauseScreen(this.ctx, this.canvas, {
            selectedIndex: this.pauseController.menuIndex,
            isFullscreen: this.displayController.isFullscreen,
            confirmAction: this.pauseController.confirmAction,
            confirmIndex: this.pauseController.confirmIndex,
            levelName: MESSAGES.LEVEL_STATS.LEVEL_NAME(this.currentLevelId),
            playTimeMs: this.getCurrentPlayTimeMs(),
            deathCount: this.deathCount,
        });
    }

    get hasEnoughCoins() {
        return hasCollectedRequiredAmount(
            this.player.coinsCount,
            this.currentLevelCoinsCount,
            LEVEL_COMPLETION_REQUIREMENTS.coins
        );
    }

    get hasEnoughSplinters() {
        return hasCollectedRequiredAmount(
            this.player.splintersCount,
            this.currentLevelSplintersCount,
            LEVEL_COMPLETION_REQUIREMENTS.splinters
        );
    }

    get hasEnoughArtifacts() {
        return hasCollectedRequiredAmount(
            this.player.artifactsCount,
            this.currentLevelArtifactsCount,
            LEVEL_COMPLETION_REQUIREMENTS.artifacts
        );
    }

    loadLevel(levelId, now = performance.now()) {
        if (!LEVELS[levelId]) {
            // eslint-disable-next-line no-console
            console.error(`[LostDaysOfSpring] Level ${levelId} not found.`);
            return;
        }

        // Clear checkpoint state after completing the level
        if (this.levelComplete) {
            this.checkpointManager.clear();
        }

        // On first load or page reload, restore checkpoint from localStorage
        if (this.checkpointManager.loadSaved(levelId)) {
            this.galleryController.resetLastIndex();
        }

        // Reset death counter only when completing a level (starting fresh).
        // Otherwise restore from checkpoint so it survives page refreshes,
        // matching the same behaviour as accumulatedPlayTime.
        if (this.levelComplete) {
            this.deathCount = 0;
        } else {
            this.deathCount = this.checkpointManager.getRespawn()?.deathCount ?? this.deathCount;
        }

        this.currentLevelId = levelId;

        // Generate a fresh instance of the level data
        const levelData = LEVELS[levelId]();
        const loaded = LevelLoader.load(levelData, {
            elevatorController: this.elevatorController,
            enemyController: this.enemyController,
            collectibleController: this.collectibleController,
            combatController: this.combatController,
            messageController: this.messageController,
            exitController: this.exitController,
            teleportController: this.teleportController,
            hiddenWallController: this.hiddenWallController,
            hackPanelController: this.hackPanelController,
            temporaryPlatformController: this.temporaryPlatformController,
            waterController: this.waterController,
            checkpointManager: this.checkpointManager,
        });
        this.worldSize = loaded.worldSize;
        this.mapDiscovery = loaded.mapDiscovery;
        this.platforms = loaded.platforms;
        this.platformGrid = loaded.platformGrid;
        this.solids = loaded.solids;
        this.foregroundGrid = loaded.foregroundGrid;
        this.preForegroundGrid = loaded.preForegroundGrid;
        this.backgroundGrid = loaded.backgroundGrid;
        this.preBackgroundGrid = loaded.preBackgroundGrid;
        this.parallaxItems = loaded.parallaxItems;
        this.background = loaded.background;
        this.currentLevelCoinsCount = loaded.currentLevelCoinsCount;
        this.currentLevelSplintersCount = loaded.currentLevelSplintersCount;
        this.currentLevelArtifactsCount = loaded.currentLevelArtifactsCount;
        this.currentLevelEnemiesCount = loaded.currentLevelEnemiesCount;

        this.resetPlayerProperties(levelData);

        // Clear held keys to prevent ghost input on level start
        this.inputController.clear();

        // Reset bullets
        this.combatController.resetBullets();

        // Reset cannon bullets
        this.combatController.resetCannonBullets();

        // Reset Camera
        this.resetCameraToPlayerStart();
        this.mapDiscovery?.markFromPlayer(this.player);

        // Reset level-complete and game-over state
        const wasLevelComplete = this.levelComplete;
        const wasGameOver = this.gameOver;
        const gameOverAt = this.gameOverAt;
        this.levelComplete = false;
        this.levelCompleteAt = 0;
        this.gameOver = false;
        this.gameOverAt = 0;
        // Preserve the timer across deaths — only reset after level complete
        if (wasLevelComplete) {
            this.levelStartAt = now;
            this.pauseController.totalPausedTime = 0;
            this.accumulatedPlayTime = this.checkpointManager.getRespawn()?.playTimeMs ?? 0;
        } else if (wasGameOver) {
            this.pauseController.totalPausedTime += now - gameOverAt;
        }
        this.pauseController.resetMenu();
        this.mapView = false;
    }

    // `now` drives the simulation clock (cannon timers, simulatedTime resync); `wallNow` is the
    // RAF/performance.now() timestamp used for lastTime and gameFadeIn, since those are only ever
    // compared against wall-clock time in loop()/drawGameFadeIn(). Callers that already run on the
    // wall clock (title screen fade, pause menu) can pass the same value for both.
    startLevel(now, wallNow = performance.now()) {
        this.lastTime = wallNow;
        this.simulatedTime = now; // sync simulation clock with wall clock at level start
        this.gameFadeIn.active = true;
        this.gameFadeIn.startTime = wallNow;
        this.combatController.resetCannonTimers(now);
    }

    resetPlayerProperties(levelData) {
        Object.assign(
            this.player,
            GameFactory.playerRespawn({
                player: this.player,
                checkpoint: this.checkpointManager.getRespawn(),
                loadout:
                    this.progressManager.getLoadoutFor(this.currentLevelId) ??
                    levelData.preconditions,
                levelData,
                posture: this.playerPostures.STANDING,
                baseMaxLife: this.initialHp,
            })
        );
    }

    initControls() {
        this.inputController.attach({
            onBlur: () => this.inputController.clear(),
            onKeyDown: (e) => this.handleKeyDown(e),
            onKeyUp: (e) => this.inputController.markKeyUp(e.code),
        });
    }

    handleKeyDown(e) {
        this.inputRouter.handleGlobalToggles(
            e,
            () => this.toggleDebug(),
            () => this.displayController.toggleFullscreen()
        );

        const mode = this.inputRouter.currentMode();
        if (mode === "pause" && e.repeat) {
            return;
        }
        this.inputHandlers[mode]?.(e);
    }

    toggleDebug() {
        this.showDebug = !this.showDebug;
        if (this.showDebug) {
            this.mouse.attach(() => this.updateDebugIfStopped());
        } else {
            this.mouse.detach();
        }
        this.updateDebug();
    }

    handleTitleScreenKeyDown(e) {
        if (
            e.code === this.keysMap.enter &&
            !e.repeat &&
            !this.titleScreenController.fadeOut.active &&
            !this.titleScreenController.fadeOut.pending
        ) {
            if (!document.fullscreenElement) {
                this.canvas
                    .requestFullscreen()
                    .then(() => {
                        navigator.keyboard?.lock?.(["Escape"]).catch(() => {});
                    })
                    .catch(() => {});
            }
            this.titleScreenController.requestFadeOut();
            this.inputController.clear();
        }
    }

    handleGalleryKeyDown(e) {
        if (e.repeat) {
            return;
        }

        if (e.code === this.keysMap.escape || e.code === this.keysMap.gallery) {
            this.closeArtifactGallery();
        } else if (e.code === this.keysMap.left) {
            this.galleryController.navigateLeft();
            this.animateGallery();
        } else if (e.code === this.keysMap.right) {
            this.galleryController.navigateRight();
            this.animateGallery();
        }
    }

    handleLevelStatsKeyDown(e) {
        if (!e.repeat && (e.code === this.keysMap.escape || e.code === this.keysMap.pause)) {
            this.closeLevelStats();
        }
    }

    // Handled on keydown (not polled) so the Enter press that completed the level cannot
    // dismiss the screen; the short delay also protects against double presses.
    handleLevelCompleteKeyDown(e) {
        const ready = this.simulatedTime - this.levelCompleteAt >= this.levelCompleteInputDelay;
        if (e.repeat || !ready || this.pendingLevelId !== null) {
            return;
        }

        if (e.code === this.keysMap.enter || e.code === this.keysMap.escape) {
            this.leaveCompletedLevel();
        } else if (e.code === this.keysMap.restartLevel) {
            this.restartCompletedLevel();
        }
    }

    handleGameplayKeyDown(e) {
        if (this.levelComplete) {
            this.handleLevelCompleteKeyDown(e);
            return;
        }

        if (
            (e.code === this.keysMap.escape || e.code === this.keysMap.pause) &&
            !e.repeat &&
            !this.levelComplete &&
            !this.gameOver &&
            !this.player.dying &&
            !this.mapView
        ) {
            this.openPauseMenu();
            return;
        }

        if (e.code === this.keysMap.gallery && !e.repeat) {
            if (!this.levelComplete && !this.gameOver && !this.mapView && !this.player.dying) {
                this.openArtifactGallery();
                return;
            }
        }

        if (e.code === this.keysMap.skipMessage && !e.repeat && !this.gameOver && !this.mapView) {
            this.messageController.skip();
            return;
        }

        // Toggle map overview
        if (e.code === this.keysMap.map && !e.repeat) {
            this.toggleMapView();
        }

        // Exit map view with ESC
        if (e.code === this.keysMap.escape && !e.repeat && this.mapView) {
            this.toggleMapView();
        }

        if (this.mapView) {
            this.handleMapViewKeyDown(e);
        }

        if ((e.code === this.keysMap.jump || e.code === this.keysMap.jumpAlt) && !e.repeat) {
            this.inputController.markJumpJustPressed();
        }

        this.inputController.markKeyDown(e.code);
    }

    handleMapViewKeyDown(e) {
        if (e.repeat) {
            return;
        }
        const zoomedIn =
            (e.code === this.keysMap.mapZoomIn || e.code === this.keysMap.mapZoomInAlt) &&
            this.mapViewController.zoomIn(this.getPlayerCenter());
        const zoomedOut =
            (e.code === this.keysMap.mapZoomOut || e.code === this.keysMap.mapZoomOutAlt) &&
            this.mapViewController.zoomOut();
        if (zoomedIn || zoomedOut) {
            this.draw(this.simulatedTime);
        }
    }

    getPlayerCenter() {
        return { x: this.player.x + this.player.w / 2, y: this.player.y + this.player.h / 2 };
    }

    // The game loop is stopped in the map view, so this small RAF loop only turns held arrow keys
    // into panning (key repeat has an initial delay) and redraws the frame when the view moved.
    animateMapView(timestamp) {
        if (!this.mapView) {
            return;
        }
        const elapsed = Math.min(timestamp - this.mapViewLastTime, 100);
        this.mapViewLastTime = timestamp;

        const input = this.inputController;
        const dirX = Number(input.isDown("right")) - Number(input.isDown("left"));
        const dirY = Number(input.isDown("menuDown")) - Number(input.isDown("menuUp"));
        if ((dirX !== 0 || dirY !== 0) && this.mapViewController.pan(dirX, dirY, elapsed)) {
            this.draw(this.simulatedTime);
        }
        this.mapViewFrameId = requestAnimationFrame((time) => this.animateMapView(time));
    }

    isPlayerCrouching() {
        return this.playerPostureController.isCrouching(this.player);
    }

    resetGame() {
        this.loadLevelNextTick(this.currentLevelId);
    }

    // After a completed level the story continues from the level stored in progress
    // (the last story level and bonus levels have no next level, so they just reload it).
    leaveCompletedLevel() {
        this.loadLevelNextTick(this.progressManager.getCurrentLevelId());
    }

    // Replays the completed level from scratch with the loadout it was first entered with.
    restartCompletedLevel() {
        this.progressManager.restartCompletedLevel(this.currentLevelId);
        this.loadLevelNextTick(this.currentLevelId);
    }

    // Defer level load to the start of the next update tick to avoid
    // mutating game state mid-loop (enemies, collectibles, bullets, etc.).
    loadLevelNextTick(levelId) {
        this.pendingLevelId = levelId;
    }

    update(now) {
        // Process deferred level load at the top of the tick before any logic runs
        if (this.pendingLevelId !== null) {
            const levelId = this.pendingLevelId;
            this.pendingLevelId = null;
            this.loadLevel(levelId, now);
            // `now` here is simulatedTime, not the wall clock loop() uses for lastTime/gameFadeIn.
            this.startLevel(now, performance.now());
            return;
        }

        // Dismiss game-over screen (the level-complete screen is handled in handleLevelCompleteKeyDown)
        if (this.gameOver && this.inputController.isDown("escape")) {
            this.resetGame();
            return;
        }

        // Freeze game logic while level-complete or game-over screen is shown
        if (this.levelComplete || this.gameOver) {
            return;
        }

        // Player dying — play death animation, then trigger game over
        if (this.player.dying) {
            if (now - this.player.dyingStartedAt >= PLAYER_DYING_DURATION_MS) {
                this.playerHealthController.finishDying(this.player);
                this.gameOver = true;
                this.gameOverAt = now;
                if (this.checkpointManager.getRespawn() !== null) {
                    this.snapshotCheckpointState(now);
                }
            }
            this.updateCamera(now);
            return;
        }

        this.handleInput(now);
        this.applyPhysics();
        this.applyCarryDecay(now);

        this.recordPreviousPosition();

        this.updateElevators(now);

        this.movePlayerX(now);
        this.movePlayerY(now);
        this.waterController.update(this.player);

        this.updateEnemies(now);
        this.updateSpikesDamage(now);

        this.updateBullets(now);
        this.updateCannons(now);
        this.updateCannonBullets(now);
        this.updateCollectibles(now);
        this.updateCheckpoints(now);
        this.updateTeleports(now);
        this.updateHiddenWalls();
        this.updateHackPanels(now);
        this.updateExit();
        this.updateMessages(now);
        this.updateArtifactMessage(now);
        this.mapDiscovery?.markFromPlayer(this.player);

        this.updateCamera(now);
        this.updateDamageCooldown(now);
    }

    // Handle keyboard input: movement, crouch, shooting, jump
    handleInput(now) {
        const jumpPressed = this.inputController.consumeJumpBuffer();
        this.player.hacking = this.isPlayerHacking();
        // Hacking locks the player: drop the buffered jump so it doesn't fire afterwards.
        if (this.player.hacking) {
            return;
        }
        if (jumpPressed) {
            this.playerPhysicsController.registerJumpPress(this.player, now);
        }
        if (this.player.frozenForTeleport) {
            return;
        }
        this.handleHorizontalMovementInput(now);
        this.handleCrouchInput();
        this.handleShootingInput(now);
        this.handleJumpInput(now);
        this.handleEnterInput(now);
    }

    handleHorizontalMovementInput(now) {
        this.playerPhysicsController.handleHorizontalMovementInput(now, this.player, {
            inputController: this.inputController,
            isCrouching: () => this.isPlayerCrouching(),
            solids: this.solids,
        });
    }

    handleCrouchInput() {
        this.playerPostureController.handleCrouchInput(
            this.player,
            this.solids,
            this.enemyController.getEnemies(),
            this.inputController
        );
    }

    applyPosture(posture, anchor = "center") {
        this.playerPostureController.applyPosture(this.player, posture, anchor);
    }

    handleShootingInput(now) {
        this.combatController.handlePlayerShootingInput(
            now,
            this.player,
            this.inputController,
            this.isPlayerCrouching()
        );
    }

    handleJumpInput(now) {
        this.playerPhysicsController.handleJumpInput(now, this.player, {
            isCrouching: () => this.isPlayerCrouching(),
            elevatorController: this.elevatorController,
            solids: this.solids,
        });
    }

    handleEnterInput(now) {
        if (this.inputController.isDown("enter")) {
            if (
                this.exitController.playerAtExit &&
                this.hasEnoughCoins &&
                this.hasEnoughSplinters &&
                this.hasEnoughArtifacts
            ) {
                this.levelComplete = true;
                this.levelCompleteAt = now;
                this.playerPhysicsController.stopMovement(this.player);
                this.combatController.stopShooting(this.player);
                this.playerPhysicsController.cancelJumpCut(this.player);
                this.recordLevelCompletion(now);
                this.checkpointManager.clear();
                this.galleryController.resetLastIndex();
            }
        }
    }

    // Must run before the checkpoint is cleared: the result is the only thing kept from the level.
    recordLevelCompletion(now) {
        this.progressManager.recordLevelCompleted(
            this.currentLevelId,
            this.buildLevelStats(now),
            getNextStoryLevelId(this.currentLevelId),
            {
                maxLife: this.player.maxLife,
                weaponKey: this.player.weapon.key,
                jetPack: this.player.jetPack,
            }
        );
    }

    // Apply gravity and enforce terminal velocity
    applyPhysics() {
        const jumpHeld =
            this.inputController.isDown("jump") || this.inputController.isDown("jumpAlt");
        this.playerPhysicsController.applyPhysics(this.player, jumpHeld);
    }

    // Decay the carry velocity inherited from a moving elevator
    applyCarryDecay(now) {
        this.playerPhysicsController.applyCarryDecay(now, this.player);
    }

    recordPreviousPosition() {
        this.playerPhysicsController.recordPreviousPosition(this.player);
    }

    // Move player along the X axis and resolve platform collisions
    movePlayerX(now) {
        this.playerPhysicsController.movePlayerX(now, this.player, {
            solids: this.solids,
            worldSize: this.worldSize,
            enemies: this.enemyController.getEnemies(),
            onPlayerHit: (hitNow, e) => this.applyDamageToPlayer(hitNow, e),
        });
    }

    // Move player along the Y axis, resolve platform collisions, and check fall-off
    movePlayerY(now) {
        this.playerPhysicsController.movePlayerY(now, this.player, {
            solids: this.solids,
            worldSize: this.worldSize,
            worldGroundId: this.worldGroundId,
            isCrouching: () => this.isPlayerCrouching(),
            canStandUp: () =>
                this.playerPostureController.canStandUp(
                    this.player,
                    this.solids,
                    this.enemyController.getEnemies()
                ),
            onStandUp: () => this.applyPosture(this.playerPostures.STANDING),
            elevatorController: this.elevatorController,
        });
    }

    // Also used by updateElevators() when the player lands on a moving elevator.
    handlePlatformLanding(platform, now) {
        this.playerPhysicsController.handlePlatformLanding(
            platform,
            now,
            this.player,
            this.elevatorController
        );
    }

    // Also used by updateElevators() when the player lands on a moving elevator.
    handlePlatformLandingResponse(platform) {
        this.playerPhysicsController.handlePlatformLandingResponse(platform, this.player);
    }

    updateElevators(now) {
        this.elevatorController.update(now, {
            player: this.player,
            platforms: this.platforms,
            enemies: this.enemyController.getEnemies(),
            isVisibleInCamera: (obj, margin) => this.cameraController.isVisible(obj, margin),
            onPlatformLanding: (elevator, landingNow) => {
                this.handlePlatformLanding(elevator, landingNow);
                this.handlePlatformLandingResponse(elevator);
            },
            onPlayerHit: (hitNow, enemy) => this.applyDamageToPlayer(hitNow, enemy),
        });
    }

    // Move enemies and check player-enemy collisions
    updateEnemies(now) {
        this.enemyController.update(now, {
            player: this.player,
            solids: this.solids,
            verticalHitRecoilMultiplier: this.verticalHitRecoilMultiplier,
            onPlayerHit: (hitNow, enemy, hitFromAbove, hitFromBelow) =>
                this.applyDamageToPlayer(hitNow, enemy, hitFromAbove, hitFromBelow),
        });
    }

    applyDamageToPlayer(now, source, hitFromAbove = false, hitFromBelow = false) {
        this.playerHealthController.applyDamage(
            now,
            this.player,
            source,
            hitFromAbove,
            hitFromBelow,
            () => {
                this.deathCount++;
            }
        );
    }

    // Gathers the game state CheckpointManager needs but has no direct access to.
    buildCheckpointContext() {
        return {
            currentLevelId: this.currentLevelId,
            player: this.player,
            coins: this.collectibleController.getCoins(),
            splinters: this.collectibleController.getSplinters(),
            artifacts: this.collectibleController.getArtifacts(),
            hearts: this.collectibleController.getHearts(),
            heartContainers: this.collectibleController.getHeartContainers(),
            weaponUpgrades: this.collectibleController.getWeaponUpgrades(),
            jetPacks: this.collectibleController.getJetPacks(),
            enemies: this.enemyController.getEnemies(),
            elevators: this.elevatorController.getElevators(),
            messages: this.messageController.getMessages(),
            mapDiscovery: this.mapDiscovery,
            levelStartAt: this.levelStartAt,
            totalPausedTime: this.pauseController.totalPausedTime,
            accumulatedPlayTime: this.accumulatedPlayTime,
            deathCount: this.deathCount,
        };
    }

    snapshotCheckpointState(now) {
        this.checkpointManager.snapshot(now, this.buildCheckpointContext());
    }

    updateSpikesDamage(now) {
        this.combatController.updateSpikesDamage(now, this.player, (now, spike, hitFromAbove) => {
            this.applyDamageToPlayer(now, spike, hitFromAbove);
        });
    }

    // Move bullets, remove out-of-bounds ones, and check bullet-enemy collisions
    updateBullets(now) {
        this.combatController.updateBullets(now, {
            worldSize: this.worldSize,
            enemies: this.enemyController.getEnemies(),
            solids: this.solids,
            onEnemyHit: (hitNow, enemy, damage) => this.applyDamageToEnemy(hitNow, enemy, damage),
        });
    }

    applyDamageToEnemy(now, enemy, damage) {
        this.enemyController.applyDamage(now, enemy, damage);
    }

    // Trigger cannons to shoot based on shootFrequency
    updateCannons(now) {
        this.combatController.updateCannons(now);
    }

    // Move cannon bullets and check collision with player only
    updateCannonBullets(now) {
        this.combatController.updateCannonBullets(now, this.player, (now, bullet) => {
            this.applyDamageToPlayer(now, bullet);
            return this.gameOver;
        });
    }

    // Check player-collectible collisions and mark collected items
    updateCollectibles(now) {
        this.collectibleController.update(now, {
            player: this.player,
            onArtifactMessage: (message, source, msgNow) =>
                this.messageController.showArtifactMessage(message, source, msgNow),
            onPickupMessage: (message, msgNow) =>
                this.messageController.showPickupMessage(message, msgNow),
            onWeaponPickup: (weapon) => this.combatController.equipWeapon(this.player, weapon),
            onJetPackPickup: () => this.playerPhysicsController.unlockJetPack(this.player),
            onHeartPickup: () => this.playerHealthController.heal(this.player),
            onHeartContainerPickup: () => this.playerHealthController.increaseMaxLife(this.player),
            canHeal: () => this.playerHealthController.canHeal(this.player),
        });
    }

    updateHiddenWalls() {
        this.hiddenWallController.update(this.player);
    }

    updateHackPanels(now) {
        this.hackPanelController.update(now, {
            player: this.player,
            isHackKeyDown: this.inputController.isDown("hack"),
            onPlayerBlocked: (wall) =>
                this.playerHealthController.applyRecoil(now, this.player, wall),
        });
    }

    isPlayerHacking() {
        return this.hackPanelController.isHacking(this.player, this.inputController.isDown("hack"));
    }

    resetCameraToPlayerStart() {
        this.cameraController.resetToPlayerStart(this.player, this.worldSize);
    }

    updateCamera(now) {
        if (this.mapView) {
            return;
        }

        this.cameraController.update(now, {
            player: this.player,
            worldSize: this.worldSize,
            elevators: this.elevatorController.getElevators(),
            physics: this.physics,
            isCrouching: this.isPlayerCrouching(),
        });
    }

    updateDamageCooldown(now) {
        this.playerHealthController.updateDamageCooldown(now, this.player);
    }

    drawTitleScreen() {
        const hasSave = CheckpointStorage.load() !== null || this.progressManager.hasProgress();
        TitleScreenRenderer.draw(this.ctx, this.canvas, hasSave);
    }

    draw(now = performance.now()) {
        SceneRenderer.draw(this.ctx, this, now);
        if (this.levelComplete) {
            this.drawLevelComplete(now);
        }
        if (this.gameOver) {
            this.drawGameOver(now);
        }
    }

    // Shared coins/splinters/enemies/artifacts/time stats for the level-complete and game-over screens.
    buildLevelStats(completedAt) {
        return buildLevelStats(completedAt, {
            player: this.player,
            enemies: this.enemyController.getEnemies(),
            artifacts: this.collectibleController.getArtifacts(),
            currentLevelCoinsCount: this.currentLevelCoinsCount,
            currentLevelSplintersCount: this.currentLevelSplintersCount,
            currentLevelArtifactsCount: this.currentLevelArtifactsCount,
            currentLevelEnemiesCount: this.currentLevelEnemiesCount,
            levelStartAt: this.levelStartAt,
            totalPausedTime: this.pauseController.totalPausedTime,
            accumulatedPlayTime: this.accumulatedPlayTime,
            deathCount: this.deathCount,
        });
    }

    drawLevelComplete(now) {
        const stats = this.buildLevelStats(this.levelCompleteAt);
        DefaultLevelCompleteRenderer.draw(this.ctx, this.canvas, stats, now - this.levelCompleteAt);
    }

    drawGameOver(now) {
        const elapsed = now - this.gameOverAt;
        const remaining = Math.max(0, Math.ceil((this.gameOverDelay - elapsed) / 1000));
        const stats = this.buildLevelStats(this.gameOverAt);

        DefaultGameOverRenderer.draw(this.ctx, this.canvas, stats, remaining, elapsed);
    }

    getCurrentPlayTimeMs() {
        return computePlayTimeMs(
            this.simulatedTime,
            this.levelStartAt,
            this.pauseController.totalPausedTime,
            this.accumulatedPlayTime
        );
    }

    updateExit() {
        this.exitController.update(this.player);
    }

    updateArtifactMessage(now) {
        this.messageController.updateArtifactMessage(now);
    }

    updateMessages(now) {
        this.messageController.updateMessages(now, this.player);
    }

    updateCheckpoints(now) {
        this.checkpointManager.checkForNewlyReached(
            now,
            this.player,
            this.buildCheckpointContext()
        );
    }

    updateTeleports(now) {
        this.teleportController.update(now, this.player);
    }

    updateDebug() {
        DebugHudRenderer.update(this.canvas, this.showDebug, this.debug, this.player, this.mouse);
    }

    // Mouse-move debug refresh only matters while the game loop itself isn't already updating it.
    updateDebugIfStopped() {
        if (!this.isRunning) {
            this.updateDebug();
        }
    }

    drawGameFadeIn(now) {
        const elapsed = now - this.gameFadeIn.startTime;
        const progress = Math.min(elapsed / this.gameFadeIn.duration, 1);
        TransitionRenderer.drawFadeIn(this.ctx, this.canvas, progress);
        if (progress >= 1) {
            this.gameFadeIn.active = false;
        }
    }

    loopTitleScreen(now) {
        this.drawTitleScreen();
        const fade = this.titleScreenController.update(now);
        if (fade) {
            TransitionRenderer.drawFadeOut(this.ctx, this.canvas, fade.progress);
            if (fade.justFinished) {
                this.levelStartAt = now;
                this.pauseController.totalPausedTime = 0;
                this.accumulatedPlayTime = this.checkpointManager.getRespawn()?.playTimeMs ?? 0;
                this.startLevel(now, now);
            }
        }
    }

    loop(now) {
        if (!this.isRunning) {
            return;
        }

        if (this.titleScreenController.active) {
            this.loopTitleScreen(now);
            window.requestAnimationFrame(this.loop);
            return;
        }

        let frameTime = (now - this.lastTime) / 1000;
        this.lastTime = now;

        if (frameTime > this.gameLoop.maxFrameTime) {
            frameTime = this.gameLoop.maxFrameTime;
        }

        this.accumulator += frameTime;

        while (this.accumulator >= this.gameLoop.fixedDt) {
            this.update(this.simulatedTime);
            this.simulatedTime += this.gameLoop.fixedDt * 1000;
            this.accumulator -= this.gameLoop.fixedDt;
        }

        this.draw(this.simulatedTime);
        this.updateDebug();

        if (this.gameFadeIn.active) {
            this.drawGameFadeIn(now);
        }

        if (this.gameOver && this.simulatedTime - this.gameOverAt >= this.gameOverDelay) {
            this.resetGame();
        }

        window.requestAnimationFrame(this.loop);
    }

    start() {
        if (this.isRunning) {
            return;
        }
        this.isRunning = true;
        this.lastTime = performance.now() - this.gameLoop.fixedDt * 1000;
        window.requestAnimationFrame(this.loop);
    }

    stop() {
        this.isRunning = false;
    }

    handlePauseMenuKey(code) {
        if (this.pauseController.confirmAction !== null) {
            this.handleConfirmationKey(code);
            return;
        }

        switch (code) {
            case this.keysMap.menuUp:
            case this.keysMap.menuDown: {
                const dir = code === this.keysMap.menuUp ? -1 : 1;
                this.pauseController.moveMenuIndex(dir, PAUSE_MENU_ITEMS.length);
                this.redrawPauseScreen();
                break;
            }
            case this.keysMap.menuConfirm:
            case this.keysMap.menuConfirmAlt:
                this.confirmPauseMenuItem();
                break;
            case this.keysMap.escape:
            case this.keysMap.pause:
                this.closePauseMenu();
                break;
        }
    }

    // Destructive actions are confirmed first; ESC goes back to the menu, not to the game.
    handleConfirmationKey(code) {
        switch (code) {
            case this.keysMap.menuUp:
            case this.keysMap.menuDown:
            case this.keysMap.left:
            case this.keysMap.right:
                this.pauseController.toggleConfirmIndex();
                this.redrawPauseScreen();
                break;
            case this.keysMap.menuConfirm:
            case this.keysMap.menuConfirmAlt: {
                const { confirmAction, confirmIndex } = this.pauseController;
                this.pauseController.cancelConfirmation();
                if (confirmIndex === 1) {
                    this.runPauseMenuAction(confirmAction);
                } else {
                    this.redrawPauseScreen();
                }
                break;
            }
            case this.keysMap.escape:
            case this.keysMap.pause:
                this.pauseController.cancelConfirmation();
                this.redrawPauseScreen();
                break;
        }
    }

    openPauseMenu() {
        this.stop();
        this.pauseController.open(performance.now());
        this.redrawPauseScreen();
    }

    resumeFromPause() {
        const pauseDuration = this.pauseController.resumeAll(performance.now(), this.player, [
            this.messageController,
            this.combatController,
            this.elevatorController,
            this.enemyController,
            this.teleportController,
            this.hackPanelController,
        ]);
        this.simulatedTime += pauseDuration;
        if (this.gameFadeIn.active) {
            this.gameFadeIn.startTime += pauseDuration;
        }
    }

    closePauseMenu() {
        this.pauseController.close();
        this.resumeFromPause();
        this.start();
    }

    confirmPauseMenuItem() {
        const item = PAUSE_MENU_ITEMS[this.pauseController.menuIndex];
        if (item.confirm) {
            this.pauseController.askConfirmation(item.action);
            this.redrawPauseScreen();
            return;
        }
        this.runPauseMenuAction(item.action);
    }

    runPauseMenuAction(action) {
        if (action === PAUSE_MENU_ACTION.RESUME) {
            this.closePauseMenu();
            return;
        }

        if (action === PAUSE_MENU_ACTION.GALLERY) {
            // Artifact gallery — account for pause time, then open gallery
            this.pauseController.close();
            this.resumeFromPause();
            this.openArtifactGallery();
            return;
        }

        if (action === PAUSE_MENU_ACTION.LEVEL_STATS) {
            this.pauseController.close();
            this.resumeFromPause();
            this.openLevelStats();
            return;
        }

        if (action === PAUSE_MENU_ACTION.TOGGLE_FULLSCREEN) {
            // Stay in the pause menu; the label is redrawn on the "fullscreenchange" event.
            this.displayController.toggleFullscreen();
            return;
        }

        // Must run while the pause clock is still frozen, before resetClock() below.
        if (action === PAUSE_MENU_ACTION.RESET_TO_CHECKPOINT) {
            this.prepareResetToCheckpoint();
        }

        this.pauseController.close();
        this.pauseController.resetClock();
        this.levelStartAt = performance.now();

        if (action === PAUSE_MENU_ACTION.RESTART_LEVEL) {
            this.restartLevel();
        } else if (action === PAUSE_MENU_ACTION.RESET_PROGRESS) {
            this.resetProgress();
        } else if (action === PAUSE_MENU_ACTION.RETURN_TO_TITLE) {
            this.returnToTitleScreen();
        }

        this.loadLevel(this.currentLevelId);
        const wallNow = performance.now();
        this.startLevel(wallNow, wallNow);
        this.start();
    }

    // Same outcome as dying: respawn at the last checkpoint, keeping what was collected so far
    // (snapshotted first) and the play time. Without a checkpoint the level starts from scratch.
    // Unlike dying, it is voluntary, so it does not count as a death.
    prepareResetToCheckpoint() {
        if (this.checkpointManager.getRespawn() !== null) {
            this.snapshotCheckpointState(this.simulatedTime);
        }
        this.accumulatedPlayTime = this.getCurrentPlayTimeMs();
    }

    // Replays the current level from scratch with the loadout it was entered with
    // (the story loadout only changes when a level is completed).
    restartLevel() {
        this.checkpointManager.clear();
        this.deathCount = 0;
        this.accumulatedPlayTime = 0;
        this.galleryController.resetLastIndex();
    }

    // Back to the very beginning of the story: the level is taken from the cleared progress.
    resetProgress() {
        this.checkpointManager.clear();
        this.progressManager.reset();
        this.currentLevelId = this.progressManager.getCurrentLevelId();
        this.deathCount = 0;
        this.accumulatedPlayTime = 0;
        this.galleryController.resetLastIndex();
    }

    returnToTitleScreen() {
        const cr = this.checkpointManager.getRespawn();
        this.accumulatedPlayTime = cr?.playTimeMs ?? 0;
        this.deathCount = cr?.deathCount ?? 0;
        this.titleScreenController.active = true;
    }

    toggleMapView() {
        if (!this.mapView) {
            this.mapView = true;
            this.mapViewController.open(this.worldSize);
            this.stop();
            this.pauseController.beginFreeze(performance.now());
            this.draw(this.simulatedTime);
            this.mapViewLastTime = performance.now();
            this.mapViewFrameId = requestAnimationFrame((time) => this.animateMapView(time));
        } else {
            cancelAnimationFrame(this.mapViewFrameId);
            this.resumeFromPause();
            this.mapView = false;
            this.start();
        }
    }

    openArtifactGallery() {
        this.galleryController.activate();
        this.pauseController.beginFreeze(performance.now());
        this.stop();
        this.draw(this.simulatedTime);
        this.galleryController.present(this.canvas, this.collectibleController.getArtifacts());
        this.drawGallery();
    }

    drawGallery() {
        this.galleryController.draw(this.ctx, this.canvas, performance.now());
    }

    // Burst RAF — runs only while the carousel is sliding (~150ms), then stops.
    animateGallery() {
        this.drawGallery();
        if (this.galleryController.isAnimating()) {
            requestAnimationFrame(() => this.animateGallery());
        }
    }

    closeArtifactGallery() {
        this.galleryController.deactivate();
        this.resumeFromPause();
        this.lastTime = performance.now();
        this.start();
    }

    openLevelStats() {
        this.levelStatsController.activate();
        this.pauseController.beginFreeze(performance.now());
        this.stop();
        this.draw(this.simulatedTime);
        LevelStatsRenderer.draw(this.ctx, this.canvas, this.progressManager.getCompletedLevels());
    }

    closeLevelStats() {
        this.levelStatsController.deactivate();
        this.resumeFromPause();
        this.lastTime = performance.now();
        this.start();
    }
}
