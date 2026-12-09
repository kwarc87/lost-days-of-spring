// Weapon registry: one place for all weapon stats. Look them up with GameFactory.weapon(key).
export const WEAPONS = {
    basic: {
        color: "#e2de00",
        speed: 16,
        shootFrequency: 125,
        ammo: { vx: 0, vy: 0, w: 12, h: 12, damage: 5 },
    },
    upgrade001: {
        color: "#ffc300",
        speed: 18,
        shootFrequency: 125,
        ammo: { vx: 0, vy: 0, w: 16, h: 12, damage: 8 },
    },
    upgrade002: {
        color: "#bd067b",
        speed: 20,
        shootFrequency: 150,
        ammo: { vx: 0, vy: 0, w: 20, h: 8, damage: 10 },
    },
};
