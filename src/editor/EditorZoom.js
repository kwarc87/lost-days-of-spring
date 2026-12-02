// Only these scales: sprites are authored 1 source px = 4 world px (GameFactory.SCALE), so at
// 1/2 and 1/4 every sprite pixel is drawn as exactly 2 or 1 screen pixels – no blur, no
// uneven pixels. Any other value would make the pixel art shimmer.
const ZOOM_SCALES = [1, 0.5, 0.25];

// Zoom out of the editor view: a toolbar button that cycles through ZOOM_SCALES (the mouse
// wheel steps through them too, see LevelEditor). Like the camera position, the scale is
// kept in the URL, so it survives the page reload after saving.
// It only holds the scale; LevelEditor keeps the camera consistent with it.
export class EditorZoom {
    constructor({ button, urlParam }) {
        this.button = button;
        this.urlParam = urlParam;
        const fromUrl = Number(new URLSearchParams(window.location.search).get(urlParam));
        this.scale = ZOOM_SCALES.includes(fromUrl) ? fromUrl : 1;

        this.updateLabel();
    }

    // Returns the scale `steps` levels further (positive = zoom out), staying within the limits.
    getScaleAfterSteps(steps) {
        const index = ZOOM_SCALES.indexOf(this.scale) + steps;
        return ZOOM_SCALES[Math.max(0, Math.min(ZOOM_SCALES.length - 1, index))];
    }

    // The scale after the button: one step out, back to 100% after the smallest one.
    getNextScaleForButton() {
        const last = ZOOM_SCALES.length - 1;
        return ZOOM_SCALES.indexOf(this.scale) === last
            ? ZOOM_SCALES[0]
            : this.getScaleAfterSteps(1);
    }

    setScale(scale) {
        this.scale = scale;
        const url = new URL(window.location.href);
        url.searchParams.set(this.urlParam, String(scale));
        window.history.replaceState(null, "", url);
        this.updateLabel();
    }

    updateLabel() {
        this.button.textContent = `Zoom: ${this.scale * 100}%`;
    }
}
