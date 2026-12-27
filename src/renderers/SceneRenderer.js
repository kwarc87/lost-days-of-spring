import { DebugGridRenderer } from "./DebugRenderers.js";
import { drawEntity } from "./EntityRenderPipeline.js";
import { DefaultWorldRenderer } from "./WorldRenderers.js";
import { MessageRenderer } from "./MessageRenderer.js";
import { SkipHintRenderer } from "./SkipHintRenderer.js";
import { DefaultHubRenderer } from "./HudRenderers.js";
import { MapViewRenderer } from "./MapViewRenderer.js";
import { GameFactory } from "../factories/GameFactory.js";
import { getExitLevelLines, MESSAGES } from "../messages.js";

const MAP_CULL_MARGIN = GameFactory.GRID * 3;

// Objects of a static layer worth passing to drawEntity: only those in the grid cells around the
// camera (drawEntity still culls them exactly); in the map view those in the visible map area,
// or all of them while the whole level is shown.
function nearCamera(game, grid) {
    if (game.mapView) {
        if (!game.mapViewController.isZoomed()) {
            return grid.items;
        }
        const { x, y, w, h } = game.mapViewController.getVisibleRect(MAP_CULL_MARGIN);
        return grid.query(x, y, w, h);
    }
    const { x, y, width, height, margin } = game.cameraController.camera;
    return grid.query(x - margin, y - margin, width + 2 * margin, height + 2 * margin);
}

// Orchestrates the whole-frame draw order (world -> layers -> entities -> UI
// overlays). Takes the game instance as a state facade so it can call back
// into the entity-specific draw*/render helpers that still live on it.
export const SceneRenderer = {
    draw(ctx, game, now) {
        ctx.clearRect(0, 0, game.canvas.width, game.canvas.height);

        ctx.save();

        if (game.mapView) {
            DefaultWorldRenderer.drawMapBackground(
                ctx,
                game.canvas,
                game.worldSize,
                game.mapViewController.getView()
            );
        } else {
            DefaultWorldRenderer.drawBackground(
                ctx,
                game.canvas,
                game.cameraController.camera,
                game.background
            );
            ctx.translate(-game.cameraController.camera.x, -game.cameraController.camera.y);
        }

        for (const i of game.parallaxItems) {
            drawEntity(ctx, game, "envParallax", i, now);
        }

        for (const i of nearCamera(game, game.preBackgroundGrid)) {
            drawEntity(ctx, game, "envPreBackground", i, now);
        }

        for (const exit of game.exitController.getExits()) {
            drawEntity(ctx, game, "exit", exit, now);
        }

        for (const p of nearCamera(game, game.platformGrid)) {
            drawEntity(ctx, game, "platform", p, now);
        }

        for (const p of game.temporaryPlatformController.getTemporaryPlatforms()) {
            drawEntity(ctx, game, "temporaryPlatform", p, now);
        }

        for (const i of nearCamera(game, game.backgroundGrid)) {
            drawEntity(ctx, game, "envBackground", i, now);
        }

        for (const panel of game.hackPanelController.getHackPanels()) {
            drawEntity(ctx, game, "hackPanel", panel, now);
        }

        for (const w of game.combatController.getBullets()) {
            drawEntity(ctx, game, "bullet", w, now);
        }

        for (const b of game.combatController.getCannonBullets()) {
            drawEntity(ctx, game, "cannonBullet", b, now);
        }

        const collectibleGrids = game.collectibleController.getGrids();

        for (const c of nearCamera(game, collectibleGrids.coins)) {
            if (!c.collected) {
                drawEntity(ctx, game, "coin", c, now);
            }
        }

        for (const s of nearCamera(game, collectibleGrids.splinters)) {
            if (!s.collected) {
                drawEntity(ctx, game, "splinter", s, now);
            }
        }

        for (const a of nearCamera(game, collectibleGrids.artifacts)) {
            if (!a.collected) {
                drawEntity(ctx, game, "artifact", a, now);
            }
        }

        for (const h of nearCamera(game, collectibleGrids.hearts)) {
            if (!h.collected) {
                drawEntity(ctx, game, "heart", h, now);
            }
        }

        for (const c of nearCamera(game, collectibleGrids.heartContainers)) {
            if (!c.collected) {
                drawEntity(ctx, game, "heartContainer", c, now);
            }
        }

        for (const u of nearCamera(game, collectibleGrids.weaponUpgrades)) {
            if (!u.collected) {
                drawEntity(ctx, game, "weaponUpgrade", u, now);
            }
        }

        for (const j of nearCamera(game, collectibleGrids.jetPacks)) {
            if (!j.collected) {
                drawEntity(ctx, game, "jetPack", j, now);
            }
        }

        // Everything from enemies to checkpoints is drawn before hidden walls so the walls
        // conceal it until revealed.
        for (const e of game.enemyController.getEnemies()) {
            if (e.dead) {
                continue;
            }
            drawEntity(ctx, game, "enemy", e, now);
        }

        for (const e of game.elevatorController.getElevators()) {
            drawEntity(ctx, game, "elevator", e, now);
        }

        for (const spike of game.combatController.getSpikes()) {
            drawEntity(ctx, game, "spike", spike, now);
        }

        for (const cannon of game.combatController.getCannons()) {
            drawEntity(ctx, game, "cannon", cannon, now);
        }

        if (!game.mapView) {
            drawEntity(ctx, game, "player", game.player, now);
        }

        for (const cp of game.checkpointManager.checkpoints) {
            drawEntity(ctx, game, "checkpoint", cp, now);
        }

        for (const item of game.teleportController.getItems()) {
            drawEntity(ctx, game, "teleport", item, now);
        }

        // Bottom overhangs sit above the world, but below both foreground layers and hidden walls.
        for (const p of nearCamera(game, game.platformGrid)) {
            if (p.overhangOnTop) {
                drawEntity(ctx, game, "platformOverhang", p, now);
            }
        }

        for (const i of nearCamera(game, game.preForegroundGrid)) {
            drawEntity(ctx, game, "envForeground", i, now);
        }

        for (const wall of game.hiddenWallController.getHiddenWalls()) {
            drawEntity(ctx, game, "hiddenWall", wall, now);
        }

        for (const i of nearCamera(game, game.foregroundGrid)) {
            drawEntity(ctx, game, "envForeground", i, now);
        }

        drawEntity(ctx, game, "splash", game.waterController, now);

        if (game.mapView) {
            if (!game.revealMap) {
                DefaultWorldRenderer.drawMapUndiscoveredMask(
                    ctx,
                    game.worldSize,
                    game.mapDiscovery
                );
            }
            drawEntity(ctx, game, "player", game.player, now);
            DefaultWorldRenderer.drawMapFrame(ctx, game.worldSize);
        }

        if (game.showDebug && !game.mapView) {
            DebugGridRenderer.draw(ctx, game.cameraController.camera, game.worldSize);
            for (const t of game.teleportController.getTeleports()) {
                ctx.save();
                ctx.strokeStyle = "cyan";
                ctx.lineWidth = 1;
                ctx.strokeRect(t.x, t.y, t.w, t.h);
                ctx.strokeRect(t.targetX, t.targetY, t.w, t.h);
                ctx.restore();
            }
        }

        ctx.restore();

        if (
            game.exitController.playerAtExit &&
            !game.levelComplete &&
            !game.gameOver &&
            !game.galleryController.active
        ) {
            const exit = game.exitController.findActiveExit(game.player);
            if (exit) {
                const camera = game.cameraController.camera;
                const anchorX = exit.x - camera.x + exit.w / 2;
                const anchorY = exit.y - camera.y + exit.h / 2;
                const lines = getExitLevelLines(
                    game.hasEnoughCoins,
                    game.hasEnoughSplinters,
                    game.hasEnoughArtifacts
                );
                MessageRenderer.drawPanel(ctx, { lines }, anchorX, anchorY);
            }
        }

        const activeMessage = game.messageController.getActiveMessage();
        let messageRect = null;
        if (
            activeMessage &&
            !game.levelComplete &&
            !game.gameOver &&
            !game.mapView &&
            !game.pauseController.isPaused &&
            !game.galleryController.active
        ) {
            messageRect = MessageRenderer.drawMessagePanel(
                ctx,
                game.canvas,
                activeMessage,
                game.cameraController.camera
            );
        }

        const activeArtifactMessage = game.messageController.getActiveArtifactMessage();
        let artifactRect = null;
        if (
            activeArtifactMessage &&
            !game.levelComplete &&
            !game.gameOver &&
            !game.mapView &&
            !game.pauseController.isPaused &&
            !game.galleryController.active
        ) {
            const activeArtifactSource = game.messageController.getActiveArtifactSource();
            artifactRect = MessageRenderer.drawPanel(
                ctx,
                {
                    title: activeArtifactMessage.title ?? null,
                    lines: activeArtifactMessage.lines,
                },
                game.canvas.width / 2 + (activeArtifactMessage.offsetX ?? 0),
                game.canvas.height - 8 + (activeArtifactMessage.offsetY ?? 0),
                {
                    anchorBottom: true,
                    bg: "#533794",
                    border: { color: "#fff", width: 2, steps: 3 },
                    icon: activeArtifactSource
                        ? {
                              url: activeArtifactSource.url,
                              sx: activeArtifactSource.cordX,
                              sy: activeArtifactSource.cordY,
                              sw: 16,
                              sh: 16,
                              w: 48,
                              h: 48,
                          }
                        : undefined,
                }
            );
        }

        const skipTarget = game.messageController.getSkipTarget();
        const skipHintRect = skipTarget === "message" ? messageRect : artifactRect;
        const skipHintOpacity = game.messageController.getSkipHintOpacity(now);
        if (skipHintRect && skipHintOpacity > 0) {
            SkipHintRenderer.draw(ctx, skipHintRect, skipHintOpacity);
        }

        DefaultHubRenderer.draw(
            ctx,
            game.canvas,
            game.player,
            game.currentLevelCoinsCount,
            game.currentLevelSplintersCount,
            game.hasEnoughCoins,
            game.hasEnoughSplinters,
            game.currentLevelArtifactsCount,
            game.hasEnoughArtifacts
        );

        if (game.mapView) {
            MapViewRenderer.draw(ctx, game.canvas, {
                levelName: MESSAGES.LEVEL_STATS.LEVEL_NAME(game.currentLevelId),
                zoomIndex: game.mapViewController.getZoomIndex(),
                zoomLevelsCount: game.mapViewController.getZoomLevelsCount(),
                zoom: game.mapViewController.getZoom(),
                canZoomIn: game.mapViewController.canZoomIn(),
                canZoomOut: game.mapViewController.canZoomOut(),
                canMove: game.mapViewController.isZoomed(),
            });
        }
    },
};
