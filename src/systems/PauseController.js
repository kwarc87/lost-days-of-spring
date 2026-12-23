// Owns pause-menu UI state and the "frozen clock" bookkeeping shared by every
// feature that suspends gameplay time (pause menu, map view, artifact gallery).
export class PauseController {
    constructor() {
        this.isPaused = false;
        this.menuIndex = 0;
        // Action waiting for confirmation (null when the menu itself is shown) and the
        // highlighted choice: 0 = cancel (the safe default), 1 = confirm.
        this.confirmAction = null;
        this.confirmIndex = 0;
        this.startAt = 0;
        this.totalPausedTime = 0;
    }

    // Resets menu/freeze state on level (re)load. totalPausedTime is managed
    // separately by the caller, since its reset depends on why the level loaded.
    resetMenu() {
        this.isPaused = false;
        this.menuIndex = 0;
        this.cancelConfirmation();
        this.startAt = 0;
    }

    resetClock() {
        this.totalPausedTime = 0;
        this.startAt = 0;
    }

    // Marks the start of a time-freeze window (pause menu, map view, gallery).
    beginFreeze(now) {
        this.startAt = now;
    }

    // Ends the freeze window, folding its duration into totalPausedTime.
    endFreeze(now) {
        const duration = now - this.startAt;
        this.totalPausedTime += duration;
        return duration;
    }

    open(now) {
        this.isPaused = true;
        this.menuIndex = 0;
        this.cancelConfirmation();
        this.beginFreeze(now);
    }

    close() {
        this.isPaused = false;
    }

    moveMenuIndex(direction, itemCount) {
        this.menuIndex = (this.menuIndex + direction + itemCount) % itemCount;
    }

    askConfirmation(action) {
        this.confirmAction = action;
        this.confirmIndex = 0;
    }

    cancelConfirmation() {
        this.confirmAction = null;
        this.confirmIndex = 0;
    }

    toggleConfirmIndex() {
        this.confirmIndex = this.confirmIndex === 0 ? 1 : 0;
    }

    // Shifts the player's own pause-sensitive timestamps forward by the freeze duration.
    adjustPlayerTimers(player, pauseDuration) {
        if (player.lastHitTime) {
            player.lastHitTime += pauseDuration;
        }
        if (player.dyingStartedAt) {
            player.dyingStartedAt += pauseDuration;
        }
        if (player.lastShootTime) {
            player.lastShootTime += pauseDuration;
        }
        if (player.lastGroundedAt) {
            player.lastGroundedAt += pauseDuration;
        }
        if (player.jetPackReadyAt) {
            player.jetPackReadyAt += pauseDuration;
        }
        if (player.jetPackFireUntil) {
            player.jetPackFireUntil += pauseDuration;
        }
        if (player.carryStartAt) {
            player.carryStartAt += pauseDuration;
        }
        if (player.knockbackUntil) {
            player.knockbackUntil += pauseDuration;
        }
        if (player.animStartTime) {
            player.animStartTime += pauseDuration;
        }
    }

    // Ends the freeze window and propagates its duration to the player plus every
    // other pause-sensitive system (each expected to expose adjustForPause).
    resumeAll(now, player, pausables) {
        const pauseDuration = this.endFreeze(now);
        this.adjustPlayerTimers(player, pauseDuration);
        for (const pausable of pausables) {
            pausable.adjustForPause(pauseDuration);
        }
        return pauseDuration;
    }
}
