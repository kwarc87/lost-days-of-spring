// Zoom levels are multiples of the "fit" scale (whole level visible), like the editor's few
// fixed zoom steps – three levels are enough to read details without losing orientation.
const ZOOM_LEVELS = [1, 2, 4];
const PAN_SPEED = 1200; // screen px per second, the same feel at every zoom level
const FIT_MARGIN_Y = 120; // free space above and below the fully visible level

function clamp(value, min, max) {
    return Math.max(min, Math.min(max, value));
}

// Owns the map view camera: zoom level and the world point shown in the middle of the screen.
// Pure math (no canvas, no game instance), so renderers only ask it for the current view.
export class MapViewController {
    constructor(canvasWidth, canvasHeight) {
        this.canvasWidth = canvasWidth;
        this.canvasHeight = canvasHeight;
        this.worldSize = { width: 1, height: 1 };
        this.zoomIndex = 0;
        this.hasPanned = false;
        this.centerX = 0;
        this.centerY = 0;
    }

    // Every map opening starts with the whole level visible.
    open(worldSize) {
        this.worldSize = worldSize;
        this.zoomIndex = 0;
        this.hasPanned = false;
        this.constrainCenter();
    }

    getZoom() {
        return ZOOM_LEVELS[this.zoomIndex];
    }

    getZoomLevelsCount() {
        return ZOOM_LEVELS.length;
    }

    getZoomIndex() {
        return this.zoomIndex;
    }

    canZoomIn() {
        return this.zoomIndex < ZOOM_LEVELS.length - 1;
    }

    canZoomOut() {
        return this.zoomIndex > 0;
    }

    isZoomed() {
        return this.zoomIndex > 0;
    }

    // Whole level on screen, leaving room for the UI panels above and below it.
    getFitScale() {
        return Math.min(
            this.canvasWidth / this.worldSize.width,
            (this.canvasHeight - FIT_MARGIN_Y * 2) / this.worldSize.height
        );
    }

    getScale() {
        return this.getFitScale() * this.getZoom();
    }

    // Until the user pans, every zoom-in re-focuses on `focus` (the player): at lower zoom an axis
    // can be forced to the world center, which would otherwise be remembered as the center.
    // Returns false when already at the limit.
    zoomIn(focus) {
        if (!this.canZoomIn()) {
            return false;
        }
        if (!this.hasPanned) {
            this.centerX = focus.x;
            this.centerY = focus.y;
        }
        this.zoomIndex++;
        this.constrainCenter();
        return true;
    }

    zoomOut() {
        if (!this.canZoomOut()) {
            return false;
        }
        this.zoomIndex--;
        if (this.zoomIndex === 0) {
            this.hasPanned = false;
        }
        this.constrainCenter();
        return true;
    }

    // Moves the view by held-direction input (-1, 0, 1 per axis). Returns true when it moved.
    pan(dirX, dirY, dtMs) {
        const prevX = this.centerX;
        const prevY = this.centerY;
        const distance = (PAN_SPEED * dtMs) / 1000 / this.getScale();
        this.centerX += dirX * distance;
        this.centerY += dirY * distance;
        this.constrainCenter();
        const moved = this.centerX !== prevX || this.centerY !== prevY;
        this.hasPanned = this.hasPanned || moved;
        return moved;
    }

    // Screen transform: world point `center` ends up in the middle of the canvas.
    getView() {
        const scale = this.getScale();
        return {
            scale,
            offsetX: Math.round(this.canvasWidth / 2 - this.centerX * scale),
            offsetY: Math.round(this.canvasHeight / 2 - this.centerY * scale),
        };
    }

    // World rectangle currently on screen (plus margin), used to skip drawing the rest.
    getVisibleRect(margin = 0) {
        const halfW = this.canvasWidth / 2 / this.getScale();
        const halfH = this.canvasHeight / 2 / this.getScale();
        return {
            x: this.centerX - halfW - margin,
            y: this.centerY - halfH - margin,
            w: halfW * 2 + margin * 2,
            h: halfH * 2 + margin * 2,
        };
    }

    // The view never leaves the world; an axis that fits on screen stays centered.
    constrainCenter() {
        const scale = this.getScale();
        this.centerX = this.constrainAxis(
            this.centerX,
            this.canvasWidth / scale,
            this.worldSize.width
        );
        this.centerY = this.constrainAxis(
            this.centerY,
            this.canvasHeight / scale,
            this.worldSize.height
        );
    }

    constrainAxis(center, viewSpan, worldSpan) {
        if (worldSpan <= viewSpan) {
            return worldSpan / 2;
        }
        return clamp(center, viewSpan / 2, worldSpan - viewSpan / 2);
    }
}
