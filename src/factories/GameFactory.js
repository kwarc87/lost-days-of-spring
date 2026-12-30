import { MESSAGES } from "../messages.js";
import { WEAPONS } from "../config/weapons.js";

let _nextCheckpointPlatformId = 9001;
let _nextTeleportPlatformId = 8001;
let _nextPoolPlatformId = 7001;

// Message texts are objects ({ text, color } or { segments }); a plain string is
// shorthand for white text, so short messages can be written (and generated) by hand.
const toMessageText = (text) => (typeof text === "string" ? { text } : text);

export const GameFactory = {
    // Sprite/world scale. Single source of truth: every world-pixel quantity
    // derives from this. GRID = 16px tile * SCALE.
    SCALE: 4,
    GRID: 64,
    DEFAULT_MAX_LIFE: 6,
    player: (overrides = {}) => {
        const S = GameFactory.SCALE;
        return {
            x: 0,
            y: 0,
            prevX: 0,
            prevY: 0,
            w: 12 * S,
            h: 36 * S,
            vx: 0,
            vy: 0,
            life: GameFactory.DEFAULT_MAX_LIFE,
            maxLife: GameFactory.DEFAULT_MAX_LIFE,
            isHit: false,
            lastHitTime: 0,
            hitCooldown: 1000,
            knockbackUntil: 0,
            knockbackControlLock: 200,
            acceleration: 1,
            deceleration: 1.6,
            airAcceleration: 2.6,
            airDeceleration: 2.6,
            carryVx: 0,
            carryVxInitial: 0,
            carryStartAt: 0,
            carryDuration: 400,
            speed: 7.8,
            crouchSpeed: 4,
            crouchHeight: 15 * S,
            crouchWidth: 24 * S,
            originalHeight: 36 * S,
            originalWidth: 12 * S,
            airborne: true,
            jump: 22,
            jumpPressedByUser: false,
            jumpPressedAt: 0,
            jumpBufferDuration: 80,
            lastGroundedAt: 0,
            coyoteDuration: 80,
            jetPack: false,
            jetPackCooldown: 3000,
            jetPackFireDuration: 500,
            // Max mid-air jetpack jumps per flight (reset on landing); null = only the cooldown limits
            jetPackMaxJumps: null,
            onGroundId: null,
            onGroundType: null,
            lastGroundId: null,
            lastGroundType: null,
            coinsCount: 0,
            splintersCount: 0,
            artifactsCount: 0,
            facing: "right",
            shooting: false,
            hacking: false,
            lastShootTime: 0,
            shootingOffsetY: -3 * S,
            shootingCrouchOffsetY: 5,
            shootingOffsetX: 48,
            shootingCrouchOffsetX: 56,
            animStartTime: 0,
            lastAnimKey: null,
            ...overrides,
        };
    },
    // Fields reset on (re)spawn: level start, checkpoint respawn, death. Excludes
    // tuning constants (speed, acceleration, jump, hitCooldown, ...) set once by player().
    playerRespawnState: ({
        x,
        y,
        h,
        w,
        life,
        maxLife,
        posture,
        weapon,
        jetPack = false,
        coinsCount = 0,
        splintersCount = 0,
        artifactsCount = 0,
    } = {}) => ({
        x,
        y,
        prevX: x,
        prevY: y,
        vx: 0,
        vy: 0,
        posture,
        h,
        w,
        life,
        maxLife,
        airborne: true,
        isHit: false,
        lastHitTime: -Infinity,
        onGroundId: null,
        onGroundType: null,
        lastGroundId: null,
        lastGroundType: null,
        coinsCount,
        splintersCount,
        artifactsCount,
        weapon,
        jetPack,
        facing: "right",
        jumpPressedByUser: false,
        shooting: false,
        hacking: false,
        lastShootTime: 0,
        jumpPressedAt: 0,
        lastGroundedAt: 0,
        jetPackReadyAt: 0,
        jetPackFireUntil: 0,
        jetPackJumpsUsed: 0,
        carryVx: 0,
        carryVxInitial: 0,
        carryStartAt: 0,
        frozenForTeleport: false,
        knockbackUntil: 0,
        movingByInput: false,
        dying: false,
        dyingStartedAt: 0,
        dead: false,
        animStartTime: 0,
        lastAnimKey: null,
    }),
    // Resolves respawn position/weapon/counters from a checkpoint (or level start
    // as fallback) and builds the full respawn state for the given player/posture.
    // maxLife, weapon and jetPack: checkpoint (state inside the level) -> loadout (state the level
    // starts with: carried over in story mode or the level's preconditions) -> defaults.
    playerRespawn: ({ player, checkpoint, loadout, levelData, posture, baseMaxLife }) => {
        const maxLife = checkpoint?.maxLife ?? loadout?.maxLife ?? baseMaxLife;
        return GameFactory.playerRespawnState({
            x: checkpoint?.x ?? levelData?.playerStart?.x ?? 0,
            y: checkpoint?.y ?? levelData?.playerStart?.y ?? 0,
            h: player.originalHeight,
            w: player.originalWidth,
            life: maxLife,
            maxLife,
            posture,
            weapon: GameFactory.weapon(checkpoint?.weaponKey ?? loadout?.weaponKey),
            jetPack: checkpoint?.jetPack ?? loadout?.jetPack ?? false,
            coinsCount: checkpoint?.coinsCount ?? 0,
            splintersCount: checkpoint?.splintersCount ?? 0,
            artifactsCount: checkpoint?.artifactsCount ?? 0,
        });
    },
    solid: ({ id, x, y, w, h, layout = "ground", color, overhangOnTop = false } = {}) => ({
        id,
        x,
        y,
        w,
        h,
        type: "solid",
        layout,
        ...(color !== undefined && { color }),
        ...(overhangOnTop && { overhangOnTop }),
    }),
    // Behaves like a solid, but slows the player down and lowers their jump.
    underWater: ({
        id,
        x,
        y,
        w,
        h,
        layout = "ground",
        color,
        speedMultiplier = 0.35,
        jumpMultiplier = 0.65,
    } = {}) => ({
        id,
        x,
        y,
        w,
        h,
        type: "solid",
        layout,
        ...(color !== undefined && { color }),
        speedMultiplier,
        jumpMultiplier,
    }),
    ice: ({
        id,
        x,
        y,
        w,
        h,
        layout = "ice",
        acceleration = 0.075,
        deceleration = 0.05,
        airAcceleration = 0.2,
        airDeceleration = 0.15,
        color,
    } = {}) => ({
        id,
        x,
        y,
        w,
        h,
        type: "solid",
        acceleration,
        deceleration,
        airAcceleration,
        airDeceleration,
        layout,
        ...(color !== undefined && { color }),
    }),
    oneDirectionIce: ({
        id,
        x,
        y,
        w,
        h,
        layout = "iceOneDirection",
        acceleration = 0.05,
        deceleration = 0.025,
        airAcceleration = 0.15,
        airDeceleration = 0.075,
        color,
    } = {}) => ({
        id,
        x,
        y,
        w,
        h,
        type: "oneDirection",
        acceleration,
        deceleration,
        airAcceleration,
        airDeceleration,
        layout,
        ...(color !== undefined && { color }),
    }),
    oneDirection: ({ id, x, y, w, h, layout = "boardOneDirection", ...rest } = {}) => ({
        id,
        x,
        y,
        w,
        h,
        type: "oneDirection",
        layout,
        ...rest,
    }),
    cracks: ({ id, x, y, w, h, layout = "cracks", group = null, overhangOnTop = false } = {}) => ({
        id,
        x,
        y,
        w,
        h,
        type: "solid",
        layout,
        group,
        ...(overhangOnTop && { overhangOnTop }),
    }),
    // A platform that is only "real" while active (solid by default, or e.g. "oneDirection").
    // Activation is driven by a hack panel (see HackPanelController), which lists the platform
    // ids it controls.
    // recoilX/recoilY: knockback applied to the player when the platform appears inside them
    // (same values as the default enemies).
    // boostSpeed: only used by type "booster" (launch speed, same as GameFactory.booster).
    temporaryPlatform: ({
        active = false,
        type = "solid",
        layout = "boardTemporary",
        recoilX = 12,
        recoilY = 12,
        boostSpeed = 20,
        ...rest
    } = {}) => ({
        ...GameFactory.solid({ layout, ...rest }),
        type,
        active,
        recoilX,
        recoilY,
        ...(type === "booster" && { boostSpeed }),
    }),
    booster: ({ id, x, y, w, h, boostSpeed = 20 } = {}) => ({
        id,
        x,
        y,
        w,
        h,
        elasticity: 0,
        type: "booster",
        layout: "booster",
        boostSpeed,
    }),
    elevator: ({
        id,
        startX,
        startY,
        w,
        h,
        targetX,
        targetY,
        speed,
        waitTime,
        layout = "bridgePink001",
        triggered = false,
        fastOutsideCamera = true,
    } = {}) => {
        const dx = targetX - startX;
        const dy = targetY - startY;
        const length = Math.hypot(dx, dy);
        return {
            id,
            x: startX,
            y: startY,
            w,
            h,
            startX,
            startY,
            targetX,
            targetY,
            dirX: dx / length,
            dirY: dy / length,
            //the range that makes sense is 2-8
            speed,
            direction: 1,
            waitTime,
            idleUntil: 0,
            triggered,
            fastOutsideCamera,
            type: "elevator",
            layout,
        };
    },
    enemy: ({ id, startX, targetX, startY, targetY, speed = 1.5, health = 15, ...rest } = {}) => {
        const dx = targetX - startX;
        const dy = targetY - startY;
        const length = Math.hypot(dx, dy);

        return {
            id,
            startX,
            targetX,
            x: startX,
            startY,
            targetY,
            y: startY,
            prevX: startX,
            prevY: startY,
            dirX: dx / length,
            dirY: dy / length,
            speed,
            direction: 1,
            vx: speed,
            health,
            recoilX: 12,
            recoilY: 12,
            isDamaged: false,
            dying: false,
            dyingStartedAtMs: null,
            dyingDurationMs: 1000,
            dead: false,
            damage: 1,
            damageTime: 0,
            wasCollidingWithPlayer: false,
            collidingWithPlayerThisFrame: false,
            mainColor: "#e84855",
            secondaryColor: "#f7b32b",
            ...rest,
        };
    },
    slime: (args = {}) => {
        const w = 112;
        const h = 168;
        const { startX, targetX, startY, targetY } = args;
        const goingLeft = startX > targetX;
        const goingRight = targetX > startX;
        const goingUp = startY > targetY;
        const goingDown = targetY > startY;
        return {
            ...GameFactory.enemy({
                ...args,
                startX: goingLeft ? startX - w : startX,
                targetX: goingRight ? targetX - w : targetX,
                startY: goingUp ? startY - h : startY,
                targetY: goingDown ? targetY - h : targetY,
            }),
            ...(goingLeft || goingUp ? { direction: -1 } : {}),
            sprite: "slime",
            w,
            h,
            offsetX: 8,
        };
    },
    evilEye: (args = {}) => {
        const w = 80;
        const h = 96;
        const { startX, targetX, startY, targetY } = args;
        const goingLeft = startX > targetX;
        const goingRight = targetX > startX;
        const goingUp = startY > targetY;
        const goingDown = targetY > startY;
        return {
            ...GameFactory.enemy({
                ...args,
                startX: goingLeft ? startX - w : startX,
                targetX: goingRight ? targetX - w : targetX,
                startY: goingUp ? startY - h : startY,
                targetY: goingDown ? targetY - h : targetY,
            }),
            ...(goingLeft || goingUp ? { direction: -1 } : {}),
            sprite: "evilEye",
            w,
            h,
            offsetX: 20,
            offsetY: 44,
        };
    },
    // Slow ground walker (cannot fly), so its default speed is lower than other enemies'.
    sludge: ({ speed = 1, ...args } = {}) => {
        const w = 80;
        const h = 88;
        const { startX, targetX, startY, targetY } = args;
        const goingLeft = startX > targetX;
        const goingRight = targetX > startX;
        const goingUp = startY > targetY;
        const goingDown = targetY > startY;
        return {
            ...GameFactory.enemy({
                ...args,
                speed,
                startX: goingLeft ? startX - w : startX,
                targetX: goingRight ? targetX - w : targetX,
                startY: goingUp ? startY - h : startY,
                targetY: goingDown ? targetY - h : targetY,
            }),
            ...(goingLeft || goingUp ? { direction: -1 } : {}),
            sprite: "sludge",
            w,
            h,
        };
    },
    // The gate sprite lives in tilesets-2.png (144x144 px source crop = 9x9 grid tiles).
    // `stoneFill` and `trigger` are rects in source pixels, relative to the crop:
    // stoneFill is painted black over the stone slab inside the gate (see ExitRenderers.js),
    // trigger is the doorway where the player activates the exit.
    exit: ({
        id,
        x,
        y,
        w = 144 * GameFactory.SCALE,
        h = 144 * GameFactory.SCALE,
        ...rest
    } = {}) => ({
        id,
        x,
        y,
        w,
        h,
        cordX: 201,
        cordY: 32,
        url: "textures/tilesets-2.png",
        stoneFill: { x: 39, y: 70, w: 64, h: 67 },
        trigger: { x: 39, y: 32, w: 64, h: 112 },
        ...rest,
    }),
    message: ({
        id,
        x,
        y,
        w,
        h,
        offsetX = 0,
        offsetY = 0,
        title,
        lines,
        relatedTo = "viewPort",
        strategy = "single",
        displayTime = 5000,
        delay = 0,
        skippable = true,
    } = {}) => ({
        id,
        x,
        y,
        w,
        h,
        offsetX,
        offsetY,
        ...(title !== undefined && { title: toMessageText(title) }),
        lines: (lines ?? []).map(toMessageText),
        relatedTo,
        strategy,
        ...(displayTime !== undefined && { displayTime }),
        ...(delay > 0 && { delay }),
        ...(!skippable && { skippable }),
        shown: false,
    }),
    collectible: ({ id, x, y, ...rest } = {}) => ({
        id,
        x,
        y,
        w: 32,
        h: 32,
        collected: false,
        ...rest,
    }),
    artifact: ({
        id,
        x,
        y,
        url = "textures/icons.png",
        cordX = 0,
        cordY = 0,
        message,
        ...rest
    } = {}) => {
        const base = GameFactory.collectible({
            id,
            x,
            y,
            w: 64,
            h: 64,
            url,
            cordX: cordX * 16,
            cordY: cordY * 16,
            ...rest,
        });
        if (message && typeof message === "object") {
            const {
                offsetX = 0,
                offsetY = 0,
                title,
                lines,
                displayTime = 7000,
                skippable,
            } = message;
            base.message = GameFactory.message({
                id: `artifact-${id}-msg`,
                x,
                y,
                w: 64,
                h: 64,
                offsetX,
                offsetY,
                ...(title !== undefined && { title }),
                lines,
                relatedTo: "viewPort",
                strategy: "single",
                displayTime,
                delay: 0,
                skippable,
            });
        }
        return base;
    },
    // Returns a fresh copy (so a player's weapon never shares state with the registry) tagged
    // with its key, which is the only thing saved. An unknown key falls back to the basic weapon.
    weapon: (key) => {
        const validKey = key in WEAPONS ? key : "basic";
        return { ...structuredClone(WEAPONS[validKey]), key: validKey };
    },
    cannon: ({ id, x, y, targetY, ...rest } = {}) => ({
        id,
        x,
        y,
        w: 32 * GameFactory.SCALE,
        h: 32 * GameFactory.SCALE,
        targetY,
        color: "#35fffd",
        speed: 12,
        shootFrequency: 2000,
        delay: 0,
        lastShootTime: 0,
        ammo: {
            vx: 0,
            vy: 0,
            w: 12,
            h: 12,
            damage: 1,
            recoilX: 0,
            recoilY: 8,
        },
        ...rest,
    }),
    rowOfCollectibles: ({ startId, count, startX, y, gap } = {}) =>
        Array.from({ length: count }, (_, i) =>
            GameFactory.collectible({
                id: startId + i,
                x: startX + i * gap,
                y,
            })
        ),
    columnOfCollectibles: ({ startId, count, x, startY, gap } = {}) =>
        Array.from({ length: count }, (_, i) =>
            GameFactory.collectible({
                id: startId + i,
                x,
                y: startY + i * gap,
            })
        ),
    rowOfSpikes: ({ startId, count, startX, y, position = "down", damage = 1 } = {}) => {
        return Array.from({ length: count }, (_, i) => {
            const firstItemAdditionalMargin = i === 0 ? 12 : 0;
            const lastItemAdditionalMargin = i === count - 1 ? 12 : 0;
            const spikeW = 16 * GameFactory.SCALE;
            const variant = (i % 2) + 1;
            const isLastUpVariant2 = position === "up" && i === count - 1 && variant === 2;
            const extraOffsetX = isLastUpVariant2 ? -lastItemAdditionalMargin : 0;
            return GameFactory.spike({
                id: startId + i,
                x: startX + i * spikeW + firstItemAdditionalMargin,
                y,
                variant,
                position,
                damage,
                w: spikeW - firstItemAdditionalMargin - lastItemAdditionalMargin,
                offsetX: -firstItemAdditionalMargin + extraOffsetX,
            });
        });
    },
    spike: ({
        id,
        x,
        y,
        variant = 1,
        position = "down",
        damage = 1,
        recoilX = 6,
        recoilY = 12,
        w = 16 * GameFactory.SCALE,
        h = 16 * GameFactory.SCALE,
        offsetX = 0,
        offsetY = -4,
    } = {}) => ({
        id,
        x,
        y: position === "up" ? y : y + 12,
        w,
        h: position === "up" ? h - 24 : h - 12,
        variant,
        position,
        damage,
        recoilX,
        recoilY: position === "down" ? recoilY : 0,
        type: "spike",
        offsetX,
        offsetY,
    }),
    teleport: ({ x, y, delay, frozenDelay, ...rest } = {}) => ({
        x,
        y,
        url: "textures/tilesets.png",
        cordX: 64,
        cordY: 192,
        w: 32 * GameFactory.SCALE,
        h: 68 * GameFactory.SCALE,
        delay,
        frozenDelay,
        ...rest,
    }),
    // hackDuration: ms the player must hold the key; activationDuration: ms the hack effect lasts;
    // platformIds: ids of the platforms it controls.
    // mode "activate": linked platforms are turned on for activationDuration (amber -> green).
    // mode "deactivate": linked platforms (active in the level data) are turned off for
    // activationDuration and then restored; screen colors are inverted (green -> amber).
    // hackProgress (0..1 fill) and activeRatio (1..0 remaining) are runtime state for the screens.
    hackPanel: ({
        id,
        x,
        y,
        mode = "activate",
        hackDuration = 3000,
        activationDuration = 5000,
        platformIds = [],
        ...rest
    } = {}) => {
        const w = 28 * GameFactory.SCALE;
        const h = 36 * GameFactory.SCALE;
        const isDeactivate = mode === "deactivate";
        const amber = "#ffbf00";
        const green = "#39ff6a";
        return {
            id,
            x,
            y,
            url: "textures/tilesets.png",
            cordX: 336,
            cordY: 356,
            w,
            h,
            mode,
            hackDuration,
            activationDuration,
            platformIds,
            active: false,
            hackStartedAt: null,
            activeUntil: null,
            hackProgress: 0,
            activeRatio: 0,
            // Screen rects in unscaled sprite pixels (inside the lighter left/top border).
            statusScreen: { x: 3, y: 3, w: 7, h: 8 },
            progressScreen: { x: 13, y: 3, w: 7, h: 8 },
            // Three lights on the right side and six bars below the screens; lit while the
            // player overlaps the panel.
            indicatorLights: [
                // { x: 22, y: 3, w: 2, h: 2 },
                // { x: 22, y: 6, w: 2, h: 2 },
                // { x: 22, y: 9, w: 2, h: 2 },
                // { x: 2, y: 12, w: 2, h: 4 },
                // { x: 5, y: 12, w: 2, h: 4 },
                // { x: 8, y: 12, w: 2, h: 4 },
                { x: 12, y: 12, w: 2, h: 4 },
                { x: 15, y: 12, w: 2, h: 4 },
                { x: 18, y: 12, w: 2, h: 4 },
            ],
            indicatorColor: "#dfb7c1",
            playerInZone: false,
            idleColor: isDeactivate ? green : amber,
            hackingColor: isDeactivate ? green : amber,
            onColor: isDeactivate ? amber : green,
            barColor: isDeactivate ? amber : green,
            blinkMs: 500,
            ...rest,
        };
    },
    checkpoint: ({ id, x, y, w, h, reached = false } = {}) => ({
        id,
        x,
        y,
        w,
        h,
        reached,
    }),
    // Screen-space backdrop: tiled image layers scrolled by camera X (parallaxX = scroll factor).
    background: ({ color = "#000", layers = [] } = {}) => ({ color, layers }),
    backgroundLayer: ({ image, parallaxX }) => ({ image, parallaxX }),
    backgrounds: {
        planetForest: () =>
            GameFactory.background({
                layers: [
                    GameFactory.backgroundLayer({
                        image: "textures/background/planet-forest/background.png",
                        parallaxX: 0.01,
                    }),
                    GameFactory.backgroundLayer({
                        image: "textures/background/planet-forest/middleground.png",
                        parallaxX: 0.04,
                    }),
                ],
            }),
        planetDesert: () =>
            GameFactory.background({
                layers: [
                    GameFactory.backgroundLayer({
                        image: "textures/background/desert/sky.png",
                        parallaxX: 0.01,
                    }),
                    GameFactory.backgroundLayer({
                        image: "textures/background/desert/back.png",
                        parallaxX: 0.04,
                    }),
                ],
            }),
        planetStars: () =>
            GameFactory.background({
                layers: [
                    GameFactory.backgroundLayer({
                        image: "textures/background/space-001/bg-back.png",
                        parallaxX: 0.01,
                    }),
                    GameFactory.backgroundLayer({
                        image: "textures/background/space-001/bg-stars.png",
                        parallaxX: 0.04,
                    }),
                    GameFactory.backgroundLayer({
                        image: "textures/background/space-001/bg-planet.png",
                        parallaxX: 0.12,
                    }),
                ],
            }),
    },

    environment: {
        checkpointBack: ({ x, y, ...rest } = {}) => ({
            x,
            y,
            url: "textures/tilesets.png",
            cordX: 0,
            cordY: 260,
            w: 16 * GameFactory.SCALE,
            h: 48 * GameFactory.SCALE,
            ...rest,
        }),
        checkpointFront: ({ x, y, ...rest } = {}) => ({
            x,
            y,
            url: "textures/tilesets.png",
            cordX: 16,
            cordY: 260,
            w: 16 * GameFactory.SCALE,
            h: 48 * GameFactory.SCALE,
            ...rest,
        }),
        terminalDirection: ({ x, y, direction = "up", ...rest } = {}) => ({
            x,
            y,
            url: "textures/tilesets.png",
            cordX: 288,
            cordY: 192,
            w: 24 * GameFactory.SCALE,
            h: 28 * GameFactory.SCALE,
            direction,
            ...rest,
        }),
        terminal: ({ x, y, ...rest } = {}) =>
            GameFactory.environment.terminalDirection({ x, y, ...rest }),
        // Purely visual platform tiles (no collision). Used in foregroundItems to cover
        // things such as an elevator with a platform look.
        groundCover: ({ x, y, w, h, layout = "groundTopCap" } = {}) => ({
            x,
            y,
            w,
            h,
            layout,
        }),
        mushroom: ({ x, y, ...rest } = {}) => ({
            x,
            y,
            url: "textures/all-props.png",
            cordX: 272,
            cordY: 118,
            w: 36 * GameFactory.SCALE,
            h: 28 * GameFactory.SCALE,
            ...rest,
        }),
        mushroomBig: ({ x, y, ...rest } = {}) => ({
            x,
            y,
            url: "textures/all-props.png",
            cordX: 191,
            cordY: 66,
            w: 59 * GameFactory.SCALE,
            h: 78 * GameFactory.SCALE,
            ...rest,
        }),
        mushroom002: ({ x, y, ...rest } = {}) => ({
            x,
            y,
            url: "textures/all-props.png",
            cordX: 322,
            cordY: 93,
            w: 27 * GameFactory.SCALE,
            h: 52 * GameFactory.SCALE,
            ...rest,
        }),
        hills001: ({ x, y, ...rest } = {}) => ({
            x,
            y,
            url: "textures/hills.png",
            cordX: 61,
            cordY: 92,
            w: 135 * GameFactory.SCALE,
            h: 148 * GameFactory.SCALE,
            ...rest,
        }),
        plant001: ({ x, y, ...rest } = {}) => ({
            x,
            y,
            url: "textures/tilesets.png",
            cordX: 48,
            cordY: 98,
            w: 32 * GameFactory.SCALE,
            h: 30 * GameFactory.SCALE,
            ...rest,
        }),
        plant002: ({ x, y, ...rest } = {}) => ({
            x,
            y,
            url: "textures/tilesets.png",
            cordX: 16,
            cordY: 100,
            w: 32 * GameFactory.SCALE,
            h: 32 * GameFactory.SCALE,
            ...rest,
        }),
        plant003: ({ x, y, ...rest } = {}) => ({
            x,
            y,
            url: "textures/tilesets.png",
            cordX: 96,
            cordY: 105,
            w: 16 * GameFactory.SCALE,
            h: 23 * GameFactory.SCALE,
            ...rest,
        }),
        plant004: ({ x, y, ...rest } = {}) => ({
            x,
            y,
            url: "textures/tilesets.png",
            cordX: 128,
            cordY: 104,
            w: 16 * GameFactory.SCALE,
            h: 24 * GameFactory.SCALE,
            ...rest,
        }),
        // Pixel units: a row of tiles alternating plant003 / plant004 (starting with plant003);
        // w is the row width in pixels. Returns an array, spread it into the items list.
        grass: ({ x, y, w = GameFactory.GRID, ...rest } = {}) =>
            Array.from({ length: Math.floor(w / GameFactory.GRID) }, (_, i) =>
                i % 2 === 0
                    ? GameFactory.environment.plant003({ x: x + i * GameFactory.GRID, y, ...rest })
                    : GameFactory.environment.plant004({ x: x + i * GameFactory.GRID, y, ...rest })
            ),
        plant005: ({ x, y, ...rest } = {}) => ({
            x,
            y,
            url: "textures/all-props.png",
            cordX: 366,
            cordY: 112,
            w: 32 * GameFactory.SCALE,
            h: 32 * GameFactory.SCALE,
            ...rest,
        }),
        plant006: ({ x, y, ...rest } = {}) => ({
            x,
            y,
            url: "textures/all-props.png",
            cordX: 446,
            cordY: 112,
            w: 32 * GameFactory.SCALE,
            h: 32 * GameFactory.SCALE,
            ...rest,
        }),
        plant007: ({ x, y, ...rest } = {}) => ({
            x,
            y,
            url: "textures/tilesets.png",
            cordX: 128,
            cordY: 260,
            w: 36 * GameFactory.SCALE,
            h: 32 * GameFactory.SCALE,
            ...rest,
        }),
        plant008: ({ x, y, ...rest } = {}) => ({
            x,
            y,
            url: "textures/tilesets.png",
            cordX: 176,
            cordY: 260,
            w: 25 * GameFactory.SCALE,
            h: 18 * GameFactory.SCALE,
            ...rest,
        }),
        plant009: ({ x, y, ...rest } = {}) => ({
            x,
            y,
            url: "textures/tilesets.png",
            cordX: 384,
            cordY: 294,
            w: 52 * GameFactory.SCALE,
            h: 50 * GameFactory.SCALE,
            ...rest,
        }),
        wallPlant001: ({ x, y, ...rest } = {}) => ({
            x,
            y,
            url: "textures/tilesets.png",
            cordX: 130,
            cordY: 48,
            w: 16 * GameFactory.SCALE,
            h: 27 * GameFactory.SCALE,
            ...rest,
        }),
        plate001: ({ x, y, ...rest } = {}) => ({
            x,
            y,
            url: "textures/tilesets.png",
            cordX: 160,
            cordY: 107,
            w: 32 * GameFactory.SCALE,
            h: 21 * GameFactory.SCALE,
            ...rest,
        }),
        flower001: ({ x, y, ...rest } = {}) => ({
            x,
            y,
            url: "textures/props.png",
            cordX: 45,
            cordY: 16,
            w: 32 * GameFactory.SCALE,
            h: 46 * GameFactory.SCALE,
            ...rest,
        }),
        flower002: ({ x, y, ...rest } = {}) => ({
            x,
            y,
            url: "textures/props.png",
            cordX: 4,
            cordY: 32,
            w: 32 * GameFactory.SCALE,
            h: 32 * GameFactory.SCALE,
            ...rest,
        }),
        rock001: ({ x, y, ...rest } = {}) => ({
            x,
            y,
            url: "textures/props.png",
            cordX: 97,
            cordY: 107,
            w: 42 * GameFactory.SCALE,
            h: 37 * GameFactory.SCALE,
            ...rest,
        }),
        // Optional scrollText: text scrolling right to left on the banner screen (BannerTextRenderer).
        banner001: ({ x, y, ...rest } = {}) => ({
            x,
            y,
            url: "textures/tilesets.png",
            cordX: 384,
            cordY: 356,
            w: 43 * GameFactory.SCALE,
            h: 24 * GameFactory.SCALE,
            ...rest,
        }),
        computer001: ({ x, y, ...rest } = {}) => ({
            x,
            y,
            url: "textures/tilesets.png",
            cordX: 464,
            cordY: 48,
            w: 18 * GameFactory.SCALE,
            h: 18 * GameFactory.SCALE,
            ...rest,
        }),
        computer002: ({ x, y, ...rest } = {}) => ({
            x,
            y,
            url: "textures/tilesets.png",
            cordX: 432,
            cordY: 436,
            w: 44 * GameFactory.SCALE,
            h: 36 * GameFactory.SCALE,
            ...rest,
        }),
        elevatorPanel: ({ x, y, ...rest } = {}) => ({
            x,
            y,
            url: "textures/tilesets.png",
            cordX: 176,
            cordY: 190,
            w: 16 * GameFactory.SCALE,
            h: 48 * GameFactory.SCALE,
            ...rest,
        }),
        pipes001: ({ x, y, ...rest } = {}) => ({
            x,
            y,
            url: "textures/tilesets.png",
            cordX: 384,
            cordY: 112,
            w: 64 * GameFactory.SCALE,
            h: 32 * GameFactory.SCALE,
            ...rest,
        }),
        wallClean: ({ x, y, w = 16, h = 16, ...rest } = {}) => ({
            x,
            y,
            w: w * GameFactory.SCALE,
            h: h * GameFactory.SCALE,
            solidFill: "#3b1158",
            ...rest,
        }),
        wallSharpLeftTop: ({ x, y, ...rest } = {}) => ({
            x,
            y,
            url: "textures/walls.png",
            cordX: 16,
            cordY: 64,
            w: 32 * GameFactory.SCALE,
            h: 16 * GameFactory.SCALE,
            ...rest,
        }),
        wallSharpLeft: ({ x, y, ...rest } = {}) => ({
            x,
            y,
            url: "textures/walls.png",
            cordX: 16,
            cordY: 80,
            w: 32 * GameFactory.SCALE,
            h: 16 * GameFactory.SCALE,
            ...rest,
        }),
        wallSharpLeftBottom: ({ x, y, ...rest } = {}) => ({
            x,
            y,
            url: "textures/walls.png",
            cordX: 16,
            cordY: 96,
            w: 32 * GameFactory.SCALE,
            h: 16 * GameFactory.SCALE,
            ...rest,
        }),
        wallSharpRightTop: ({ x, y, ...rest } = {}) => ({
            x,
            y,
            url: "textures/walls.png",
            cordX: 112,
            cordY: 64,
            w: 32 * GameFactory.SCALE,
            h: 16 * GameFactory.SCALE,
            ...rest,
        }),
        wallSharpRight: ({ x, y, ...rest } = {}) => ({
            x,
            y,
            url: "textures/walls.png",
            cordX: 112,
            cordY: 80,
            w: 32 * GameFactory.SCALE,
            h: 16 * GameFactory.SCALE,
            ...rest,
        }),
        wallBrickLeft: ({ x, y, ...rest } = {}) => ({
            x,
            y,
            url: "textures/tilesets.png",
            cordX: 9,
            cordY: 356,
            w: 55 * GameFactory.SCALE,
            h: 64 * GameFactory.SCALE,
            ...rest,
        }),
        wallBrickRight: ({ x, y, ...rest } = {}) => ({
            x,
            y,
            url: "textures/tilesets.png",
            cordX: 112,
            cordY: 356,
            w: 55 * GameFactory.SCALE,
            h: 64 * GameFactory.SCALE,
            ...rest,
        }),
        wallBrickVerticalPattern: ({ x, y, ...rest } = {}) => ({
            x,
            y,
            url: "textures/tilesets.png",
            cordX: 80,
            cordY: 372,
            w: 16 * GameFactory.SCALE,
            h: 64 * GameFactory.SCALE,
            ...rest,
        }),
        wallBrickLeftSquare: ({ x, y, ...rest } = {}) => ({
            x,
            y,
            url: "textures/tilesets.png",
            cordX: 16,
            cordY: 411,
            w: 48 * GameFactory.SCALE,
            h: 24 * GameFactory.SCALE,
            ...rest,
        }),
        wallBrickRightSquare: ({ x, y, ...rest } = {}) => ({
            x,
            y,
            url: "textures/tilesets.png",
            cordX: 112,
            cordY: 411,
            w: 48 * GameFactory.SCALE,
            h: 24 * GameFactory.SCALE,
            ...rest,
        }),
        wallSharpRightBottom: ({ x, y, ...rest } = {}) => ({
            x,
            y,
            url: "textures/walls.png",
            cordX: 112,
            cordY: 96,
            w: 32 * GameFactory.SCALE,
            h: 16 * GameFactory.SCALE,
            ...rest,
        }),
        wallSharpHole: ({ x, y, ...rest } = {}) => ({
            x,
            y,
            url: "textures/walls.png",
            cordX: 64,
            cordY: 64,
            w: 32 * GameFactory.SCALE,
            h: 64 * GameFactory.SCALE,
            ...rest,
        }),
        wallInside: ({ x, y, ...rest } = {}) => ({
            x,
            y,
            url: "textures/tilesets.png",
            cordX: 222,
            cordY: 144,
            w: 16 * GameFactory.SCALE,
            h: 16 * GameFactory.SCALE,
            ...rest,
        }),
        wallPipe: ({ x, y, ...rest } = {}) => ({
            x,
            y,
            url: "textures/tilesets.png",
            cordX: 336,
            cordY: 192,
            w: 32 * GameFactory.SCALE,
            h: 32 * GameFactory.SCALE,
            ...rest,
        }),
        electronics: ({ x, y, ...rest } = {}) => ({
            x,
            y,
            url: "textures/tilesets.png",
            cordX: 96,
            cordY: 294,
            w: 32 * GameFactory.SCALE,
            h: 16 * GameFactory.SCALE,
            ...rest,
        }),
        electronic001: ({ x, y, ...rest } = {}) => ({
            x,
            y,
            url: "textures/tilesets.png",
            cordX: 96,
            cordY: 294,
            w: 16 * GameFactory.SCALE,
            h: 16 * GameFactory.SCALE,
            ...rest,
        }),
        electronic002: ({ x, y, ...rest } = {}) => ({
            x,
            y,
            url: "textures/tilesets.png",
            cordX: 112,
            cordY: 294,
            w: 16 * GameFactory.SCALE,
            h: 16 * GameFactory.SCALE,
            ...rest,
        }),
        electronic003: ({ x, y, ...rest } = {}) => ({
            x,
            y,
            url: "textures/tilesets.png",
            cordX: 64,
            cordY: 294,
            w: 16 * GameFactory.SCALE,
            h: 16 * GameFactory.SCALE,
            ...rest,
        }),
        water: ({ x, y, ...rest } = {}) => ({
            x,
            y,
            url: "textures/tilesets.png",
            cordX: 352,
            cordY: 48,
            w: 16 * GameFactory.SCALE,
            h: 16 * GameFactory.SCALE,
            opacity: 0.75,
            wave: true,
            ...rest,
        }),
        poolEdgeLeft: ({ x, y, ...rest } = {}) => ({
            x,
            y,
            url: "textures/tilesets.png",
            cordX: 288,
            cordY: 260,
            w: 16 * GameFactory.SCALE,
            h: 32 * GameFactory.SCALE,
            ...rest,
        }),
        poolEdgeRight: ({ x, y, ...rest } = {}) => ({
            x,
            y,
            url: "textures/tilesets.png",
            cordX: 336,
            cordY: 260,
            w: 16 * GameFactory.SCALE,
            h: 32 * GameFactory.SCALE,
            ...rest,
        }),
        poolGround: ({ x, y, ...rest } = {}) => ({
            x,
            y,
            url: "textures/tilesets.png",
            cordX: 288,
            cordY: 294,
            w: 16 * GameFactory.SCALE,
            h: 12 * GameFactory.SCALE,
            ...rest,
        }),
        // Wall scrawl. Use "\n" in text for a new line. The text is centered in the w x h box
        // and may be larger than it (the box only sets the position and when it is culled).
        // fontSize is in source pixels (before SCALE); tilt is in degrees (positive leans
        // clockwise, negative the other way).
        graffiti: ({ x, y, text = "", ...rest } = {}) => ({
            x,
            y,
            w: 4 * GameFactory.GRID,
            h: GameFactory.GRID,
            text,
            fontSize: 16,
            tilt: 0,
            color: "#533794",
            opacity: 0.85,
            ...rest,
        }),
    },
    grid: {
        teleport: ({ id, x, y, targetX, targetY, ...rest } = {}) => ({
            id,
            x: x * GameFactory.GRID,
            y: y * GameFactory.GRID,
            w: 128,
            h: 256,
            targetX: targetX * GameFactory.GRID,
            targetY: targetY * GameFactory.GRID,
            delay: 200,
            frozenDelay: 650,
            platform: {
                id: _nextTeleportPlatformId++,
                x: x * GameFactory.GRID,
                y: y * GameFactory.GRID,
                w: 96,
                h: 48,
                type: "solid",
                layout: "simple",
                color: "transparent",
            },
            targetPlatform: {
                id: _nextTeleportPlatformId++,
                x: targetX * GameFactory.GRID,
                y: targetY * GameFactory.GRID,
                w: 96,
                h: 48,
                type: "solid",
                layout: "simple",
                color: "transparent",
            },
            ...rest,
        }),
        enemy: ({ id, startX, targetX, startY, targetY, speed, health, ...rest } = {}) =>
            GameFactory.enemy({
                id,
                startX: startX * GameFactory.GRID,
                targetX: targetX * GameFactory.GRID,
                startY: startY * GameFactory.GRID,
                targetY: targetY * GameFactory.GRID,
                speed,
                health,
                ...rest,
            }),
        slime: ({ id, startX, targetX, startY, targetY, speed, health, ...rest } = {}) =>
            GameFactory.slime({
                id,
                startX: startX * GameFactory.GRID,
                targetX: targetX * GameFactory.GRID,
                startY: startY * GameFactory.GRID - 40,
                targetY: targetY * GameFactory.GRID - 40,
                speed,
                health,
                ...rest,
            }),
        // Same placement as slime: startY/targetY are the tile row of a 2-tile box, feet rest on row y + 2.
        sludge: ({ id, startX, targetX, startY, targetY, speed, health, ...rest } = {}) =>
            GameFactory.sludge({
                id,
                startX: startX * GameFactory.GRID,
                targetX: targetX * GameFactory.GRID,
                startY: startY * GameFactory.GRID + 40,
                targetY: targetY * GameFactory.GRID + 40,
                speed,
                health,
                ...rest,
            }),
        evilEye: ({ id, startX, targetX, startY, targetY, speed, health, ...rest } = {}) =>
            GameFactory.evilEye({
                id,
                startX: startX * GameFactory.GRID,
                targetX: targetX * GameFactory.GRID,
                startY: startY * GameFactory.GRID,
                targetY: targetY * GameFactory.GRID,
                speed,
                health,
                ...rest,
            }),
        cannon: ({ id, x, y, targetY, ...rest } = {}) =>
            GameFactory.cannon({
                id,
                x: x * GameFactory.GRID,
                y: y * GameFactory.GRID,
                targetY: targetY * GameFactory.GRID,
                ...rest,
            }),
        exit: ({ id, x, y, ...rest } = {}) =>
            GameFactory.exit({
                id,
                x: x * GameFactory.GRID,
                y: y * GameFactory.GRID,
                ...rest,
            }),
        // With hintMessage: true the message is shown whenever the player overlaps the panel:
        // "multiple" strategy plus no displayTime (proximity track in MessageController).
        hackPanel: ({ id, x, y, hintMessage = false, message = {}, ...rest } = {}) => {
            const panel = GameFactory.hackPanel({
                id,
                x: x * GameFactory.GRID,
                y: y * GameFactory.GRID,
                ...rest,
            });
            if (!hintMessage) {
                return panel;
            }
            const {
                offsetX = 0,
                offsetY = -2,
                lines = MESSAGES.HACK_PANEL,
                relatedTo = "hitBox",
            } = message;
            panel.message = GameFactory.message({
                id: `hackPanel-${id}-msg`,
                x: panel.x,
                y: panel.y,
                w: panel.w,
                h: panel.h,
                offsetX: offsetX * GameFactory.GRID,
                offsetY: offsetY * GameFactory.GRID,
                lines,
                relatedTo,
                strategy: "multiple",
                displayTime: null,
                skippable: false,
            });
            return panel;
        },
        message: ({
            id,
            x,
            y,
            w,
            h,
            offsetX = 0,
            offsetY = 0,
            title,
            lines,
            relatedTo,
            strategy,
            displayTime,
            delay,
            skippable,
        } = {}) =>
            GameFactory.message({
                id,
                x: x * GameFactory.GRID,
                y: y * GameFactory.GRID,
                w: w * GameFactory.GRID,
                h: h * GameFactory.GRID,
                offsetX: offsetX * GameFactory.GRID,
                offsetY: offsetY * GameFactory.GRID,
                title,
                lines,
                relatedTo,
                strategy,
                displayTime,
                delay,
                skippable,
            }),
        solid: ({ id, x, y, w, h, layout = "ground", color, overhangOnTop } = {}) =>
            GameFactory.solid({
                id,
                x: x * GameFactory.GRID,
                y: y * GameFactory.GRID,
                w: w * GameFactory.GRID,
                h: h * GameFactory.GRID,
                layout,
                color,
                overhangOnTop,
            }),
        underWater: ({
            id,
            x,
            y,
            w,
            h,
            layout = "ground",
            color,
            speedMultiplier,
            jumpMultiplier,
        } = {}) =>
            GameFactory.underWater({
                id,
                x: x * GameFactory.GRID,
                y: y * GameFactory.GRID,
                w: w * GameFactory.GRID,
                h: h * GameFactory.GRID,
                layout,
                color,
                speedMultiplier,
                jumpMultiplier,
            }),
        ice: ({
            id,
            x,
            y,
            w,
            h,
            layout = "ice",
            acceleration = 0.075,
            deceleration = 0.05,
            airAcceleration = 0.2,
            airDeceleration = 0.15,
        } = {}) =>
            GameFactory.ice({
                id,
                x: x * GameFactory.GRID,
                y: y * GameFactory.GRID,
                w: w * GameFactory.GRID,
                h: h * GameFactory.GRID,
                acceleration,
                deceleration,
                airAcceleration,
                airDeceleration,
                layout,
            }),
        oneDirectionIce: ({
            id,
            x,
            y,
            w,
            h,
            layout = "iceOneDirection",
            acceleration = 0.075,
            deceleration = 0.05,
            airAcceleration = 0.2,
            airDeceleration = 0.15,
        } = {}) =>
            GameFactory.oneDirectionIce({
                id,
                x: x * GameFactory.GRID,
                y: y * GameFactory.GRID,
                w: w * GameFactory.GRID,
                h: h * GameFactory.GRID,
                acceleration,
                deceleration,
                airAcceleration,
                airDeceleration,
                layout,
            }),
        oneDirection: ({ id, x, y, w, h, layout = "boardOneDirection", ...rest } = {}) =>
            GameFactory.oneDirection({
                id,
                x: x * GameFactory.GRID,
                y: y * GameFactory.GRID,
                w: w * GameFactory.GRID,
                h: h * GameFactory.GRID,
                layout,
                ...rest,
            }),
        cracks: ({ id, x, y, w, h, layout = "cracks", group = null, overhangOnTop } = {}) =>
            GameFactory.cracks({
                id,
                x: x * GameFactory.GRID,
                y: y * GameFactory.GRID,
                w: w * GameFactory.GRID,
                h: h * GameFactory.GRID,
                layout,
                group,
                overhangOnTop,
            }),
        temporaryPlatform: ({ id, x, y, w, h, ...rest } = {}) =>
            GameFactory.temporaryPlatform({
                id,
                x: x * GameFactory.GRID,
                y: y * GameFactory.GRID,
                w: w * GameFactory.GRID,
                h: h * GameFactory.GRID,
                ...rest,
            }),
        booster: ({ id, x, y, w, h, boostSpeed = 20 } = {}) =>
            GameFactory.booster({
                id,
                x: x * GameFactory.GRID,
                y: y * GameFactory.GRID,
                w: w * GameFactory.GRID,
                h: h * GameFactory.GRID,
                boostSpeed,
            }),
        elevator: ({
            id,
            startX,
            startY,
            w,
            h,
            targetX,
            targetY,
            speed,
            waitTime,
            layout,
            triggered,
            fastOutsideCamera,
        } = {}) =>
            GameFactory.elevator({
                id,
                startX: startX * GameFactory.GRID,
                startY: startY * GameFactory.GRID,
                w: w * GameFactory.GRID,
                h: h * GameFactory.GRID,
                targetX: targetX * GameFactory.GRID,
                targetY: targetY * GameFactory.GRID,
                speed,
                waitTime,
                layout,
                triggered,
                fastOutsideCamera,
            }),
        coins: ({ id, x, y, ...rest } = {}) =>
            GameFactory.collectible({
                id,
                x: x * GameFactory.GRID + 8,
                y: y * GameFactory.GRID + 8,
                w: 48,
                h: 48,
                ...rest,
            }),
        hearts: ({ id, x, y, ...rest } = {}) =>
            GameFactory.collectible({
                id,
                x: x * GameFactory.GRID + GameFactory.GRID / 4,
                y: y * GameFactory.GRID + GameFactory.GRID / 4,
                ...rest,
            }),
        heartContainers: ({ id, x, y, ...rest } = {}) =>
            GameFactory.collectible({
                id,
                x: x * GameFactory.GRID,
                y: y * GameFactory.GRID,
                w: 64,
                h: 64,
                message: {
                    lines: MESSAGES.HEART_CONTAINER_COLLECTED,
                    relatedTo: "viewPort",
                    displayTime: 3000,
                    skippable: false,
                    icon: { type: "heart", w: 32, h: 32 },
                },
                ...rest,
            }),
        splinters: ({ id, x, y, ...rest } = {}) =>
            GameFactory.collectible({
                id,
                x: x * GameFactory.GRID + 8,
                y: y * GameFactory.GRID + 8,
                w: 48,
                h: 48,
                ...rest,
            }),
        artifact: ({ id, x, y, url, cordX, cordY, message, ...rest } = {}) =>
            GameFactory.artifact({
                id,
                x: x * GameFactory.GRID,
                y: y * GameFactory.GRID,
                url,
                cordX,
                cordY,
                ...(message && typeof message === "object"
                    ? {
                          message: {
                              ...message,
                              offsetX: (message.offsetX ?? 0) * GameFactory.GRID,
                              offsetY: (message.offsetY ?? 0) * GameFactory.GRID,
                          },
                      }
                    : message !== undefined && { message }),
                ...rest,
            }),
        // `weapon` is a key from the WEAPONS registry (e.g. "upgrade001").
        weaponUpgrades: ({ id, x, y, weapon, ...rest } = {}) =>
            GameFactory.collectible({
                id,
                x: x * GameFactory.GRID,
                y: y * GameFactory.GRID,
                w: 64,
                h: 64,
                weapon: GameFactory.weapon(weapon),
                message: {
                    lines: MESSAGES.WEAPON_UPGRADED,
                    relatedTo: "viewPort",
                    displayTime: 3000,
                    skippable: false,
                    // Weapon icon: tile (12, 3) of icons-sf.png, drawn at 3×.
                    icon: {
                        url: "textures/icons.png",
                        sx: 28 * 16,
                        sy: 11 * 16,
                        sw: 16,
                        sh: 16,
                        w: 48,
                        h: 48,
                    },
                },
                ...rest,
            }),
        // Sprite is 16 × 24 px: one tile wide, one and a half tiles tall.
        jetPacks: ({ id, x, y, ...rest } = {}) =>
            GameFactory.collectible({
                id,
                x: x * GameFactory.GRID,
                y: y * GameFactory.GRID,
                w: 64,
                h: 96,
                message: {
                    lines: MESSAGES.JETPACK_COLLECTED,
                    relatedTo: "viewPort",
                    displayTime: 10000,
                    skippable: false,
                    // Jetpack sprite with flame (24 × 36 px) drawn at 2× next to the text.
                    icon: {
                        url: "textures/tilesets.png",
                        sx: 176,
                        sy: 354,
                        sw: 24,
                        sh: 36,
                        w: 48,
                        h: 72,
                    },
                },
                ...rest,
            }),
        rowOfCollectibles: ({ startId, count, x, y, gap = 1 } = {}) =>
            GameFactory.rowOfCollectibles({
                startId,
                count,
                startX: x * GameFactory.GRID + 8,
                y: y * GameFactory.GRID + 8,
                gap: gap * GameFactory.GRID,
            }).map((c) => ({ ...c, w: 48, h: 48 })),
        columnOfCollectibles: ({ startId, count, x, y, gap = 1 } = {}) =>
            GameFactory.columnOfCollectibles({
                startId,
                count,
                x: x * GameFactory.GRID + 8,
                startY: y * GameFactory.GRID + 8,
                gap: gap * GameFactory.GRID,
            }).map((c) => ({ ...c, w: 48, h: 48 })),
        // Block of w × h collectibles filled row by row (left to right, top to bottom);
        // ids go from startId to startId + w * h - 1.
        // Returns an array: spread it into the list, e.g. ...rectOfCollectibles({ startId: 1, x: 10, y: 20, w: 4, h: 2 }).
        rectOfCollectibles: ({ startId, x, y, w, h, gap = 1 } = {}) =>
            Array.from({ length: h }, (_, row) =>
                GameFactory.grid.rowOfCollectibles({
                    startId: startId + row * w,
                    count: w,
                    x,
                    y: y + row * gap,
                    gap,
                })
            ).flat(),
        rowOfSpikes: ({ startId, count, x, y, position = "down", damage = 1 } = {}) =>
            GameFactory.rowOfSpikes({
                startId,
                count,
                startX: x * GameFactory.GRID,
                y: y * GameFactory.GRID,
                position,
                damage,
            }),
        spike: ({
            id,
            x,
            y,
            variant = 1,
            position = "down",
            damage = 1,
            offsetX = 0,
            offsetY = 0,
        } = {}) =>
            GameFactory.spike({
                id,
                x: x * GameFactory.GRID,
                y: y * GameFactory.GRID,
                variant,
                position,
                damage,
                offsetX,
                offsetY,
            }),
        checkpoint: ({ id, x, y, w, h, reached = false, message = {} } = {}) => {
            const cp = {
                ...GameFactory.checkpoint({
                    id,
                    x: x * GameFactory.GRID,
                    y: y * GameFactory.GRID,
                    w: w * GameFactory.GRID,
                    h: h * GameFactory.GRID,
                    reached,
                }),
                back: GameFactory.environment.checkpointBack({
                    x: x * GameFactory.GRID - 6 * GameFactory.SCALE,
                    y: y * GameFactory.GRID,
                }),
                front: GameFactory.environment.checkpointFront({
                    x: x * GameFactory.GRID,
                    y: y * GameFactory.GRID,
                }),
                platform: {
                    id: _nextCheckpointPlatformId++,
                    x: x * GameFactory.GRID,
                    y: y * GameFactory.GRID,
                    w: 30,
                    h: 3,
                    type: "solid",
                    layout: "simple",
                    color: "#bd067b",
                },
            };
            if (message !== undefined) {
                const {
                    offsetX = 0,
                    offsetY = -2,
                    lines = MESSAGES.CHECKPOINT,
                    relatedTo = "hitBox",
                    strategy = "single",
                    displayTime = 3000,
                } = message;
                cp.message = GameFactory.message({
                    id: `checkpoint-${id}-msg`,
                    x: x * GameFactory.GRID,
                    y: y * GameFactory.GRID,
                    w: w * GameFactory.GRID,
                    h: h * GameFactory.GRID,
                    offsetX: offsetX * GameFactory.GRID,
                    offsetY: offsetY * GameFactory.GRID,
                    lines,
                    relatedTo,
                    strategy,
                    displayTime,
                    skippable: false,
                });
            }
            return cp;
        },
        // x/y is the top-left corner of the left edge; w is the total width in tiles (edges included).
        // The pool body is a solid color by default (renderer fallback); pass a tile layout (e.g. "groundOnlyBottomClean") to texture it.
        pool: ({ id, x, y, w, h = 1, layout = "simple", color } = {}) => ({
            id,
            // Area where the player counts as "in water" (world px); used for splash effects
            waterZone: {
                x: (x + 1) * GameFactory.GRID,
                y: y * GameFactory.GRID,
                w: (w - 2) * GameFactory.GRID,
                h: GameFactory.GRID,
            },
            foreground: [
                GameFactory.grid.environment.poolEdgeLeft({ x, y }),
                GameFactory.grid.environment.poolEdgeRight({ x: x + w - 1, y }),
                // Water first: the pool floor must cover the lower edge of the moving wave
                GameFactory.grid.environment.water({ x: x + 1, y, w: w - 2 }),
                GameFactory.grid.environment.poolGround({ x: x + 1, y: y + 1, w: w - 2 }),
            ],
            platforms: [
                GameFactory.grid.underWater({
                    id: _nextPoolPlatformId++,
                    x,
                    y: y + 1,
                    w,
                    h,
                    layout,
                    color,
                }),
                // Edge collision boxes; hidden behind the edge textures
                GameFactory.grid.solid({
                    id: _nextPoolPlatformId++,
                    x,
                    y,
                    w: 1,
                    h: 2,
                    layout: "simple",
                }),
                GameFactory.grid.solid({
                    id: _nextPoolPlatformId++,
                    x: x + w - 1,
                    y,
                    w: 1,
                    h: 2,
                    layout: "simple",
                }),
            ],
        }),
        environment: {
            teleport: ({ x, y, ...rest } = {}) =>
                GameFactory.teleport({
                    x: x * GameFactory.GRID,
                    y: y * GameFactory.GRID,
                    ...rest,
                }),
            checkpointBack: ({ x, y, ...rest } = {}) =>
                GameFactory.environment.checkpointBack({
                    x: x * GameFactory.GRID - 6 * GameFactory.SCALE,
                    y: y * GameFactory.GRID,
                    ...rest,
                }),
            checkpointFront: ({ x, y, ...rest } = {}) =>
                GameFactory.environment.checkpointFront({
                    x: x * GameFactory.GRID,
                    y: y * GameFactory.GRID,
                    ...rest,
                }),
            terminalDirection: ({ x, y, ...rest } = {}) =>
                GameFactory.environment.terminalDirection({
                    x: x * GameFactory.GRID,
                    y: y * GameFactory.GRID,
                    ...rest,
                }),
            terminal: ({ x, y, ...rest } = {}) =>
                GameFactory.environment.terminal({
                    x: x * GameFactory.GRID,
                    y: y * GameFactory.GRID,
                    ...rest,
                }),
            groundCover: ({ x, y, w, h, layout } = {}) =>
                GameFactory.environment.groundCover({
                    x: x * GameFactory.GRID,
                    y: y * GameFactory.GRID,
                    w: w * GameFactory.GRID,
                    h: h * GameFactory.GRID,
                    layout,
                }),
            mushroom: ({ x, y, ...rest } = {}) =>
                GameFactory.environment.mushroom({
                    x: x * GameFactory.GRID + 2 * GameFactory.SCALE,
                    y: y * GameFactory.GRID - 12 * GameFactory.SCALE,
                    ...rest,
                }),
            // y is the ground line: the stem's bottom edge sits on it.
            mushroomBig: ({ x, y, ...rest } = {}) =>
                GameFactory.environment.mushroomBig({
                    x: x * GameFactory.GRID,
                    y: y * GameFactory.GRID - 78 * GameFactory.SCALE,
                    ...rest,
                }),
            mushroom002: ({ x, y, ...rest } = {}) =>
                GameFactory.environment.mushroom002({
                    x: x * GameFactory.GRID,
                    y: y * GameFactory.GRID - 52 * GameFactory.SCALE,
                    ...rest,
                }),
            hills001: ({ x, y, ...rest } = {}) =>
                GameFactory.environment.hills001({
                    x: x * GameFactory.GRID,
                    y: y * GameFactory.GRID,
                    ...rest,
                }),
            plant001: ({ x, y, ...rest } = {}) =>
                GameFactory.environment.plant001({
                    x: x * GameFactory.GRID,
                    y: y * GameFactory.GRID - 14 * GameFactory.SCALE,
                    ...rest,
                }),
            plant002: ({ x, y, ...rest } = {}) =>
                GameFactory.environment.plant002({
                    x: x * GameFactory.GRID,
                    y: y * GameFactory.GRID - 12 * GameFactory.SCALE,
                    ...rest,
                }),
            plant003: ({ x, y, ...rest } = {}) =>
                GameFactory.environment.plant003({
                    x: x * GameFactory.GRID,
                    y: y * GameFactory.GRID - 7 * GameFactory.SCALE,
                    ...rest,
                }),
            plant004: ({ x, y, ...rest } = {}) =>
                GameFactory.environment.plant004({
                    x: x * GameFactory.GRID,
                    y: y * GameFactory.GRID - 8 * GameFactory.SCALE,
                    ...rest,
                }),
            plant005: ({ x, y, ...rest } = {}) =>
                GameFactory.environment.plant005({
                    x: x * GameFactory.GRID + 2 * GameFactory.SCALE,
                    y: y * GameFactory.GRID,
                    ...rest,
                }),
            plant006: ({ x, y, ...rest } = {}) =>
                GameFactory.environment.plant006({
                    x: x * GameFactory.GRID - 2 * GameFactory.SCALE,
                    y: y * GameFactory.GRID,
                    ...rest,
                }),
            plant007: ({ x, y, ...rest } = {}) =>
                GameFactory.environment.plant007({
                    x: x * GameFactory.GRID,
                    y: y * GameFactory.GRID - 1 * GameFactory.SCALE,
                    ...rest,
                }),
            plant008: ({ x, y, ...rest } = {}) =>
                GameFactory.environment.plant008({
                    x: x * GameFactory.GRID,
                    y: y * GameFactory.GRID - 1 * GameFactory.SCALE,
                    ...rest,
                }),
            // y is the ground line: the stem's bottom edge sits 2 px below it.
            plant009: ({ x, y, ...rest } = {}) =>
                GameFactory.environment.plant009({
                    x: x * GameFactory.GRID,
                    y: y * GameFactory.GRID - 48 * GameFactory.SCALE,
                    ...rest,
                }),
            // Row of `w` tiles alternating plant003 / plant004 (starting with plant003).
            // Returns an array: spread it into the items list, e.g. ...grass({ x: 3, y: 124, w: 6 }).
            grass: ({ x, y, w = 1, ...rest } = {}) =>
                Array.from({ length: Math.floor(w) }, (_, i) =>
                    i % 2 === 0
                        ? GameFactory.grid.environment.plant003({ x: x + i, y, ...rest })
                        : GameFactory.grid.environment.plant004({ x: x + i, y, ...rest })
                ),
            wallPlant001: ({ x, y, ...rest } = {}) =>
                GameFactory.environment.wallPlant001({
                    x: x * GameFactory.GRID,
                    y: y * GameFactory.GRID,
                    ...rest,
                }),
            plate001: ({ x, y, ...rest } = {}) =>
                GameFactory.environment.plate001({
                    x: x * GameFactory.GRID,
                    y: y * GameFactory.GRID - 7 * GameFactory.SCALE,
                    ...rest,
                }),
            flower001: ({ x, y, ...rest } = {}) =>
                GameFactory.environment.flower001({
                    x: x * GameFactory.GRID,
                    y: y * GameFactory.GRID - 14 * GameFactory.SCALE,
                    ...rest,
                }),
            flower002: ({ x, y, ...rest } = {}) =>
                GameFactory.environment.flower002({
                    x: x * GameFactory.GRID,
                    y: y * GameFactory.GRID - 14 * GameFactory.SCALE,
                    ...rest,
                }),
            // y is the ground line: the rock's bottom edge sits 2 px below it.
            rock001: ({ x, y, ...rest } = {}) =>
                GameFactory.environment.rock001({
                    x: x * GameFactory.GRID,
                    y: y * GameFactory.GRID - 35 * GameFactory.SCALE,
                    ...rest,
                }),
            // banner001, computer001 and computer002: y is the ground line, the bottom edge sits on it.
            banner001: ({ x, y, ...rest } = {}) =>
                GameFactory.environment.banner001({
                    x: x * GameFactory.GRID,
                    y: y * GameFactory.GRID - 24 * GameFactory.SCALE,
                    ...rest,
                }),
            computer001: ({ x, y, ...rest } = {}) =>
                GameFactory.environment.computer001({
                    x: x * GameFactory.GRID,
                    y: y * GameFactory.GRID - 18 * GameFactory.SCALE,
                    ...rest,
                }),
            computer002: ({ x, y, ...rest } = {}) =>
                GameFactory.environment.computer002({
                    x: x * GameFactory.GRID,
                    y: y * GameFactory.GRID - 36 * GameFactory.SCALE,
                    ...rest,
                }),
            elevatorPanel: ({ x, y, ...rest } = {}) =>
                GameFactory.environment.elevatorPanel({
                    x: x * GameFactory.GRID,
                    y: y * GameFactory.GRID - 16 * GameFactory.SCALE,
                    ...rest,
                }),
            pipes001: ({ x, y, ...rest } = {}) =>
                GameFactory.environment.pipes001({
                    x: x * GameFactory.GRID,
                    y: y * GameFactory.GRID,
                    ...rest,
                }),
            wallClean: ({ x, y, w = 1, h = 1, ...rest } = {}) =>
                GameFactory.environment.wallClean({
                    x: x * GameFactory.GRID,
                    y: y * GameFactory.GRID,
                    w: (w * GameFactory.GRID) / GameFactory.SCALE,
                    h: (h * GameFactory.GRID) / GameFactory.SCALE,
                    ...rest,
                }),
            wallSharpLeftTop: ({ x, y, ...rest } = {}) =>
                GameFactory.environment.wallSharpLeftTop({
                    x: x * GameFactory.GRID,
                    y: y * GameFactory.GRID,
                    ...rest,
                }),
            wallSharpLeft: ({ x, y, ...rest } = {}) =>
                GameFactory.environment.wallSharpLeft({
                    x: x * GameFactory.GRID,
                    y: y * GameFactory.GRID,
                    ...rest,
                }),
            wallSharpLeftBottom: ({ x, y, ...rest } = {}) =>
                GameFactory.environment.wallSharpLeftBottom({
                    x: x * GameFactory.GRID,
                    y: y * GameFactory.GRID,
                    ...rest,
                }),
            wallSharpRightTop: ({ x, y, ...rest } = {}) =>
                GameFactory.environment.wallSharpRightTop({
                    x: x * GameFactory.GRID,
                    y: y * GameFactory.GRID,
                    ...rest,
                }),
            wallSharpRight: ({ x, y, ...rest } = {}) =>
                GameFactory.environment.wallSharpRight({
                    x: x * GameFactory.GRID,
                    y: y * GameFactory.GRID,
                    ...rest,
                }),
            wallSharpRightBottom: ({ x, y, ...rest } = {}) =>
                GameFactory.environment.wallSharpRightBottom({
                    x: x * GameFactory.GRID,
                    y: y * GameFactory.GRID,
                    ...rest,
                }),
            wallSharpHole: ({ x, y, ...rest } = {}) =>
                GameFactory.environment.wallSharpHole({
                    x: x * GameFactory.GRID,
                    y: y * GameFactory.GRID,
                    ...rest,
                }),
            wallInside: ({ x, y, ...rest } = {}) =>
                GameFactory.environment.wallInside({
                    x: x * GameFactory.GRID,
                    y: y * GameFactory.GRID,
                    ...rest,
                }),
            wallBrickLeft: ({ x, y, ...rest } = {}) =>
                GameFactory.environment.wallBrickLeft({
                    x: x * GameFactory.GRID - 28,
                    y: y * GameFactory.GRID,
                    ...rest,
                }),
            wallBrickRight: ({ x, y, ...rest } = {}) =>
                GameFactory.environment.wallBrickRight({
                    x: x * GameFactory.GRID,
                    y: y * GameFactory.GRID,
                    ...rest,
                }),
            wallBrickVerticalPattern: ({ x, y, ...rest } = {}) =>
                GameFactory.environment.wallBrickVerticalPattern({
                    x: x * GameFactory.GRID,
                    y: y * GameFactory.GRID,
                    ...rest,
                }),
            wallBrickLeftSquare: ({ x, y, ...rest } = {}) =>
                GameFactory.environment.wallBrickLeftSquare({
                    x: x * GameFactory.GRID,
                    y: y * GameFactory.GRID,
                    ...rest,
                }),
            wallBrickRightSquare: ({ x, y, ...rest } = {}) =>
                GameFactory.environment.wallBrickRightSquare({
                    x: x * GameFactory.GRID,
                    y: y * GameFactory.GRID,
                    ...rest,
                }),
            wallPipe: ({ x, y, ...rest } = {}) =>
                GameFactory.environment.wallPipe({
                    x: x * GameFactory.GRID,
                    y: y * GameFactory.GRID,
                    ...rest,
                }),
            electronics: ({ x, y, ...rest } = {}) =>
                GameFactory.environment.electronics({
                    x: x * GameFactory.GRID,
                    y: y * GameFactory.GRID,
                    ...rest,
                }),
            electronic001: ({ x, y, ...rest } = {}) =>
                GameFactory.environment.electronic001({
                    x: x * GameFactory.GRID,
                    y: y * GameFactory.GRID,
                    ...rest,
                }),
            electronic002: ({ x, y, ...rest } = {}) =>
                GameFactory.environment.electronic002({
                    x: x * GameFactory.GRID,
                    y: y * GameFactory.GRID,
                    ...rest,
                }),
            electronic003: ({ x, y, ...rest } = {}) =>
                GameFactory.environment.electronic003({
                    x: x * GameFactory.GRID,
                    y: y * GameFactory.GRID,
                    ...rest,
                }),
            water: ({ x, y, ...rest } = {}) =>
                GameFactory.environment.water({
                    x: x * GameFactory.GRID,
                    y: y * GameFactory.GRID,
                    ...rest,
                }),
            poolEdgeLeft: ({ x, y, ...rest } = {}) =>
                GameFactory.environment.poolEdgeLeft({
                    x: x * GameFactory.GRID,
                    y: y * GameFactory.GRID - 4 * GameFactory.SCALE,
                    ...rest,
                }),
            poolEdgeRight: ({ x, y, ...rest } = {}) =>
                GameFactory.environment.poolEdgeRight({
                    x: x * GameFactory.GRID,
                    y: y * GameFactory.GRID - 4 * GameFactory.SCALE,
                    ...rest,
                }),
            poolGround: ({ x, y, ...rest } = {}) =>
                GameFactory.environment.poolGround({
                    x: x * GameFactory.GRID,
                    y: y * GameFactory.GRID,
                    ...rest,
                }),
            graffiti: ({ x, y, w, h, ...rest } = {}) =>
                GameFactory.environment.graffiti({
                    x: x * GameFactory.GRID,
                    y: y * GameFactory.GRID,
                    ...(w !== undefined && { w: w * GameFactory.GRID }),
                    ...(h !== undefined && { h: h * GameFactory.GRID }),
                    ...rest,
                }),
        },
    },
};

// Decorator (higher-order function) for the grid environment factories: w/h are the area the item
// covers in tiles, like in the other grid.* factories. The sprite is repeated to fill it, so the
// base factories keep w/h as the size of ONE sprite and get repeatX/repeatY (the renderer and the
// camera culling only know those two). They can be fractional, e.g. w: 3 of a 2-tile sprite
// gives repeatX 1.5 and the renderer crops the last sprite.
function withTileArea(createItem) {
    return ({ w, h, ...rest } = {}) => {
        const item = createItem(rest);
        if (w !== undefined) {
            item.repeatX = (w * GameFactory.GRID) / item.w;
        }
        if (h !== undefined) {
            item.repeatY = (h * GameFactory.GRID) / item.h;
        }
        return item;
    };
}

// These already handle w/h themselves (wallClean, grass) or return something else than one item.
const TILE_AREA_EXCLUDED = new Set(["teleport", "wallClean", "grass", "groundCover"]);
for (const [name, createItem] of Object.entries(GameFactory.grid.environment)) {
    if (!TILE_AREA_EXCLUDED.has(name)) {
        GameFactory.grid.environment[name] = withTileArea(createItem);
    }
}

// Aliases: grass001 === plant003, grass002 === plant004 (same function, pixel and grid variants).
GameFactory.environment.grass001 = GameFactory.environment.plant003;
GameFactory.environment.grass002 = GameFactory.environment.plant004;
GameFactory.grid.environment.grass001 = GameFactory.grid.environment.plant003;
GameFactory.grid.environment.grass002 = GameFactory.grid.environment.plant004;
