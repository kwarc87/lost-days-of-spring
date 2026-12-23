import { getImg } from "../utils/imgCache.js";
import { GameFactory } from "../factories/GameFactory.js";

// Per-exit offscreen layer: the gate crop with the stone slab painted black.
// Built once, so the source PNG stays untouched and each frame is a single drawImage.
const gateLayers = new WeakMap();

function getGateLayer(exit, img) {
    let layer = gateLayers.get(exit);
    if (layer) {
        return layer;
    }
    // w/h are world pixels (pre-scaled); derive source dims by dividing back.
    const srcW = exit.w / GameFactory.SCALE;
    const srcH = exit.h / GameFactory.SCALE;
    layer = document.createElement("canvas");
    layer.width = srcW;
    layer.height = srcH;
    const layerCtx = layer.getContext("2d");
    layerCtx.drawImage(img, exit.cordX, exit.cordY, srcW, srcH, 0, 0, srcW, srcH);
    const { x, y, w, h } = exit.stoneFill;
    layerCtx.fillStyle = "#000";
    layerCtx.fillRect(x, y, w, h);
    gateLayers.set(exit, layer);
    return layer;
}

export const DefaultExitRenderer = {
    draw: (ctx, exit, { debug = false } = {}) => {
        const img = getImg(exit.url);
        if (!img?.complete || !img.naturalWidth) {
            return;
        }
        ctx.save();
        ctx.imageSmoothingEnabled = false;
        ctx.drawImage(
            getGateLayer(exit, img),
            Math.round(exit.x),
            Math.round(exit.y),
            exit.w,
            exit.h
        );
        ctx.restore();
        if (debug) {
            const scale = GameFactory.SCALE;
            const t = exit.trigger;
            ctx.save();
            ctx.strokeStyle = "red";
            ctx.lineWidth = 1;
            ctx.strokeRect(exit.x, exit.y, exit.w, exit.h);
            ctx.strokeStyle = "cyan";
            ctx.strokeRect(exit.x + t.x * scale, exit.y + t.y * scale, t.w * scale, t.h * scale);
            ctx.restore();
        }
    },
};
