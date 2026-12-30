import { GameFactory } from "../factories/GameFactory.js";
import { platformCaves } from "../renderers/PlatformRenderers.js";

// Config table (Registry) of everything the editor can add. Each kind says which level
// section it is saved to ("a.b" = section b nested in a), which factory functions build it,
// how its id is assigned and which form fields it has.
// The form shows the fields in this order; empty fields are left out of the saved entry
// so the factory defaults apply.
//
// id: null when the kind has no id, otherwise
// { field: name of the id prop, firstId, group: which ids it must not collide with (see
// ID_GROUPS in LevelEditor.js), block: true when the entry uses a range of ids from `field`,
// prefix (optional): the id is a string "<prefix><number>" instead of a plain number }.
//
// fixedProps (optional): props always added to the saved entry, without a form field.
// keptProps (optional): names of props without a form field whose value in a hand-written
// entry is a MESSAGES.x.y reference. Editing keeps that reference as it is (new entries use
// the fixedProps value).

const ALL_LAYOUTS = Object.keys(platformCaves);
const isCracksLayout = (name) => name.startsWith("cracks");

// Hidden walls only use the cracks tiles (+ "plain" fill); regular platforms never list cracks.
const HIDDEN_WALL_LAYOUTS = [...ALL_LAYOUTS.filter(isCracksLayout), "plain"];

// Sections of the layout dropdown (rendered as <optgroup>). A layout missing here still
// shows up, in the trailing "Other" section, so a new layout is never lost.
const PLATFORM_LAYOUT_SECTIONS = [
    {
        label: "Ground",
        options: ALL_LAYOUTS.filter((n) => n.startsWith("ground") && n !== "groundBrick"),
    },
    {
        label: "Boards",
        options: [
            "board",
            "boardLeftCap",
            "boardRightCap",
            "boardConnector",
            "boardOneDirection",
            "boardOneDirectionLeftCap",
            "boardOneDirectionRightCap",
        ],
    },
    { label: "Ice", options: ["ice", "iceOneDirection"] },
    {
        label: "Temporary",
        options: [
            "boardTemporary",
            "boardTemporaryOneDirection",
            "boardTemporaryLeftCap",
            "boardTemporaryRightCap",
            "temporarySpringWall",
            "temporarySpringGround",
        ],
    },
    { label: "Boosters", options: ["booster", "boosterTemporary"] },
    {
        label: "Bricks",
        options: ["groundBrick", "brick001", "brick002", "brickPink001", "brickPink002"],
    },
    {
        label: "Metal and blocks",
        options: [
            "metal",
            "metalSmall",
            "fragile001",
            "fragilePink",
            "box001",
            "trigger",
            "triggerPink",
            "concrete001",
            "concrete002",
            "pillar001",
            "pillar002",
            "pillar003",
            "pillar002Navy",
            "pillar003Navy",
        ],
    },
    { label: "Pipes", options: ["pipeVertical", "pipeHorizontal"] },
    { label: "Bridges", options: ALL_LAYOUTS.filter((n) => n.startsWith("bridge")) },
    { label: "Water and fill", options: ["water", "plain"] },
];

const buildPlatformLayoutGroups = () => {
    const listed = new Set(PLATFORM_LAYOUT_SECTIONS.flatMap((section) => section.options));
    const other = ALL_LAYOUTS.filter((n) => !listed.has(n) && !isCracksLayout(n));
    return other.length > 0
        ? [...PLATFORM_LAYOUT_SECTIONS, { label: "Other", options: other }]
        : PLATFORM_LAYOUT_SECTIONS;
};

const PLATFORM_LAYOUT_GROUPS = buildPlatformLayoutGroups();
const PLATFORM_LAYOUTS = PLATFORM_LAYOUT_GROUPS.flatMap((group) => group.options);

const solidId = (firstId) => ({ field: "id", firstId, group: "solids", block: false });

const TILE_RECT_FIELDS = [
    { name: "x", input: "number" },
    { name: "y", input: "number" },
    { name: "w", input: "number", defaultValue: 1 },
    { name: "h", input: "number", defaultValue: 1 },
];

const LAYOUT_FIELD = {
    name: "layout",
    input: "select",
    options: PLATFORM_LAYOUTS,
    optionGroups: PLATFORM_LAYOUT_GROUPS,
};
const HIDDEN_WALL_LAYOUT_FIELD = { name: "layout", input: "select", options: HIDDEN_WALL_LAYOUTS };

// Not offered as plain environment items: groundCover has its own kind (it needs a layout),
// graffiti and banner001 have their own kinds (they need text fields).
const SEPARATE_ENVIRONMENT_FACTORIES = ["graffiti", "groundCover", "banner001"];

// grass001/grass002 are aliases of plant003/plant004 defined last, so the list would
// separate them from grass. Keep the three together.
const GRASS_FACTORIES = ["grass", "grass001", "grass002"];

const groupGrassFactories = (names) => {
    const others = names.filter((name) => !GRASS_FACTORIES.includes(name));
    const grassIndex = names.indexOf("grass");
    return grassIndex === -1
        ? names
        : [...others.slice(0, grassIndex), ...GRASS_FACTORIES, ...others.slice(grassIndex)];
};

const environmentItemKind = (label, section) => ({
    label,
    section,
    id: null,
    factoryPath: "GameFactory.grid.environment",
    factoryOwner: GameFactory.grid.environment,
    factoryNames: groupGrassFactories(
        Object.keys(GameFactory.grid.environment).filter(
            (name) => !SEPARATE_ENVIRONMENT_FACTORIES.includes(name)
        )
    ),
    fields: [
        { name: "x", input: "number" },
        { name: "y", input: "number" },
        { name: "w", input: "number" },
        { name: "h", input: "number" },
        { name: "rotate", input: "number" },
        { name: "flipHorizontal", input: "checkbox" },
        { name: "flipVertical", input: "checkbox" },
    ],
});

// The text is centered in the w x h box and may be larger than it. Keep the box roughly
// as big as the text, since it also decides when the graffiti is culled off-screen.
// tilt is in degrees (positive leans right, negative left), fontSize in source pixels,
// color is any CSS color (e.g. "#e0574f"), opacity 0-1.
const graffitiKind = (label, section) => ({
    label,
    section,
    id: null,
    factoryPath: "GameFactory.grid.environment",
    factoryOwner: GameFactory.grid.environment,
    factoryNames: ["graffiti"],
    fields: [
        { name: "x", input: "number" },
        { name: "y", input: "number" },
        { name: "w", input: "number", defaultValue: 8 },
        { name: "h", input: "number", defaultValue: 2 },
        { name: "text", input: "textarea" },
        { name: "tilt", input: "number" },
        { name: "fontSize", input: "number" },
        { name: "color", input: "text" },
        { name: "opacity", input: "number" },
    ],
});

// scrollText runs across the banner screen from right to left; leave it empty for a static banner.
const bannerKind = (label, section) => ({
    label,
    section,
    id: null,
    factoryPath: "GameFactory.grid.environment",
    factoryOwner: GameFactory.grid.environment,
    factoryNames: ["banner001"],
    fields: [
        { name: "x", input: "number" },
        { name: "y", input: "number" },
        { name: "scrollText", input: "text" },
        { name: "flipHorizontal", input: "checkbox" },
    ],
});

export const EDITOR_OBJECT_KINDS = {
    platform: {
        label: "Platform",
        section: "platforms",
        id: solidId(1),
        factoryPath: "GameFactory.grid",
        factoryOwner: GameFactory.grid,
        factoryNames: ["solid", "oneDirection", "ice", "oneDirectionIce"],
        fields: [...TILE_RECT_FIELDS, LAYOUT_FIELD, { name: "overhangOnTop", input: "checkbox" }],
    },
    booster: {
        label: "Booster",
        section: "platforms",
        id: solidId(1),
        factoryPath: "GameFactory.grid",
        factoryOwner: GameFactory.grid,
        factoryNames: ["booster"],
        // boostSpeed is the launch speed (factory default 20); the layout is always "booster".
        fields: [...TILE_RECT_FIELDS, { name: "boostSpeed", input: "number" }],
    },
    hiddenWall: {
        label: "Hidden wall",
        section: "hiddenWalls",
        id: solidId(2001),
        factoryPath: "GameFactory.grid",
        factoryOwner: GameFactory.grid,
        factoryNames: ["cracks"],
        fields: [...TILE_RECT_FIELDS, HIDDEN_WALL_LAYOUT_FIELD, { name: "group", input: "text" }],
    },
    temporaryPlatform: {
        label: "Temporary platform",
        section: "temporaryPlatforms",
        id: solidId(3001),
        factoryPath: "GameFactory.grid",
        factoryOwner: GameFactory.grid,
        factoryNames: ["temporaryPlatform"],
        fields: [
            ...TILE_RECT_FIELDS,
            { name: "type", input: "select", options: ["solid", "oneDirection", "booster"] },
            LAYOUT_FIELD,
            { name: "boostSpeed", input: "number" },
            { name: "active", input: "checkbox" },
        ],
    },
    elevator: {
        label: "Elevator",
        section: "elevators",
        id: solidId(1001),
        factoryPath: "GameFactory.grid",
        factoryOwner: GameFactory.grid,
        factoryNames: ["elevator"],
        // startX/startY and targetX/targetY are prefilled with the clicked tile – change the
        // target to set where it moves (it can't be the same as the start).
        // triggered: starts moving only after the player steps on it.
        fields: [
            { name: "startX", input: "number" },
            { name: "startY", input: "number" },
            { name: "targetX", input: "number" },
            { name: "targetY", input: "number" },
            { name: "w", input: "number", defaultValue: 4 },
            { name: "h", input: "number", defaultValue: 1 },
            { name: "speed", input: "number", defaultValue: 5 },
            { name: "waitTime", input: "number", defaultValue: 1500 },
            LAYOUT_FIELD,
            { name: "triggered", input: "checkbox" },
        ],
    },
    coins: {
        label: "Coins",
        section: "collectibles.coins",
        id: { field: "startId", firstId: 1, group: "coins", block: true },
        factoryPath: "GameFactory.grid",
        factoryOwner: GameFactory.grid,
        factoryNames: ["rectOfCollectibles"],
        fields: [...TILE_RECT_FIELDS, { name: "gap", input: "number" }],
    },
    splinter: {
        label: "Splinter",
        section: "collectibles.splinters",
        id: { field: "id", firstId: 1, group: "splinters", block: false },
        factoryPath: "GameFactory.grid",
        factoryOwner: GameFactory.grid,
        factoryNames: ["splinters"],
        fields: [
            { name: "x", input: "number" },
            { name: "y", input: "number" },
        ],
    },
    heart: {
        label: "Heart",
        section: "collectibles.hearts",
        id: { field: "id", firstId: 1, group: "hearts", block: false },
        factoryPath: "GameFactory.grid",
        factoryOwner: GameFactory.grid,
        factoryNames: ["hearts"],
        fields: [
            { name: "x", input: "number" },
            { name: "y", input: "number" },
        ],
    },
    artifact: {
        label: "Artifact",
        section: "collectibles.artifacts",
        id: { field: "id", firstId: 1, group: "artifacts", block: false },
        factoryPath: "GameFactory.grid",
        factoryOwner: GameFactory.grid,
        factoryNames: ["artifact"],
        fields: [
            { name: "x", input: "number" },
            { name: "y", input: "number" },
            // Icon set; "(default)" keeps textures/icons.png
            {
                name: "url",
                input: "select",
                options: ["textures/icons-sf.png", "textures/icons-sf-2.png"],
            },
            // Icon position in the icon set, in 16 px tiles
            { name: "cordX", input: "number", defaultValue: 0 },
            { name: "cordY", input: "number", defaultValue: 0 },
        ],
        // Story text is filled in by hand later (e.g. MESSAGES.LEVEL_1.ARTIFACTS.X).
        fixedProps: { message: "" },
        keptProps: ["message"],
    },
    spikes: {
        label: "Spikes",
        section: "spikes",
        id: { field: "startId", firstId: 1, group: "spikes", block: true },
        factoryPath: "GameFactory.grid",
        factoryOwner: GameFactory.grid,
        factoryNames: ["rowOfSpikes"],
        fields: [
            { name: "x", input: "number" },
            { name: "y", input: "number" },
            { name: "count", input: "number", defaultValue: 1 },
            { name: "position", input: "select", options: ["down", "up"] },
            { name: "damage", input: "number" },
        ],
    },
    enemy: {
        label: "Enemy",
        section: "enemies",
        id: { field: "id", firstId: 1, group: "enemies", block: false },
        factoryPath: "GameFactory.grid",
        factoryOwner: GameFactory.grid,
        factoryNames: ["slime", "evilEye", "sludge"],
        // The enemy patrols between start and target (tile units). The form prefills both with
        // the clicked tile – change the target to set the patrol range.
        fields: [
            { name: "startX", input: "number" },
            { name: "targetX", input: "number" },
            { name: "startY", input: "number" },
            { name: "targetY", input: "number" },
            { name: "speed", input: "number" },
            { name: "health", input: "number" },
            { name: "mainColor", input: "text" },
            { name: "secondaryColor", input: "text" },
        ],
    },
    checkpoint: {
        label: "Checkpoint",
        section: "checkpoints",
        id: { field: "id", firstId: 1, group: "checkpoints", block: false },
        factoryPath: "GameFactory.grid",
        factoryOwner: GameFactory.grid,
        factoryNames: ["checkpoint"],
        // Same size as the existing checkpoints: 1 x 3 tiles.
        fields: [
            { name: "x", input: "number" },
            { name: "y", input: "number" },
            { name: "w", input: "number", defaultValue: 1 },
            { name: "h", input: "number", defaultValue: 3 },
        ],
        fixedProps: { reached: false },
    },
    cannon: {
        label: "Cannon",
        section: "cannons",
        id: { field: "id", firstId: 1, group: "cannons", block: false },
        factoryPath: "GameFactory.grid",
        factoryOwner: GameFactory.grid,
        factoryNames: ["cannon"],
        // It shoots downwards; the bullet disappears at targetY (prefilled with the clicked
        // tile – set it to the tile where the bullet should stop).
        // shootFrequency and delay are in ms, speed in px per frame.
        fields: [
            { name: "x", input: "number" },
            { name: "y", input: "number" },
            { name: "targetY", input: "number" },
            { name: "shootFrequency", input: "number" },
            { name: "delay", input: "number" },
            { name: "speed", input: "number" },
            { name: "color", input: "text" },
        ],
    },
    teleport: {
        label: "Teleport",
        section: "teleports",
        id: { field: "id", firstId: 1, group: "teleports", block: false },
        factoryPath: "GameFactory.grid",
        factoryOwner: GameFactory.grid,
        factoryNames: ["teleport"],
        // x/y is the entrance (the clicked tile); targetX/targetY is where it leads. Both are
        // prefilled with the clicked tile – change the target.
        fields: [
            { name: "x", input: "number" },
            { name: "y", input: "number" },
            { name: "targetX", input: "number" },
            { name: "targetY", input: "number" },
        ],
    },
    pool: {
        label: "Pool",
        section: "pools",
        id: { field: "id", firstId: 1, group: "pools", block: false },
        factoryPath: "GameFactory.grid",
        factoryOwner: GameFactory.grid,
        factoryNames: ["pool"],
        // x/y is the top-left corner of the left edge (the water surface row); w is the total
        // width including both edges, h is the depth of the pool body below the surface.
        fields: [
            { name: "x", input: "number" },
            { name: "y", input: "number" },
            { name: "w", input: "number", defaultValue: 8 },
            { name: "h", input: "number", defaultValue: 2 },
            LAYOUT_FIELD,
            { name: "color", input: "text" },
        ],
    },
    preBackgroundItem: environmentItemKind("Pre-background item", "preBackgroundItems"),
    graffiti: graffitiKind("Graffiti (pre-background)", "preBackgroundItems"),
    backgroundItem: environmentItemKind("Background item", "backgroundItems"),
    backgroundGraffiti: graffitiKind("Graffiti (background)", "backgroundItems"),
    banner: bannerKind("Banner (pre-background)", "preBackgroundItems"),
    backgroundBanner: bannerKind("Banner (background)", "backgroundItems"),
    preForegroundItem: environmentItemKind("Pre-foreground item", "preForegroundItems"),
    preForegroundGroundCover: {
        label: "Pre-foreground ground cover",
        section: "preForegroundItems",
        id: null,
        factoryPath: "GameFactory.grid.environment",
        factoryOwner: GameFactory.grid.environment,
        factoryNames: ["groundCover"],
        fields: [...TILE_RECT_FIELDS, LAYOUT_FIELD],
    },
    foregroundItem: environmentItemKind("Foreground item", "foregroundItems"),
    // Visual-only platform tiles drawn above everything (e.g. to hide an elevator)
    foregroundGroundCover: {
        label: "Foreground ground cover",
        section: "foregroundItems",
        id: null,
        factoryPath: "GameFactory.grid.environment",
        factoryOwner: GameFactory.grid.environment,
        factoryNames: ["groundCover"],
        fields: [...TILE_RECT_FIELDS, LAYOUT_FIELD],
    },
    hackPanel: {
        label: "Hack terminal",
        section: "hackPanels",
        id: { field: "id", firstId: 1, group: "hackPanels", block: false },
        factoryPath: "GameFactory.grid",
        factoryOwner: GameFactory.grid,
        factoryNames: ["hackPanel"],
        fields: [
            { name: "x", input: "number" },
            { name: "y", input: "number" },
            { name: "mode", input: "select", options: ["activate", "deactivate"] },
            { name: "hackDuration", input: "number" },
            { name: "activationDuration", input: "number" },
            // Ids of the temporary platforms it controls, comma-separated, e.g. 3001, 3002
            { name: "platformIds", input: "numberList" },
            { name: "hintMessage", input: "checkbox" },
        ],
    },
    message: {
        label: "Message",
        section: "messages",
        id: { field: "id", firstId: 0, group: "messages", block: false, prefix: "msg-" },
        factoryPath: "GameFactory.grid",
        factoryOwner: GameFactory.grid,
        factoryNames: ["message"],
        // The message shows when the player enters the x/y/w/h zone. Texts are white; colors
        // and key highlights need a hand-written entry (see MESSAGES in messages.js).
        // offsetX/offsetY move the panel (tiles), displayTime and delay are in ms.
        // lines: one line of text per line of the field.
        fields: [
            { name: "x", input: "number" },
            { name: "y", input: "number" },
            { name: "w", input: "number", defaultValue: 10 },
            { name: "h", input: "number", defaultValue: 10 },
            { name: "title", input: "text" },
            { name: "lines", input: "textLines" },
            { name: "offsetX", input: "number" },
            { name: "offsetY", input: "number" },
            { name: "displayTime", input: "number" },
            { name: "delay", input: "number" },
            { name: "relatedTo", input: "select", options: ["viewPort", "hitBox"] },
            { name: "strategy", input: "select", options: ["single", "multiple"] },
        ],
    },
    terminal: {
        label: "Terminal",
        section: "backgroundItems",
        id: null,
        factoryPath: "GameFactory.grid.environment",
        factoryOwner: GameFactory.grid.environment,
        factoryNames: ["terminalDirection"],
        fields: [
            { name: "x", input: "number" },
            { name: "y", input: "number" },
            {
                name: "direction",
                input: "select",
                options: ["up", "down", "left", "right", "noise"],
            },
        ],
    },
};
