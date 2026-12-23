import { rectsCollide } from "../utils/collision.js";
import { GameFactory } from "../factories/GameFactory.js";

// Owns level exit definitions and the player-at-exit collision state.
export class ExitController {
    constructor() {
        this.exits = [];
        this.playerAtExit = false;
    }

    setExits(exits) {
        this.exits = exits ?? [];
        this.playerAtExit = false;
    }

    getExits() {
        return this.exits;
    }

    hitbox(exit) {
        const scale = GameFactory.SCALE;
        return {
            x: exit.x + exit.trigger.x * scale,
            y: exit.y + exit.trigger.y * scale,
            w: exit.trigger.w * scale,
            h: exit.trigger.h * scale,
        };
    }

    findActiveExit(player) {
        return this.exits.find((exit) => rectsCollide(player, this.hitbox(exit))) ?? null;
    }

    update(player) {
        this.playerAtExit = this.exits.some((exit) => rectsCollide(player, this.hitbox(exit)));
    }
}
