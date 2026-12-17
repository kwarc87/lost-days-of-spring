import { DebugGridRenderer } from "../renderers/DebugRenderers.js";
import { drawEntity } from "../renderers/EntityRenderPipeline.js";
import { DefaultWorldRenderer } from "../renderers/WorldRenderers.js";
import { GameFactory } from "../factories/GameFactory.js";

const NO_ITEMS = [];

function collectibles(editor, items) {
    return editor.collectiblesToggle.isOn ? items : NO_ITEMS;
}

// Same world draw order as SceneRenderer (without UI, bullets and the map view).
// Keep both in sync when a new entity type is added to the game.
const LAYERS_BELOW_PLAYER = [
    ["envParallax", (editor) => editor.parallaxItems],
    ["envPreBackground", (editor) => editor.preBackgroundItems],
    ["exit", (editor) => editor.exitController.getExits()],
    ["platform", (editor) => editor.platforms],
    ["temporaryPlatform", (editor) => editor.temporaryPlatformController.getTemporaryPlatforms()],
    ["envBackground", (editor) => editor.backgroundItems],
    ["hackPanel", (editor) => editor.hackPanelController.getHackPanels()],
    ["coin", (editor) => collectibles(editor, editor.collectibleController.getCoins())],
    ["splinter", (editor) => collectibles(editor, editor.collectibleController.getSplinters())],
    ["artifact", (editor) => collectibles(editor, editor.collectibleController.getArtifacts())],
    ["heart", (editor) => collectibles(editor, editor.collectibleController.getHearts())],
    [
        "heartContainer",
        (editor) => collectibles(editor, editor.collectibleController.getHeartContainers()),
    ],
    [
        "weaponUpgrade",
        (editor) => collectibles(editor, editor.collectibleController.getWeaponUpgrades()),
    ],
    ["jetPack", (editor) => collectibles(editor, editor.collectibleController.getJetPacks())],
    [
        "enemy",
        (editor) => (editor.enemiesToggle.isOn ? editor.enemyController.getEnemies() : NO_ITEMS),
    ],
    ["elevator", (editor) => editor.elevatorController.getElevators()],
    ["spike", (editor) => editor.combatController.getSpikes()],
    ["cannon", (editor) => editor.combatController.getCannons()],
];

const LAYERS_ABOVE_PLAYER = [
    ["checkpoint", (editor) => editor.checkpointManager.checkpoints],
    ["teleport", (editor) => editor.teleportController.getItems()],
    ["platformOverhang", (editor) => editor.platforms.filter((p) => p.overhangOnTop)],
    ["envForeground", (editor) => editor.preForegroundItems],
    [
        "hiddenWall",
        (editor) =>
            editor.hiddenWallsToggle.isOn ? editor.hiddenWallController.getHiddenWalls() : NO_ITEMS,
    ],
    ["envForeground", (editor) => editor.foregroundItems],
];

function drawLayers(ctx, editor, layers, now) {
    for (const [key, getItems] of layers) {
        for (const item of getItems(editor)) {
            drawEntity(ctx, editor, key, item, now);
        }
    }
}

function drawTeleports(ctx, teleports) {
    ctx.save();
    ctx.strokeStyle = "cyan";
    ctx.lineWidth = 1;
    for (const t of teleports) {
        ctx.strokeRect(t.x, t.y, t.w, t.h);
        ctx.strokeRect(t.targetX, t.targetY, t.w, t.h);
    }
    ctx.restore();
}

function drawTileHighlight(ctx, tile, color, lineWidth) {
    if (!tile) {
        return;
    }
    ctx.save();
    ctx.strokeStyle = color;
    ctx.lineWidth = lineWidth;
    ctx.strokeRect(
        tile.x * GameFactory.GRID,
        tile.y * GameFactory.GRID,
        GameFactory.GRID,
        GameFactory.GRID
    );
    ctx.restore();
}

function drawIdLabel(ctx, id, x, y, zoom) {
    // Font size and padding are divided by the zoom to keep the label size on screen constant
    const fontSize = 16 / zoom;
    const padding = 3 / zoom;
    ctx.font = `bold ${fontSize}px monospace`;
    ctx.textBaseline = "top";
    const text = `#${id}`;
    ctx.fillStyle = "rgba(0, 0, 0, 0.75)";
    ctx.fillRect(x, y, ctx.measureText(text).width + padding * 2, fontSize + padding * 2);
    ctx.fillStyle = "white";
    ctx.fillText(text, x + padding, y + padding);
}

function drawDeleteTargets(ctx, rects, lineWidth, zoom) {
    if (rects.length === 0) {
        return;
    }
    ctx.save();
    ctx.fillStyle = "rgba(255, 50, 50, 0.3)";
    ctx.strokeStyle = "rgba(255, 70, 70, 0.95)";
    ctx.lineWidth = lineWidth;
    for (const { x, y, w, h } of rects) {
        ctx.fillRect(x, y, w, h);
        ctx.strokeRect(x, y, w, h);
    }
    // Labels in a second pass, so no rectangle fill covers them
    for (const { x, y, id } of rects) {
        if (id !== undefined) {
            drawIdLabel(ctx, id, x, y, zoom);
        }
    }
    ctx.restore();
}

function drawMessageZones(ctx, messages, lineWidth, zoom) {
    ctx.save();
    ctx.fillStyle = "rgba(168, 85, 247, 0.15)";
    ctx.strokeStyle = "rgba(168, 85, 247, 0.9)";
    ctx.lineWidth = lineWidth;
    for (const { x, y, w, h } of messages) {
        ctx.fillRect(x, y, w, h);
        ctx.strokeRect(x, y, w, h);
    }
    for (const { x, y, id } of messages) {
        drawIdLabel(ctx, id, x, y, zoom);
    }
    ctx.restore();
}

export const EditorSceneRenderer = {
    draw(ctx, editor, now) {
        const camera = editor.cameraController.camera;
        const zoom = editor.zoom.scale;
        // Marker lines keep the same on-screen thickness at every zoom
        const markerWidth = 4 / zoom;

        ctx.clearRect(0, 0, editor.canvas.width, editor.canvas.height);
        ctx.save();

        // The background fills the screen, so it is drawn before the zoom is applied
        DefaultWorldRenderer.drawBackground(ctx, editor.canvas, camera, editor.background);
        ctx.scale(zoom, zoom);
        ctx.translate(-camera.x, -camera.y);

        drawLayers(ctx, editor, LAYERS_BELOW_PLAYER, now);
        drawEntity(ctx, editor, "player", editor.player, now);
        drawLayers(ctx, editor, LAYERS_ABOVE_PLAYER, now);

        // Debug off = preview: only the tile the new object is being added at stays marked.
        if (editor.showDebug) {
            DebugGridRenderer.draw(ctx, camera, editor.worldSize);
            drawTeleports(ctx, editor.teleportController.getTeleports());
            drawMessageZones(ctx, editor.messages, markerWidth * 0.5, zoom);
            drawTileHighlight(ctx, editor.hoveredTile, "rgba(255, 255, 255, 0.6)", markerWidth);
        }
        // Objects that "Delete" would remove (also in preview mode)
        drawDeleteTargets(ctx, editor.deleteRects, markerWidth * 0.75, zoom);
        drawTileHighlight(ctx, editor.selectedTile, "yellow", markerWidth);

        ctx.restore();
    },
};
