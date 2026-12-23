import { MESSAGES } from "../messages.js";

// Stable ids of the pause menu entries (the menu order lives in PAUSE_MENU_ITEMS).
export const PAUSE_MENU_ACTION = {
    RESUME: "resume",
    GALLERY: "gallery",
    LEVEL_STATS: "levelStats",
    TOGGLE_FULLSCREEN: "toggleFullscreen",
    RESET_TO_CHECKPOINT: "resetToCheckpoint",
    RESTART_LEVEL: "restartLevel",
    RESET_PROGRESS: "resetProgress",
    RETURN_TO_TITLE: "returnToTitle",
};

const ITEM_LABELS = MESSAGES.PAUSE.ITEMS;

// One entry per menu row, in display order. Neighbouring rows with a different `group` are
// separated by a divider. `keyAction` names the KEYS_MAP shortcut shown next to the row,
// `danger` rows are tinted red and `confirm` rows ask for confirmation before running.
export const PAUSE_MENU_ITEMS = [
    { action: PAUSE_MENU_ACTION.RESUME, label: ITEM_LABELS.RESUME, group: 0, keyAction: "escape" },
    {
        action: PAUSE_MENU_ACTION.GALLERY,
        label: ITEM_LABELS.GALLERY,
        group: 1,
        keyAction: "gallery",
    },
    { action: PAUSE_MENU_ACTION.LEVEL_STATS, label: ITEM_LABELS.LEVEL_STATS, group: 1 },
    {
        action: PAUSE_MENU_ACTION.TOGGLE_FULLSCREEN,
        label: ITEM_LABELS.ENTER_FULLSCREEN,
        labelWhenFullscreen: ITEM_LABELS.EXIT_FULLSCREEN,
        group: 1,
        keyAction: "fullscreen",
    },
    {
        action: PAUSE_MENU_ACTION.RESET_TO_CHECKPOINT,
        label: ITEM_LABELS.RESET_TO_CHECKPOINT,
        group: 2,
    },
    {
        action: PAUSE_MENU_ACTION.RESTART_LEVEL,
        label: ITEM_LABELS.RESTART_LEVEL,
        group: 2,
        danger: true,
        confirm: MESSAGES.PAUSE.CONFIRM.RESTART_LEVEL,
    },
    {
        action: PAUSE_MENU_ACTION.RESET_PROGRESS,
        label: ITEM_LABELS.RESET_PROGRESS,
        group: 2,
        danger: true,
        confirm: MESSAGES.PAUSE.CONFIRM.RESET_PROGRESS,
    },
    { action: PAUSE_MENU_ACTION.RETURN_TO_TITLE, label: ITEM_LABELS.RETURN_TO_TITLE, group: 3 },
];
