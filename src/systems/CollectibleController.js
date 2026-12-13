import { rectsCollide } from "../utils/collision.js";
import { SpatialGrid } from "../utils/SpatialGrid.js";

// Owns collectible definitions/state (coins, splinters, artifacts, hearts,
// weapon upgrades, jetpacks) plus the player-pickup collision resolution.
export class CollectibleController {
    constructor() {
        this.coins = [];
        this.splinters = [];
        this.artifacts = [];
        this.hearts = [];
        this.heartContainers = [];
        this.weaponUpgrades = [];
        this.jetPacks = [];
        this.grids = this.buildGrids();
    }

    setCollectibles(collectibles) {
        this.coins = collectibles?.coins ?? [];
        this.splinters = collectibles?.splinters ?? [];
        this.artifacts = collectibles?.artifacts ?? [];
        this.hearts = collectibles?.hearts ?? [];
        this.heartContainers = collectibles?.heartContainers ?? [];
        this.weaponUpgrades = collectibles?.weaponUpgrades ?? [];
        this.jetPacks = collectibles?.jetPacks ?? [];
        this.grids = this.buildGrids();
    }

    // Collectibles never move (picking one up only sets `collected`), so each list is
    // indexed once per level for camera culling.
    buildGrids() {
        return {
            coins: new SpatialGrid(this.coins),
            splinters: new SpatialGrid(this.splinters),
            artifacts: new SpatialGrid(this.artifacts),
            hearts: new SpatialGrid(this.hearts),
            heartContainers: new SpatialGrid(this.heartContainers),
            weaponUpgrades: new SpatialGrid(this.weaponUpgrades),
            jetPacks: new SpatialGrid(this.jetPacks),
        };
    }

    getGrids() {
        return this.grids;
    }

    getCoins() {
        return this.coins;
    }

    getSplinters() {
        return this.splinters;
    }

    getArtifacts() {
        return this.artifacts;
    }

    getHearts() {
        return this.hearts;
    }

    getHeartContainers() {
        return this.heartContainers;
    }

    getWeaponUpgrades() {
        return this.weaponUpgrades;
    }

    getJetPacks() {
        return this.jetPacks;
    }

    // Marks collectibles already collected in a restored checkpoint memento.
    restoreCollected({
        collectedCoinIds,
        collectedSplinterIds,
        collectedArtifactIds,
        collectedHeartIds,
        collectedHeartContainerIds,
        collectedWeaponUpgradeIds,
        collectedJetPackIds,
    }) {
        if (collectedCoinIds) {
            for (const c of this.coins) {
                if (collectedCoinIds.has(c.id)) {
                    c.collected = true;
                }
            }
        }

        if (collectedSplinterIds) {
            for (const s of this.splinters) {
                if (collectedSplinterIds.has(s.id)) {
                    s.collected = true;
                }
            }
        }

        if (collectedArtifactIds) {
            for (const a of this.artifacts) {
                if (collectedArtifactIds.has(a.id)) {
                    a.collected = true;
                }
            }
        }

        if (collectedHeartIds) {
            for (const h of this.hearts) {
                if (collectedHeartIds.has(h.id)) {
                    h.collected = true;
                }
            }
        }

        if (collectedHeartContainerIds) {
            for (const c of this.heartContainers) {
                if (collectedHeartContainerIds.has(c.id)) {
                    c.collected = true;
                }
            }
        }

        if (collectedWeaponUpgradeIds) {
            for (const u of this.weaponUpgrades) {
                if (collectedWeaponUpgradeIds.has(u.id)) {
                    u.collected = true;
                }
            }
        }

        if (collectedJetPackIds) {
            for (const j of this.jetPacks) {
                if (collectedJetPackIds.has(j.id)) {
                    j.collected = true;
                }
            }
        }
    }

    // Checks player collision against every collectible type and applies pickup effects.
    update(
        now,
        {
            player,
            onArtifactMessage,
            onPickupMessage,
            onWeaponPickup,
            onJetPackPickup,
            onHeartPickup,
            onHeartContainerPickup,
            canHeal,
        }
    ) {
        for (const c of this.coins) {
            if (!c.collected && rectsCollide(player, c)) {
                c.collected = true;
                player.coinsCount++;
            }
        }

        for (const s of this.splinters) {
            if (!s.collected && rectsCollide(player, s)) {
                s.collected = true;
                player.splintersCount++;
            }
        }

        for (const a of this.artifacts) {
            if (!a.collected && rectsCollide(player, a)) {
                a.collected = true;
                player.artifactsCount++;
                if (a.message) {
                    onArtifactMessage(a.message, a, now);
                }
            }
        }

        for (const u of this.weaponUpgrades) {
            if (!u.collected && rectsCollide(player, u)) {
                u.collected = true;
                onWeaponPickup(u?.weapon);
                if (u.message) {
                    onPickupMessage(u.message, now);
                }
            }
        }

        for (const j of this.jetPacks) {
            if (!j.collected && rectsCollide(player, j)) {
                j.collected = true;
                onJetPackPickup();
                if (j.message) {
                    onPickupMessage(j.message, now);
                }
            }
        }

        for (const h of this.hearts) {
            if (!h.collected && rectsCollide(player, h) && canHeal()) {
                h.collected = true;
                onHeartPickup();
            }
        }

        for (const c of this.heartContainers) {
            if (!c.collected && rectsCollide(player, c)) {
                c.collected = true;
                onHeartContainerPickup();
                if (c.message) {
                    onPickupMessage(c.message, now);
                }
            }
        }
    }
}
