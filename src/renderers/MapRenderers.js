// ─── Map-view renderers — Strategy pattern used by EntityRenderPipeline.js ──
// Each object exposes a uniform `draw(ctx, obj, opts)` method, mirroring the
// primary renderers' signature (opts is ignored by renderers with nothing to
// gate). Consolidated in one file, mirroring the existing DebugRenderers.js /
// CollectibleRenderers.js grouping convention.

const MAP_COLORS = {
    solid: "#6d5ad9",
    oneDirection: "#4a3db0",
    booster: "#FBDB6D",
    elevator: "#3d83b3",
};

export const MAP_MARKER_COLORS = {
    player: "#ff9020",
    playerOutline: "#b84000",
    checkpoint: "#f472b6",
    checkpointReached: "#72eb84",
    exit: "#22cc44",
    heart: "#e8334a",
};

// Pixel-art markers: bitmaps with 0 = transparent, other digits index into `colors`.
// A marker is sized in world units per bitmap pixel, so it grows with the map zoom just like
// platforms do; the per-pixel size is rounded to whole screen pixels to keep the edges crisp.
export const MAP_SPRITES = {
    player: {
        colors: [null, MAP_MARKER_COLORS.playerOutline, MAP_MARKER_COLORS.player],
        pixels: [
            [0, 0, 1, 1, 1, 1, 0, 0],
            [0, 1, 2, 2, 2, 2, 1, 0],
            [0, 1, 2, 2, 2, 2, 1, 0],
            [0, 0, 1, 2, 2, 1, 0, 0],
            [0, 1, 1, 1, 1, 1, 1, 0],
            [1, 2, 2, 2, 2, 2, 2, 1],
            [1, 2, 2, 2, 2, 2, 2, 1],
            [1, 1, 1, 1, 1, 1, 1, 1],
        ],
    },
    exit: {
        colors: [null, MAP_MARKER_COLORS.exit],
        pixels: [
            [1, 1, 1, 1, 0, 0, 0, 0],
            [1, 1, 1, 1, 1, 1, 0, 0],
            [1, 1, 1, 1, 1, 1, 1, 0],
            [1, 1, 1, 1, 1, 1, 0, 0],
            [1, 1, 1, 1, 0, 0, 0, 0],
            [1, 0, 0, 0, 0, 0, 0, 0],
            [1, 0, 0, 0, 0, 0, 0, 0],
            [1, 0, 0, 0, 0, 0, 0, 0],
        ],
    },
    heart: {
        colors: [null, MAP_MARKER_COLORS.heart],
        pixels: [
            [0, 1, 1, 0, 0, 1, 1, 0],
            [1, 1, 1, 1, 1, 1, 1, 1],
            [1, 1, 1, 1, 1, 1, 1, 1],
            [1, 1, 1, 1, 1, 1, 1, 1],
            [0, 1, 1, 1, 1, 1, 1, 0],
            [0, 0, 1, 1, 1, 1, 0, 0],
            [0, 0, 0, 1, 1, 0, 0, 0],
        ],
    },
};

const PLAYER_PIXEL_WORLD = 32;
const HEART_PIXEL_WORLD = 16;
const EXIT_SPRITE_ROWS = MAP_SPRITES.exit.pixels.length;

// Draws a bitmap with its top-left corner at screen position (left, top), `unit` screen px per pixel.
export function drawMapSpriteAt(ctx, sprite, unit, left, top) {
    const { pixels, colors } = sprite;
    for (let row = 0; row < pixels.length; row++) {
        for (let col = 0; col < pixels[row].length; col++) {
            const value = pixels[row][col];
            if (value !== 0) {
                ctx.fillStyle = colors[value];
                ctx.fillRect(left + col * unit, top + row * unit, unit, unit);
            }
        }
    }
}

// Places a bitmap on the map: centered horizontally on `worldCx`, standing on `worldBottom`.
function drawMapSprite(ctx, sprite, pixelWorldSize, worldCx, worldBottom) {
    const t = ctx.getTransform();
    const unit = Math.max(1, Math.round(pixelWorldSize * t.a));
    const left = Math.round(t.e + worldCx * t.a - (sprite.pixels[0].length * unit) / 2);
    const top = Math.round(t.f + worldBottom * t.d) - sprite.pixels.length * unit;
    ctx.save();
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    drawMapSpriteAt(ctx, sprite, unit, left, top);
    ctx.restore();
}

export const MapPlayerRenderer = {
    draw: (ctx, player) => {
        drawMapSprite(
            ctx,
            MAP_SPRITES.player,
            PLAYER_PIXEL_WORLD,
            player.x + player.w / 2,
            player.y + player.h
        );
    },
};

export const MapPlatformRenderer = {
    draw(ctx, platform) {
        const color = platform.color ?? MAP_COLORS[platform.type];
        if (!color) {
            return;
        }
        // Snap world-space rect to exact screen pixels to prevent sub-pixel
        // anti-aliasing seams between touching platforms.  Two platforms sharing
        // the same world boundary will compute the same Math.round() value and
        // therefore the same screen edge — guaranteed zero gap.
        const t = ctx.getTransform();
        const sx1 = Math.round(t.e + platform.x * t.a);
        const sy1 = Math.round(t.f + platform.y * t.d);
        const sx2 = Math.round(t.e + (platform.x + platform.w) * t.a);
        const sy2 = Math.round(t.f + (platform.y + platform.h) * t.d);
        ctx.save();
        ctx.setTransform(1, 0, 0, 1, 0, 0);
        ctx.fillStyle = color;
        ctx.fillRect(sx1, sy1, sx2 - sx1, sy2 - sy1);
        ctx.restore();
    },
};

export const MapEnemyRenderer = {
    draw: (ctx, enemy, { debug = false } = {}) => {
        if (!debug) {
            return;
        }
        ctx.fillStyle = "red";
        ctx.fillRect(enemy.x, enemy.y, enemy.w, enemy.h);
    },
};

export const MapCoinRenderer = {
    draw: (ctx, collectible, { debug = false } = {}) => {
        if (!debug) {
            return;
        }
        ctx.fillStyle = "#ffd700";
        ctx.fillRect(collectible.x, collectible.y, collectible.w, collectible.h);
    },
};

export const MapSplinterRenderer = {
    draw: (ctx, collectible, { debug = false } = {}) => {
        if (!debug) {
            return;
        }
        ctx.fillStyle = "#68eef2";
        ctx.fillRect(collectible.x, collectible.y, collectible.w, collectible.h);
    },
};

export const MapArtifactRenderer = {
    draw: (ctx, collectible, { debug = false } = {}) => {
        if (!debug) {
            return;
        }
        ctx.fillStyle = "#4772da";
        ctx.fillRect(collectible.x, collectible.y, collectible.w, collectible.h);
    },
};

export const MapHeartRenderer = {
    draw: (ctx, collectible, { debug = false } = {}) => {
        if (!debug) {
            return;
        }
        drawMapSprite(
            ctx,
            MAP_SPRITES.heart,
            HEART_PIXEL_WORLD,
            collectible.x + collectible.w / 2,
            collectible.y + collectible.h
        );
    },
};

export const MapCannonRenderer = {
    draw: (ctx, cannon) => {
        const x = Math.round(cannon.x);
        const y = Math.round(cannon.y);
        const { w, h } = cannon;

        ctx.fillStyle = "#C1311B";
        ctx.fillRect(x, y, w, h);
    },
};

export const MapSpikeRenderer = {
    draw: (ctx, spike) => {
        const up = spike.position === "up";
        ctx.save();
        ctx.fillStyle = "#C1311B";
        ctx.beginPath();
        if (up) {
            ctx.moveTo(spike.x + spike.w / 2, spike.y + spike.h);
            ctx.lineTo(spike.x + spike.w, spike.y);
            ctx.lineTo(spike.x, spike.y);
        } else {
            ctx.moveTo(spike.x + spike.w / 2, spike.y);
            ctx.lineTo(spike.x + spike.w, spike.y + spike.h);
            ctx.lineTo(spike.x, spike.y + spike.h);
        }
        ctx.closePath();
        ctx.fill();
        ctx.restore();
    },
};

export const MapCheckpointRenderer = {
    draw(ctx, cp) {
        ctx.save();
        ctx.fillStyle = cp.reached
            ? MAP_MARKER_COLORS.checkpointReached
            : MAP_MARKER_COLORS.checkpoint;
        ctx.fillRect(cp.x, cp.y, cp.w, cp.h);
        ctx.restore();
    },
};

export const MapExitRenderer = {
    // The flag is as tall as the exit gate.
    draw: (ctx, exit) => {
        drawMapSprite(
            ctx,
            MAP_SPRITES.exit,
            exit.h / EXIT_SPRITE_ROWS,
            exit.x + exit.w / 2,
            exit.y + exit.h
        );
    },
};
