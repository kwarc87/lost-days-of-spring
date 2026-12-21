import { getImg } from "../utils/imgCache.js";

// Per-exit offscreen layer: the gate crop with the stone slab painted black.
// Built once, so the source PNG stays untouched and each frame is a single drawImage.
const gateLayers = new WeakMap();

function getGateLayer(exit, img) {
    let layer = gateLayers.get(exit);
    if (layer) {
        return layer;
    }
    layer = document.createElement("canvas");
    layer.width = exit.w;
    layer.height = exit.h;
    const layerCtx = layer.getContext("2d");
    layerCtx.drawImage(img, exit.cordX, exit.cordY, exit.w, exit.h, 0, 0, exit.w, exit.h);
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
            exit.dw,
            exit.dh
        );
        ctx.restore();
        if (debug) {
            const scale = exit.dw / exit.w;
            const t = exit.trigger;
            ctx.save();
            ctx.strokeStyle = "red";
            ctx.lineWidth = 1;
            ctx.strokeRect(exit.x, exit.y, exit.dw, exit.dh);
            ctx.strokeStyle = "cyan";
            ctx.strokeRect(exit.x + t.x * scale, exit.y + t.y * scale, t.w * scale, t.h * scale);
            ctx.restore();
        }
    },
};
