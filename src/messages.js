// ─── Single source of truth for all UI messages ──────────────────────────────

export function formatPlayTime(ms) {
    const totalSec = Math.floor(Math.max(0, ms) / 1000);
    const h = Math.floor(totalSec / 3600);
    const m = Math.floor((totalSec % 3600) / 60);
    const s = totalSec % 60;
    return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}

export const MESSAGES = {
    // ── Exit ─────────────────────────────────────────────────────────────────
    EXIT: {
        READY: [
            { text: "You are ready to move on.", color: "#3d9f97" },
            { text: "To exit level press Enter", color: "#ffffff" },
        ],
        NOT_ENOUGH_COINS: {
            text: "You didn't get enough coins",
            color: "#f5c542",
        },
        NOT_ENOUGH_SPLINTERS: {
            text: "You didn't get enough splinters",
            color: "#5ce8d0",
        },
        NOT_ENOUGH_ARTIFACTS: {
            text: "You didn't get enough artifacts",
            color: "#4772da",
        },
        COMPLETION_REQUIRED: {
            text: "to complete the level.",
            color: "#ffffff",
        },
    },

    // ── Stats screen shared texts & colors ────────────────────────────────────
    STATS: {
        COINS_COLOR: "#f5c542",
        ENEMIES_COLOR: "#e85454",
        SPLINTERS_COLOR: "#5ce8d0",
        ARTIFACTS_COLOR: "#4772da",
        CHECK_COLOR: "#72eb84",
        HINT_COLOR: "#7a8a99",
        TIME_COLOR: "#a0c4ff",
        ROW_LABELS: {
            coins: "Coins",
            splinters: "Splinters",
            artifacts: "Artifacts",
            enemies: "Enemies",
        },
        PERFECTION: {
            TITLE: "PERFECTION!",
            TEXT: "Everything found. Every enemy defeated.",
            LEGEND: "Perfection",
            TITLE_COLOR: "#f5c542",
            TITLE_PULSE_COLOR: "#fff2b0",
            TEXT_COLOR: "#c8d6e5",
        },
        COINS_TEXT: (count, total) => `Coins: ${count} / ${total}`,
        SPLINTERS_TEXT: (count, total) => `Splinters: ${count} / ${total}  \u2756 hidden`,
        COUNTDOWN_TEXT: (remaining) => `Auto-restart in ${remaining}s`,
        TIME_TEXT: (formatted) => `Time: ${formatted}`,
    },

    // ── Level statistics (results of completed levels) ────────────────────────
    LEVEL_STATS: {
        TITLE: "LEVEL STATISTICS",
        TITLE_COLOR: "#f5c542",
        HEADER_COLOR: "#7a8a99",
        NAME_COLOR: "#ffffff",
        EMPTY_TEXT: "No levels completed yet.",
        CLOSE_HINT: "ESC \u2013 close",
        // levelId comes from object keys, so story ids arrive as strings ("1") as well.
        LEVEL_NAME: (levelId) => {
            const id = String(levelId);
            return id.startsWith("bonus") ? `Bonus ${id.slice("bonus".length)}` : `Level ${id}`;
        },
    },

    // ── Game Over ─────────────────────────────────────────────────────────────
    GAME_OVER: {
        TITLE: "YOU'VE LOST",
        TITLE_COLOR: "#a0c4ff",
        SUBTITLE: "But the journey continues,",
        SUBTITLE2: "try again, Colin.",
        SUBTITLE_COLOR: "#c8d6e5",
        RESTART_HINT: "ESC \u2013 restart now",
        DEATHS_TEXT: (count) => `Deaths: ${count}`,
        DEATHS_COLOR: "#e85454",
    },

    // ── Level Complete ────────────────────────────────────────────────────────
    LEVEL_COMPLETE: {
        TITLE: "LEVEL COMPLETE!",
        TITLE_COLOR: "#f5c542",
        SUBTITLE: "Congratulations Colin,",
        SUBTITLE2: "your adventure will continue soon.",
        SUBTITLE_COLOR: "#c8d6e5",
        CONTINUE_HINT: "ENTER \u2013 continue",
        RESTART_HINT: "R \u2013 restart level",
        DEATHS_TEXT: (count) => `Deaths: ${count}`,
        DEATHS_COLOR: "#e85454",
    },

    // ── Map view ──────────────────────────────────────────────────────────────
    MAP: {
        TITLE: { text: "MAP", color: "#f5c542" },
        LEGEND: {
            PLAYER: "You",
            CHECKPOINT: "Checkpoint",
            CHECKPOINT_REACHED: "Reached",
            EXIT: "Exit",
        },
        ZOOM_TEXT: (zoom) => `Zoom ${zoom}x`,
        HINTS: {
            ZOOM_KEYS: "+ / \u2013",
            MOVE_KEYS: "ARROWS",
            MOVE: "Move",
            CLOSE_KEYS: "M / ESC",
            CLOSE: "Close",
        },
        KEY_COLOR: "#ffffff",
        TEXT_COLOR: "#7a8a99",
    },

    // ── Pause ─────────────────────────────────────────────────────────────────
    PAUSE: {
        TITLE: { text: "PAUSED", color: "#f5c542" },
        ITEMS: {
            RESUME: "Resume game",
            GALLERY: "Artifact gallery",
            LEVEL_STATS: "Level statistics",
            ENTER_FULLSCREEN: "Enter fullscreen",
            EXIT_FULLSCREEN: "Exit fullscreen",
            RESET_TO_CHECKPOINT: "Back to last checkpoint",
            RESTART_LEVEL: "Restart level",
            RESET_PROGRESS: "Reset progress",
            RETURN_TO_TITLE: "Return to main screen",
        },
        COLORS: {
            ITEM: "#c8d6e5",
            ITEM_SELECTED: "#ffffff",
            DANGER: "#e8707a",
            DANGER_SELECTED: "#ffc2c8",
            KEY_HINT: "#7a8a99",
            ACCENT: "#f5c542",
        },
        HINTS: {
            MENU: { primary: "ENTER \u2013 select", secondary: "ESC \u2013 resume" },
            CONFIRM: { primary: "ENTER \u2013 confirm", secondary: "ESC \u2013 cancel" },
        },
        CANCEL: "Cancel",
        // Destructive actions ask first; the safe choice (Cancel) is preselected.
        CONFIRM: {
            RESTART_LEVEL: {
                title: "RESTART LEVEL?",
                lines: ["Your checkpoint and everything", "collected in this level will be lost."],
                confirmLabel: "Restart level",
            },
            RESET_PROGRESS: {
                title: "RESET PROGRESS?",
                lines: ["All story progress and level", "statistics will be erased."],
                confirmLabel: "Reset progress",
            },
        },
    },
    CHECKPOINT: [{ text: "CHECKPOINT", color: "#f5c542" }],
    HACK_PANEL: [
        { text: "Terminal", color: "#5ce8d0" },
        {
            segments: [
                { text: "To hack hold the ", color: "#fff" },
                { text: "up arrow", color: "#f5c542" },
                { text: " key", color: "#fff" },
            ],
        },
    ],
    WEAPON_UPGRADED: [{ text: "Weapon upgraded", color: "#ffffff" }],
    HEART_CONTAINER_COLLECTED: [{ text: "Max life increased", color: "#ffffff" }],
    JETPACK_COLLECTED: [
        { text: "You found a jetpack!", color: "#ffffff" },
        {
            segments: [
                { text: "Press ", color: "#fff" },
                { text: "jump ", color: "#f5c542" },
                { text: "again in the air ", color: "#fff" },
            ],
        },
        { text: "to fly higher", color: "#fff" },
    ],

    // ── Level 1 ───────────────────────────────────────────────────────────────
    LEVEL_1: {
        WELCOME: [
            { text: "Source data loaded.", color: "#fff" },
            { text: " " },
            { text: "Assets analyzed.", color: "#fff" },
            { text: "Memories reconstructed.", color: "#fff" },
            { text: "Player profile created.", color: "#fff" },
            { text: " " },
            { text: "World created successfully.", color: "#fff" },
            { text: " " },
            { text: "1 unresolved item detected.", color: "#f5c542" },
            { text: " " },
            { text: "Ready.", color: "#fff" },
        ],
        INTRO: {
            title: {
                text: "Lost Days Of Spring v3.0 - level 001",
                color: "#ffffff",
            },
            lines: [
                {
                    text: "Find the exit and collect the appropriate amount of ",
                    color: "#ffffff",
                },
                {
                    segments: [
                        { text: "coins", color: "#f5c542" },
                        { text: ", ", color: "#ffffff" },
                        { text: "splinters", color: "#5ce8d0" },
                        { text: " and ", color: "#ffffff" },
                        { text: "artifacts", color: "#4772da" },
                        { text: ". Go ahead Colin!", color: "#ffffff" },
                    ],
                },
            ],
        },
        WALK_HINT: [
            {
                segments: [
                    {
                        text: "To move, use ",
                        color: "#fff",
                    },
                ],
            },
            {
                segments: [
                    { text: "ARROW LEFT", color: "#f5c542" },
                    { text: " / ", color: "#fff" },
                    { text: "ARROW RIGHT", color: "#f5c542" },
                ],
            },
        ],
        JUMP_HINT: [
            {
                segments: [
                    { text: "To jump press ", color: "#fff" },
                    { text: "z ", color: "#f5c542" },
                    { text: "or ", color: "#fff" },
                    { text: "space", color: "#f5c542" },
                ],
            },
        ],
        SHOOT_HINT: [
            {
                segments: [
                    { text: "To shoot press ", color: "#fff" },
                    { text: "x ", color: "#f5c542" },
                    { text: "or ", color: "#fff" },
                    { text: "ALT", color: "#f5c542" },
                ],
            },
        ],
        PAUSE_HINT: [
            {
                segments: [
                    { text: "To pause the game press ", color: "#fff" },
                    { text: "p ", color: "#f5c542" },
                    { text: "or ", color: "#fff" },
                    { text: "ESC", color: "#f5c542" },
                ],
            },
        ],
        GALLERY_HINT: [
            {
                segments: [
                    {
                        text: "To open the artifact gallery press ",
                        color: "#fff",
                    },
                    { text: "I ", color: "#f5c542" },
                    { text: ".", color: "#fff" },
                ],
            },
        ],
        CROUCH_HINT: [
            {
                segments: [
                    { text: "To crouch press ", color: "#fff" },
                    { text: "c ", color: "#f5c542" },
                    { text: "or ", color: "#fff" },
                    { text: "Arrow DOWN", color: "#f5c542" },
                    { text: ".", color: "#fff" },
                ],
            },
        ],
        MINI_MAP_HINT: [
            {
                segments: [
                    {
                        text: "Press ",
                        color: "#fff",
                    },
                    { text: "m ", color: "#f5c542" },
                    {
                        text: "to open the map and track your progress.",
                        color: "#fff",
                    },
                ],
            },
        ],
        FULLSCREEN_HINT: [
            {
                segments: [
                    {
                        text: "Press ",
                        color: "#fff",
                    },
                    { text: "f ", color: "#f5c542" },
                    {
                        text: "to toggle fullscreen mode.",
                        color: "#fff",
                    },
                ],
            },
        ],
        ARTIFACTS: {
            DISK001: {
                lines: [
                    { text: "A 1.44 MB floppy disk." },
                    {
                        text: "I remember the first time my brother Jimmy brought it home.",
                    },
                    { text: "This is how computer games entered our lives." },
                ],
            },
            DISK002: {
                lines: [
                    { text: "Lost Days Of Spring" },
                    {
                        text: "\u00a9 Game created by Jimmy La Mehr (1997)",
                    },
                ],
                offsetY: -12,
            },
            CASSETTE001: {
                lines: [
                    { text: "My First Awesome Mixtape!" },
                    { text: "Radiohead, Pearl Jam, The Smashing Pumpkins..." },
                ],
            },
            CASSETTE002: {
                lines: [{ text: "The Offspring - Americana" }],
                displayTime: 5000,
            },
            CASSETTE003: {
                lines: [{ text: "Bad Religion - Stranger Than Fiction" }],
                displayTime: 5000,
            },
            CASSETTE004: {
                lines: [{ text: "The La Mehr Brothers's Nightly Freak Show" }],
                displayTime: 5000,
            },
            EIGHTBALL: {
                lines: [
                    { text: "We once spent pretty much" },
                    { text: "the whole summer playing pool." },
                    {
                        text: "There was something classy about the game,",
                    },
                    { text: "and we got totally hooked." },
                ],
                displayTime: 9000,
            },
            LIGHTER: {
                lines: [
                    { text: "I never liked smoking," },
                    { text: "but a lighter can be useful." },
                ],
                displayTime: 5000,
            },
            BASKETBALL: {
                lines: [
                    { text: "Having the poster of an NBA" },
                    {
                        text: "player made you at least 20% cooler,",
                    },
                    { text: "even though I was never good at playing basketball." },
                ],
                displayTime: 8000,
            },
            HOUSEKEY: {
                lines: [
                    { text: "A house key." },
                    {
                        text: "How many times have I lost it...",
                    },
                ],
                displayTime: 5000,
            },
            CDROM: {
                lines: [
                    { text: "One of my first CD games was" },
                    {
                        text: "Phantasmagoria. I'm still traumatized.",
                    },
                ],
                displayTime: 5000,
            },
            VINYL001: {
                lines: [
                    { text: "Dad loved these. Funny how" },
                    { text: "they're cool again. King Crimson's first album" },
                    { text: "was basically a soundtrack to our lives." },
                ],
                displayTime: 8000,
            },
            KEYBOARD: {
                lines: [
                    { text: "Not as cool as a guitar..." },
                    { text: "But if you could play the intro" },
                    { text: "to 'Karma Police', you were somebody." },
                ],
            },
            PINGPONG: {
                lines: [
                    { text: "Table tennis." },
                    {
                        text: "I was actually pretty good at this.",
                    },
                ],
                displayTime: 5000,
            },
            BINOCULARS: {
                lines: [
                    { text: "Binoculars. I could spend hours" },
                    {
                        text: "just looking out the window.",
                    },
                ],
                displayTime: 5000,
            },
            DICE001: {
                lines: [{ text: "A die. Some adventures" }, { text: "begin with a single roll." }],
            },
            HOCKEYSTICK: {
                lines: [
                    { text: "I never got into hockey." },
                    {
                        text: "Toby, Jimmy's friend, loved it.",
                    },
                ],
                displayTime: 5000,
            },
            HEADPHONES001: {
                lines: [
                    { text: "Headphones. Could there be anything" },
                    {
                        text: "more essential for a music nerd like me?",
                    },
                ],
                displayTime: 5000,
            },
            WATCH001: {
                lines: [
                    { text: "My first real watch." },
                    {
                        text: "The second hand was a tiny spider.",
                    },
                ],
                displayTime: 5000,
            },
            TOILETPAPER: {
                lines: [{ text: "Only teenagers know a hundred uses for it." }],
                displayTime: 5000,
            },
            GAMEBOY: {
                lines: [
                    {
                        text: "Dear Nintendo...",
                    },
                    {
                        text: "I'm so glad I grew up in your golden age.",
                    },
                ],
            },
            SCREWDRIVER: {
                lines: [{ text: "Dad had an amazing collection of screwdrivers." }],
                displayTime: 5000,
            },
            BONE: {
                lines: [
                    { text: "Cheetos - my lovely dog. The one and only." },
                    {
                        text: "Every adventure needed him.",
                    },
                ],
            },
            FOOTBALL: {
                lines: [
                    { text: "My worst nightmare in gym class." },
                    { text: "Jimmy was even worse at it than me." },
                ],
            },
            CARD001: {
                lines: [
                    { text: "Jimmy was great at bluffing." },
                    {
                        text: "I always gave myself away.",
                    },
                ],
                displayTime: 5000,
            },
            CARD002: {
                lines: [{ text: "Four of a Kind." }],
                displayTime: 3000,
            },
            CARD003: { lines: [{ text: "Full House." }], displayTime: 3000 },
            CARD004: { lines: [{ text: "Straight." }], displayTime: 3000 },
            NOTE001: {
                lines: [
                    { text: "Keep going, Colin." },
                    { text: "I believe in you, brother." },
                    { text: "- J." },
                ],
                offsetY: -10,
            },
            NOTE002: {
                lines: [{ text: "What remains of our restless youth..." }, { text: "- J." }],
                offsetY: -10,
            },
            NOTE003: {
                lines: [{ text: "...ash and embers?" }, { text: "- J." }],
                offsetY: -5,
                offsetX: -8,
            },
            PILL001: {
                lines: [{ text: "I wish I had noticed sooner." }],
            },
            PILL002: {
                lines: [{ text: "Could I have done anything?" }],
            },
            MAGNIFIER: {
                lines: [
                    { text: 'The initials "C.L.M." burned ' },
                    { text: "into a tree at the local park." },
                ],
            },
            FLYER: {
                lines: [
                    {
                        text: "My first job was handing out flyers for Happy Tomato Pizza.",
                    },
                ],
                displayTime: 5000,
            },
            TRAFFIC_CONE: {
                lines: [
                    {
                        text: "For some reason, the street with Happy Tomato Pizza",
                    },
                    { text: "was almost always under construction." },
                ],
            },
            CACTUS: {
                lines: [
                    {
                        text: "Mr. Prickles kept me company all through high school.",
                    },
                ],
                displayTime: 5000,
            },
            BATTERY: {
                lines: [
                    { text: "I collected lots of dead batteries," },
                    { text: "until I learned they can be toxic." },
                ],
            },
            WALKIE_TALKIE: {
                lines: [{ text: "- ROGER THAT" }],
                displayTime: 3000,
            },
            TOOTHBRUSH: {
                lines: [{ text: "Hygiene comes first." }],
                displayTime: 3000,
            },
            PALETTE: {
                lines: [
                    {
                        text: "My first love wanted to be a painter.",
                    },
                    {
                        text: "That's the only reason I know who Salvador Dalí was.",
                    },
                ],
            },
            THERMOMETER: {
                lines: [
                    {
                        text: "I remember the summer of '94 being incredibly hot.",
                    },
                ],
                displayTime: 5000,
            },
            STYLUS_PHONE: {
                lines: [
                    { text: "It had a stylus..." },
                    { text: "...and a huge 128 MB of storage." },
                ],
                displayTime: 5000,
            },
            SUNGLASSES: {
                lines: [{ text: "Things are getting serious." }],
                displayTime: 5000,
            },
            BOOK001: {
                lines: [
                    {
                        text: "I must have read 'The Lord of the Rings' a dozen times.",
                    },
                ],
            },
            BOOK002: {
                lines: [
                    {
                        text: '"How to Survive High School Without Being a Loser."',
                    },
                ],
                displayTime: 5000,
            },
            CASH: {
                lines: [
                    { text: "Twelve bucks and fifty cents." },
                    { text: "My weekly allowance from Dad." },
                ],
            },
            BUTTON: {
                lines: [{ text: 'I had a friend everyone called "Button."' }],
                displayTime: 5000,
            },
            TV001: {
                lines: [{ text: "'90s cartoons were the best." }],
                displayTime: 5000,
            },
            RED_PAINT: {
                lines: [{ text: "Red." }],
                displayTime: 3000,
            },
            GREEN_PAINT: {
                lines: [{ text: "Green." }],
                displayTime: 3000,
            },
            BLUE_PAINT: {
                lines: [{ text: "Blue." }],
                displayTime: 3000,
            },
            ID_CARD: {
                lines: [
                    { text: "Toby's fake driver's license." },
                    { text: "John Doe. Subtle as ever." },
                ],
            },
            LABORATORY_BLUE: {
                lines: [
                    { text: "Mr. Green's classes were the best." },
                    { text: "He let us poke around his lab after school." },
                ],
            },
            TOASTER: {
                lines: [
                    {
                        text: "Mom made the best mozzarella and chorizo sandwiches.",
                    },
                ],
            },
            FLASHLIGHT: {
                lines: [
                    { text: "A trusty flashlight." },
                    {
                        text: "We used it on night trips to the woods behind Joe's junkyard.",
                    },
                ],
            },
            CAMERA: {
                lines: [
                    { text: "Jimmy's camera. For a while, my brother took" },
                    { text: "pictures of absolutely everything." },
                ],
            },
            BRUSH: {
                lines: [
                    { text: "My parents let me paint our fence." },
                    {
                        text: "It was a solid 4/10.",
                    },
                ],
            },
            RIBBON: {
                lines: [
                    { text: "My amazing prize for the best horror story" },
                    {
                        text: "in fifth grade. And, of course, the principal's",
                    },
                    { text: "handshake." },
                ],
            },
            RED_VINYL: {
                lines: [{ text: "TA DA TA RA RA RA RAAA RA RA RA RAAAAAAA" }],
                displayTime: 5000,
            },
            PENDRIVE: {
                lines: [
                    { text: "A USB drive." },
                    { text: "My entire teenage life fit into 256 MB." },
                ],
            },
            LIGHTBULB: {
                lines: [
                    { text: '"Magic trapped inside a glass bulb"' },
                    { text: "five-year-old Colin used to say." },
                ],
            },
            DIAL: {
                lines: [{ text: "A dial could be an ancient artifact, too." }],
                displayTime: 5000,
            },
            TSHIRT_WITH_SKULL: {
                lines: [{ text: "A T-shirt with a skull." }, { text: "My favorite one." }],
                displayTime: 5000,
            },
            KITTIE: {
                lines: [{ text: "Meowwww." }],
                displayTime: 3000,
            },
            GLASSES_3D: {
                lines: [{ text: "Dinosaurs looked amazing in 3D." }],
                displayTime: 5000,
            },
            POCKET_KNIFE: {
                lines: [{ text: "The ultimate teenage gadget." }],
                displayTime: 5000,
            },
            BASEBALL_CAP: {
                lines: [{ text: "Just my favorite baseball cap." }],
                displayTime: 5000,
            },
            BANDAGE: {
                lines: [{ text: "The ultimate cure" }, { text: "for playground battle wounds." }],
                displayTime: 5000,
            },
            MICROPHONE: {
                lines: [{ text: "Mic check. One, two... one, two..." }],
                displayTime: 5000,
            },
            RED_GUITAR: {
                lines: [{ text: "We definitely need more distortion!" }],
                displayTime: 5000,
            },
            PC: {
                lines: [
                    { text: "A 386 processor, 4 MB of RAM, and VGA graphics" },
                    { text: "were all you needed to have a great time." },
                ],
            },
            LIFE_PRESERVER: {
                lines: [{ text: "Does anyone need help?" }],
                displayTime: 5000,
            },
            COMPASS: {
                lines: [
                    { text: "An old compass." },
                    { text: "It supposedly belonged to my grandpa." },
                ],
                displayTime: 5000,
            },
            FIZZY_DRINK: {
                lines: [{ text: "A fizzy drink." }, { text: "I practically lived on this stuff." }],
                displayTime: 5000,
            },
            TEDDY_BEAR: {
                lines: [
                    { text: "Mr. Grumpy!" },
                    { text: "It's a little embarrassing," },
                    { text: "but I still miss him." },
                ],
            },
            WRENCH: {
                lines: [{ text: "This was exactly what my old bike needed." }],
                displayTime: 5000,
            },
            FIRE_EXTINGUISHER: {
                lines: [
                    { text: "It got dangerous" },
                    { text: "when Mr. Green's lab caught fire." },
                ],
            },
            RAINY_BOOTS: {
                lines: [{ text: "Perfect shoes for rainy days." }],
                displayTime: 5000,
            },
            PAPER_CLIP: {
                lines: [
                    { text: "Jimmy's crew was just him, Toby, and Nathan." },
                    { text: "Nathan could open any school locker with one of these." },
                ],
                offsetY: -10,
                displayTime: 8000,
            },
            FLOWER: {
                lines: [
                    { text: "Mom was a complete flower fanatic." },
                    { text: "She definitely had a green thumb." },
                ],
            },
            CALENDAR: {
                lines: [{ text: "July and August rule." }, { text: "Obviously." }],
                displayTime: 5000,
            },
            SUITCASE: {
                lines: [{ text: "Dad's stylish suitcase." }],
                displayTime: 5000,
            },
            PHOTOCOPIER: {
                lines: [
                    { text: "A photocopier in teachers' room." },
                    {
                        text: "According to legend, one student was once allowed to use it.",
                    },
                ],
            },
            SOCKS: {
                lines: [
                    { text: "Teenage feet should probably" },
                    { text: "come with a warning label." },
                ],
            },
            BASEBALL: {
                lines: [
                    { text: "Toby was the best athlete in Jimmy's crew." },
                    { text: "He was a great pitcher." },
                ],
            },
            SNEAKERS: {
                lines: [
                    {
                        text: "Sneakers. Grunge wasn't huge at our school,",
                    },
                    { text: "but it had fans." },
                ],
            },
            BARBELL: {
                lines: [
                    { text: "There was this guy everyone called Big Mike." },
                    {
                        text: "He practically lived at the gym. I preferred to keep my distance.",
                    },
                ],
            },
            NEWSPAPER: {
                lines: [
                    { text: "A local paper wrote about Jimmy after he won" },
                    {
                        text: "the state high school game development competition.",
                    },
                    { text: '"Lost Days of Spring" - he really did spend' },
                    {
                        text: "the whole spring making that platformer.",
                    },
                ],
                offsetY: -12,
                displayTime: 12000,
            },
            KITE: {
                lines: [
                    { text: "A kite. It belonged to the neighborhood kids." },
                    { text: "Dad finally got it off the roof months later." },
                ],
            },
            PELICAN: {
                lines: [
                    { text: "That cheap plastic thing stood" },
                    { text: "in Mrs. Brown's garden for decades." },
                ],
            },
            PAPER_PLANE: {
                lines: [
                    { text: "None of mine ever landed in a storm drain." },
                    {
                        text: "As far as I know, there were no creepy clowns around.",
                    },
                ],
            },
            ENVELOPE: {
                lines: [
                    { text: "I spent years waiting for" },
                    { text: "my invitation to magic school." },
                ],
            },
            SANTA_HAT: {
                lines: [
                    { text: "I'll never forget how Jimmy" },
                    { text: "ruined Christmas for me in first grade" },
                    { text: "by telling me Santa wasn't real." },
                ],
            },
            MAGNET: {
                lines: [{ text: '"Science Beach"' }, { text: "We thought it was hilarious." }],
                displayTime: 5000,
            },
            DRAWING_PIN: {
                lines: [{ text: "I don't recommend sitting on it." }],
                displayTime: 5000,
            },
            TRIANGLE: {
                lines: [
                    { text: "Ah, Mrs. Pines' music classes..." },
                    { text: "and the thrill of singing" },
                    {
                        text: "Twinkle, Twinkle, Little Star for the 154th time.",
                    },
                ],
            },
            BAG: {
                lines: [{ text: "Just my school backpack." }],
                displayTime: 5000,
            },
            GIFT: {
                lines: [
                    {
                        text: "My twelfth birthday gift from Jimmy - a skateboard.",
                    },
                    { text: "I rode it for years." },
                ],
            },
            CALCULATOR: {
                lines: [
                    { text: "Did you know there used to be" },
                    {
                        text: "calculators you could play Snake on?",
                    },
                ],
            },
        },
    },
    LEVEL_2: {
        INTRO: {
            title: {
                text: "Lost Days Of Spring v3.0 - level 002",
                color: "#ffffff",
            },
            lines: [
                {
                    text: "Don't forget the",
                    color: "#ffffff",
                },
                {
                    segments: [
                        { text: "coins", color: "#f5c542" },
                        { text: ", ", color: "#ffffff" },
                        { text: "splinters", color: "#5ce8d0" },
                        { text: " and ", color: "#ffffff" },
                        { text: "artifacts", color: "#4772da" },
                        { text: ".", color: "#ffffff" },
                    ],
                },
                {
                    text: "Go, go, go!",
                    color: "#ffffff",
                },
            ],
        },
        MEMORY001: {
            lines: [
                { text: "That was the party Jimmy skipped because" },
                { text: "he was working on Lost Days Of Spring." },
                { text: "" },
                { text: "That's when it all started to fall apart..." },
            ],
        },
        MEMORY002: {
            lines: [
                { text: "Jimmy always loved computers and technology" },
                { text: "He got me interested in them, too." },
            ],
        },
        MEMORY003: {
            lines: [
                { text: "That maze was strange." },
                { text: "I feel like it told me something about my brother Jimmy." },
                { text: '"Sometimes a passion can turn into an obsession."' },
                { text: "Those were his own words." },
            ],
        },
        MEMORY004: {
            lines: [
                { text: "In our comics, the Swarm was intelligent." },
                { text: "But was it conscious?" },
                { text: "" },
                { text: "That was the big question in our story." },
                { text: "I mean, what is consciousness?" },
                { text: "" },
                { text: "Is AI conscious?" },
            ],
        },
        MEMORY005: {
            lines: [
                { text: "Did I mention that Jimmy worked" },
                { text: "for an AI company as an adult?" },
                { text: "Back then, AI was still in its early days." },
            ],
        },
        MEMORY006: {
            lines: [{ text: "Finally..." }],
        },
        MEMORY007: {
            lines: [
                {
                    text: "Captain Solaris was the main character in our Noise from Outer Space saga.",
                },
                { text: "I created him after reading one of Stanislaw Lem's books." },
                { text: "" },
                { text: "He was practical and smart." },
                { text: "" },
                { text: "He traveled across the galaxy alone," },
                { text: "trying to find out what the Swarm really was." },
            ],
        },
        MEMORY008: {
            lines: [
                { text: "Nathan and Toby were always Jimmy's two best friends." },
                { text: "" },
                { text: "Nathan was a geek too. He also loved computers." },
                { text: "Jimmy understood new things really quickly." },
                { text: "Nathan did his best to keep up with him." },
                { text: "" },
                { text: "Toby was probably the most typical teenager in the crew." },
                { text: "He was pretty popular at school." },
                { text: "" },
                { text: "Jimmy chose to be an outsider." },
                { text: "Nathan was a lost kid who admired Jimmy for how smart he was." },
            ],
        },
        ARTIFACTS: {
            CD001: {
                lines: [
                    { text: "This CD's got a bunch of screensavers Jimmy made." },
                    { text: "Anyone even still remember what a screensaver is?" },
                ],
            },
            CD002: {
                lines: [{ text: "SWARM Operating System, build 0.342313." }],
                displayTime: 5000,
            },
            CD003: {
                lines: [
                    { text: "SWARM Operating System, build 0.419426." },
                    { text: "Early alpha. Do not access." },
                ],
                offsetY: -11,
            },
            CD004: {
                lines: [
                    { text: "SWARM Operating System, build 0.94371" },
                    { text: "" },
                    {
                        text: "An intelligent algorithm that searches the web and collects information about the mankind.",
                    },
                    {
                        text: "A simple language model that uses this information to imitate human personality.",
                    },
                    { text: "" },
                    { text: "The first step toward real AI." },
                    { text: "" },
                    { text: "By Jimmy La Mehr." },
                ],
                offsetY: -12,
                displayTime: 12000,
            },
            CASSETTE001: {
                lines: [
                    { text: "You could get games on these, too!" },
                    { text: "A buddy of mine had a Commodore 64." },
                    { text: "We'd hit Play and hold our breath, " },
                    { text: "hoping the game would load." },
                ],
                displayTime: 10000,
            },
            CASETTE002: {
                lines: [{ text: "Tangerine Dream - Electronic Meditation" }],
                displayTime: 5000,
            },
            CASETTE003: {
                lines: [{ text: "Radiohead - OK Computer" }],
                displayTime: 5000,
            },
            CASETTE004: {
                lines: [{ text: "The biggest grunge hits of the summer of '96." }],
                displayTime: 5000,
            },
            CASETTE005: {
                lines: [{ text: "Voivod - Nothingface" }],
                displayTime: 5000,
            },
            CASETTE006: {
                lines: [
                    { text: "A recording from the Geek Alpha club." },
                    { text: "Jimmy, Nathan, and Toby talk about AI algorithms in video games." },
                    { text: "" },
                    { text: "July 17, 1996." },
                ],
            },
            BATTERY001: {
                lines: [{ text: "You have no idea how useful these were." }],
                displayTime: 5000,
            },
            WALKIE_TALKIE001: {
                lines: [{ text: "Before the smartphone era began..." }],
                displayTime: 5000,
            },
            LIFESAVER001: {
                lines: [{ text: "That could actually be helpful here." }],
                displayTime: 5000,
            },
            PENDRIVE001: {
                lines: [
                    { text: "Jimmy gave me this flash drive years ago," },
                    { text: "after he stopped using it." },
                    { text: "I kept my MP3 collection on it." },
                ],
            },
            NOTEBOOK001: {
                lines: [
                    { text: "Jimmy and I drew the first panels of" },
                    { text: "'Noise from Outer Space' in this notebook when we were kids." },
                    { text: "" },
                    { text: "Years later, when I was an adult, an established publisher" },
                    { text: "released it as a proper comic series." },
                ],
                offsetY: -11,
                displayTime: 12000,
            },
            NOTE001: {
                lines: [
                    { text: "I've always loved computers." },
                    { text: "But sometimes a passion " },
                    { text: "can turn into an obsession..." },
                    { text: "- J." },
                ],
                offsetY: -10,
            },
            NOTE002: {
                lines: [
                    { text: "My parents won't be home on August 15," },
                    { text: "so I'm organizing a party at my place." },
                    { text: "Maybe we'll finally get out of the losers' club." },
                    { text: "" },
                    { text: "It's gonna be AWESOME. You gotta be there Jimmy." },
                    { text: "" },
                    { text: "See ya, Nathan" },
                ],
                offsetY: -11,
                displayTime: 12000,
            },
            NOTE003: {
                lines: [
                    { text: "Colin, have you ever dreamed of being free from your body?" },
                    { text: "Wouldn't it be wonderful to exist as an idea?" },
                    { text: "Just data in the cloud, without the limits of a body." },
                    { text: "You could be in many places at once." },
                    { text: "You could store information instantly and never forget anything." },
                    { text: "" },
                    { text: "You could be like the Swarm…" },
                    { text: "" },
                    { text: "- J." },
                ],
                offsetY: -12,
                displayTime: 14000,
            },
            NOTE004: {
                lines: [
                    { text: "Colin, do you remember the very" },
                    { text: "first 'Noise from Outer Space' comic?" },
                    { text: "Remember how we got the idea for the Swarm?" },
                    { text: "Nathan loved it!" },
                    { text: "" },
                    { text: "- J." },
                ],
                offsetY: -10,
                displayTime: 10000,
            },
            DISK001: {
                lines: [
                    { text: "Turbo Pascal." },
                    { text: "My brother Jimmy used it to write his first games." },
                ],
            },
            DISK002: {
                lines: [{ text: "Norton Commander." }],
                displayTime: 3000,
            },
            DISK003: {
                lines: [{ text: "Lost Days Of Spring." }, { text: "Patch v 1.1" }],
                displayTime: 5000,
            },
            DISK004: {
                lines: [
                    { text: "The best collection of computer" },
                    { text: "viruses by Jimmy La Mehr." },
                ],
                displayTime: 5000,
            },
            DISK005: {
                lines: [{ text: "Lost Days Of Spring v 2.0 Disk 1/7" }],
                displayTime: 5000,
            },
            DISK006: {
                lines: [{ text: "Lost Days Of Spring v 2.0 Disk 2/7" }],
                displayTime: 5000,
            },
            DISK007: {
                lines: [{ text: "Lost Days Of Spring v 2.0 Disk 3/7" }],
                displayTime: 5000,
            },
            DISK008: {
                lines: [{ text: "Lost Days Of Spring v 2.0 Disk 4/7" }],
                displayTime: 5000,
            },
            DISK009: {
                lines: [{ text: "Lost Days Of Spring v 2.0 Disk 5/7" }],
                displayTime: 5000,
            },
            DISK010: {
                lines: [{ text: "Lost Days Of Spring v 2.0 Disk 6/7" }],
                displayTime: 5000,
            },
            DISK011: {
                lines: [{ text: "Lost Days Of Spring v 2.0 Disk 7/7" }],
                displayTime: 5000,
            },
            DISK012: {
                lines: [{ text: "Lost Days Of Spring - Version 2.1 Patch" }],
                displayTime: 5000,
            },
            DISK013: {
                lines: [
                    { text: "A floppy disk with the MIDI files for Lost Days Of Spring." },
                    { text: "Of the two of us, I was definitely the more musical one." },
                    { text: "I wrote all the music for this platformer." },
                ],
                displayTime: 12000,
            },
            DISK014: {
                lines: [{ text: "A collection of essential algorithms by Jimmy La Mehr." }],
                displayTime: 5000,
            },
            DISK015: {
                lines: [{ text: "Lost Days Of Spring — Additional Level Pack — Disk 1/4" }],
                displayTime: 5000,
            },
            DISK016: {
                lines: [{ text: "Lost Days Of Spring — Additional Level Pack — Disk 2/4" }],
                displayTime: 5000,
            },
            DISK017: {
                lines: [{ text: "Lost Days Of Spring — Additional Level Pack — Disk 3/4" }],
                displayTime: 5000,
            },
            DISK018: {
                lines: [{ text: "Lost Days Of Spring — Additional Level Pack — Disk 4/4" }],
                displayTime: 5000,
            },
            CHIP001: {
                lines: [{ text: "A Z80 chip. Looks like a bug that learned math." }],
                displayTime: 5000,
            },
            MOUSE001: {
                lines: [
                    { text: "An old computer mouse." },
                    { text: "Probably the kind with a ball inside!" },
                ],
            },
            UFO001: {
                lines: [{ text: "They exist." }],
                displayTime: 3000,
            },
            VRHEADSET001: {
                lines: [
                    { text: "Back then, we pictured" },
                    { text: "virtual reality a little differently." },
                ],
                displayTime: 5000,
            },
            GAMEBOY001: {
                lines: [{ text: "Even Dad used to play Mario now and then." }],
                displayTime: 5000,
            },
            FOLDER001: {
                lines: [
                    { text: "At first, I kept all my games in a folder called 'New Folder'." },
                    { text: "Then Jimmy showed me how to organize my files." },
                ],
            },
            CRT001: {
                lines: [{ text: "An old CRT monitor." }],
                displayTime: 3000,
            },

            SCREW001: {
                lines: [
                    { text: "A screw from our PC. Funny how I still remember" },
                    { text: "exactly what those screws looked like." },
                ],
            },
            SCREW002: {
                lines: [
                    { text: "Another screw for the collection." },
                    { text: "I'll have a whole PC put together in a while." },
                ],
            },
            POWERCABLE001: {
                lines: [{ text: "Just the power cable from our PC." }],
                displayTime: 5000,
            },
            REDFLAG001: {
                lines: [{ text: "A red flag means no swimming." }, { text: "Yeah, very funny." }],
            },
            YING001: {
                lines: [
                    { text: "An ancient Chinese symbol of balance." },
                    { text: "Maybe that's exactly what was missing..." },
                ],
                displayTime: 5000,
            },
            CALCULATOR001: {
                lines: [{ text: "A lifesaver in math class." }],
                displayTime: 3000,
            },
            THERMALPASTE001: {
                lines: [
                    { text: "Thermal paste for the CPU. You know what real gambling is?" },
                    { text: "Overclocking a Pentium to get Max Payne running." },
                    { text: "And hoping your PC doesn't go up in smoke." },
                ],
                displayTime: 11000,
            },
            SWARM001: {
                lines: [
                    { text: "This is how we pictured the Swarm from" },
                    { text: "'Noise from Outer Space', sealed inside a special container" },
                ],
                offsetY: -10,
                displayTime: 8000,
            },
            SWARM002: {
                lines: [
                    { text: "Do you know what the Swarm is?" },
                    { text: "The Swarm is emergence in its purest form." },
                    { text: "A collective mind in perfect harmony." },
                    { text: "The Swarm is power." },
                    { text: "The Swarm is a mystery..." },
                ],
                offsetY: -10,
                displayTime: 12000,
            },
            SWARM003: {
                lines: [
                    { text: "A little piece broke off. It kept" },
                    { text: "moving like it knew where it was going." },
                ],
                offsetY: -10,
            },
            SWARM004: {
                lines: [
                    { text: "Another specimen of the Swarm." },
                    { text: "It looks like a little green star." },
                ],
                offsetY: -10,
            },
            SWARM005: {
                lines: [
                    { text: "I thought I saw a face in this one." },
                    { text: "Then it made the same face I was making." },
                ],
                offsetY: -10,
            },
            SWARM006: {
                lines: [
                    { text: "The Swarm took the shape" },
                    { text: "of a computer processor. Interesting..." },
                ],
            },
            SWARM007: {
                lines: [
                    { text: "A piece of a meteorite covered in the Swarm." },
                    { text: "This is how the Swarm traveled across the galaxy," },
                    { text: "causing all kinds of trouble." },
                    { text: " " },
                    { text: "That's how many of Captain Solaris's adventures began." },
                    { text: "He was an expert on the Swarm." },
                ],
                offsetY: -11,
                displayTime: 12000,
            },
            TV001: {
                lines: [
                    { text: "When we stayed at Grandma's over the summer," },
                    { text: "she'd let us watch MacGyver." },
                    { text: "I loved that guy. And Grandma, of course." },
                ],
                displayTime: 9000,
            },
            SEVENBALL: {
                lines: [{ text: "Seven's always been my lucky number." }],
                displayTime: 4000,
            },
            LIBRARYCARD001: {
                lines: [
                    { text: "My card for the neighborhood library!" },
                    { text: "I finally found it!" },
                ],
                displayTime: 6000,
            },
            REDBUTTON001: {
                lines: [{ text: "A big red button." }, { text: "Tough choices can be... tough." }],
                displayTime: 5000,
            },
            GREENBUTTON001: {
                lines: [{ text: "A big green button." }],
                displayTime: 3000,
            },
            MOUSE002: {
                lines: [{ text: "A stylish black computer mouse." }],
                displayTime: 3000,
            },
            SCREWDRIVER001: {
                lines: [
                    { text: "Now I can actually put a PC together all by myself!" },
                    { text: "Jimmy was figuring this stuff out back in the '90s." },
                ],
                displayTime: 9000,
            },
            LOCK001: {
                lines: [
                    { text: "Padlock. Just like the ones" },
                    { text: "we used on our lockers at school." },
                ],
                displayTime: 5000,
            },
            TUXEDO001: {
                lines: [{ text: "This is exactly what I wore to prom." }],
                displayTime: 4000,
            },
            BOX001: {
                lines: [
                    { text: "And our Voodoo 3 graphics card came in a box just like this." },
                    { text: "We'd been waiting forever for that thing." },
                ],
                displayTime: 8000,
            },
            GIFT001: {
                lines: [
                    { text: "And this is what I gave Jimmy for his birthday." },
                    { text: "A whopping 64 MB of RAM!" },
                ],
                displayTime: 6000,
            },

            HEADPHONES001: {
                lines: [{ text: "Perfect for playing first-person shooters." }],
                displayTime: 4000,
            },
            CONSOLE001: {
                lines: [{ text: "Jimmy's old handheld console." }],
                displayTime: 3000,
            },
            CONSOLE002: {
                lines: [
                    { text: "Nathan loved computers and video games, too." },
                    { text: "He was the first in Jimmy's crew to have a console." },
                ],
                offsetY: -10,
            },
            PROCESSOR001: {
                lines: [{ text: "INTEL PENTIUM 200 MMX" }],
                displayTime: 4000,
            },
            PROCESSOR002: {
                lines: [
                    { text: "A Pentium III from 2002." },
                    { text: "This one was made for servers." },
                ],
                displayTime: 4000,
            },
            WEBCAM001: {
                lines: [{ text: "Our first webcam." }],
                displayTime: 3000,
            },
            LAPTOP001: {
                lines: [
                    { text: "I remember that old laptop." },
                    { text: "The motherboard was so messed up that even Jimmy couldn't fix it." },
                ],
            },
            BOOK001: {
                lines: [{ text: "Graphics Programming in Turbo Pascal 6.0" }],
                displayTime: 4000,
            },
            BOOK002: {
                lines: [{ text: "2001: A Space Odyssey - Arthur C. Clarke" }],
                displayTime: 4000,
            },
            BOOK003: {
                lines: [{ text: "Simulacra and Simulation - Jean Baudrillard" }],
                displayTime: 4000,
            },
            TABLEWARE001: {
                lines: [
                    { text: "Aunt Meggy had a whole" },
                    { text: "set of gold dishes. Luxury!" },
                ],
                displayTime: 5000,
            },
            TABLEWARE002: {
                lines: [{ text: "A spoon from Aunt Meggy set." }],
                displayTime: 3000,
            },
            TABLEWARE003: {
                lines: [{ text: "A gold fork from Aunt Meggy set." }],
                displayTime: 3000,
            },
            HEADPHONES002: {
                lines: [
                    { text: "These were my favorite headphones" },
                    { text: "back when I was a teenager. I still remember" },
                    { text: "Jimmy playing me some grunge on them!" },
                ],
                displayTime: 9000,
            },
            TICKET001: {
                lines: [{ text: "A ticket to see the new Star Wars movie!" }],
                displayTime: 4000,
            },
            TOOTHBRUSH001: {
                lines: [
                    { text: "You could use a toothbrush" },
                    { text: "to clean dust out of a PC, too." },
                ],
                displayTime: 5000,
            },
            SWEATER001: {
                lines: [
                    { text: "My old sweater. It looks like" },
                    { text: "something Freddy Krueger would wear." },
                ],
            },
            GLASSESS001: {
                lines: [{ text: "Jimmy's glasses from his school days." }],
                displayTime: 4000,
            },
            CIGARETTE001: {
                lines: [
                    { text: "Our director smoked these all the time." },
                    { text: "Luckily, I never started smoking them." },
                ],
            },
            DESK001: {
                lines: [{ text: "We had desks just like this at our school." }],
                displayTime: 5000,
            },
            CHAIR001: {
                lines: [
                    { text: "I'll remember these uncomfortable" },
                    { text: "school chairs for the rest of my life." },
                ],
            },
            PENCIL001: {
                lines: [
                    { text: "A 2B pencil. We used it to draw" },
                    { text: "the first panels of 'Noise from Outer Space'." },
                ],
            },
            CASH001: {
                lines: [
                    { text: "$524. The first money I earned from" },
                    { text: "our 'Noise from Outer Space' comics." },
                    { text: "I still remember the exact amount." },
                ],
                displayTime: 8000,
            },
            MARBLES001: {
                lines: [
                    { text: "We used to play with these after school." },
                    { text: "If you knocked a marble out of the circle, you got to keep it." },
                ],
            },
            AQUARIUM001: {
                lines: [
                    { text: "Jimmy's friend Toby had a huge" },
                    { text: "aquarium with some really exotic fish." },
                ],
            },
            BOXING001: {
                lines: [
                    { text: "Remember Big Mike?" },
                    { text: "The guy from the gym?" },
                    { text: "Did I mention he practiced boxing, too?" },
                ],
            },
            LUNCHBAG001: {
                lines: [{ text: "My school lunch bag." }, { text: "Inside are Mom's cookies!" }],
                displayTime: 5000,
            },
            MAGNET001: {
                lines: [
                    { text: "Did you know a strong magnet" },
                    { text: "can erase data on a floppy disk?" },
                ],
                displayTime: 6000,
            },
            SHOELACE001: {
                lines: [
                    { text: "Just a shoelace from a sneaker." },
                    { text: "There was a whole collection of shoes" },
                    { text: "hanging from a nearby power line." },
                ],
            },
            LIGHTER001: {
                lines: [
                    { text: "'Twisted firestarter' - parents in the ’90s " },
                    { text: "didn't exactly love rave music." },
                ],
            },
            RED_GUITAR001: {
                lines: [
                    { text: "My red Fender Stratocaster." },
                    { text: "I got it in 2001, and I still have it." },
                ],
            },
            MARBLES002: {
                lines: [{ text: "One marble." }],
            },
            MARBLES003: {
                lines: [{ text: "Two marbles." }],
            },
            MARBLES004: {
                lines: [{ text: "Three marbles." }],
            },
            DICE001: {
                lines: [
                    { text: "For a while, I was obsessed" },
                    { text: "with dungeon crawlers." },
                ],
                displayTime: 5000,
            },
            DICE002: {
                lines: [
                    { text: "Jimmy's friend Nathan loved" },
                    { text: "playing Dungeons & Dragons." },
                ],
            },
            NEWSPAPER001: {
                lines: [
                    { text: "There was a time when my brother bought" },
                    { text: "every gaming magazine that came out." },
                ],
            },
            NEWSPAPER002: {
                lines: [
                    { text: "PC Maniac." },
                    { text: "How to Set Up Your Own Server and Store Your Data in the Cloud." },
                ],
            },
            YARN001: {
                lines: [{ text: "Do you know how the yarn trick works?" }],
            },
            SIXBALL001: {
                lines: [{ text: "If man is five, then the devil is six." }],
                displayTime: 5000,
            },
            PAPERCLIP001: {
                lines: [
                    { text: "Remember Tamagotchi?" },
                    { text: "You could reset it with a paper clip." },
                ],
                displayTime: 5000,
            },
            VINYL001: {
                lines: [
                    { text: "Genesis - Selling England by the Pound." },
                    { text: "Another vinyl from daddy's collection." },
                ],
            },
            SPEAKER001: {
                lines: [{ text: "More bass!" }],
                displayTime: 3000,
            },
            JOYSTICK001: {
                lines: [
                    { text: "Old-school joystick. Now that's retro!" },
                    { text: "I played so many games with this thing." },
                ],
                displayTime: 8000,
            },
            WALKMAN001: {
                lines: [
                    { text: "My first Walkman. So many memories." },
                    { text: "I played that Pearl Jam tape so many times it wore out." },
                ],
                displayTime: 8000,
            },
            ROBOTTOY001: {
                lines: [
                    { text: "Our old toy robot." },
                    { text: "Can you believe Jimmy even reprogrammed this thing?" },
                    { text: "" },
                    { text: "After the update, it swore so much that Mom" },
                    { text: "told us to put it away and never turn it on again." },
                ],
                displayTime: 12000,
            },
            YOYO001: {
                lines: [
                    { text: "A yo-yo! Remember how everyone" },
                    { text: "wanted one in the late '90s?" },
                ],
                displayTime: 5000,
            },
            BIKE001: {
                lines: [{ text: "I want to ride my bicycle." }],
                displayTime: 3000,
            },
            FISHINGROD001: {
                lines: [{ text: "Dad liked to fish." }, { text: "It was just a hobby for him." }],
            },
            LEAFLET001: {
                lines: [
                    { text: "A price list from a computer store in 1999." },
                    { text: "$169 for a 2.1 GB hard drive." },
                    { text: "Wow, it’s hard to believe how much technology has changed." },
                ],
                displayTime: 9000,
            },
            LAPTOP002: {
                lines: [{ text: "Just Jimmy's old laptop." }],
                displayTime: 3000,
            },
            HIPFLASK001: {
                lines: [
                    { text: "Big Mike had one of these." },
                    { text: "He was always showing it off." },
                    { text: "He wasn’t a nice guy." },
                ],
            },
            PAPERAIRPLANE001: {
                lines: [
                    { text: "This one flew twice as high as a normal paper plane." },
                    { text: "I made the first version." },
                    { text: "Jimmy turned it into a little miracle of engineering." },
                ],
            },
            FLASHLIGHT001: {
                lines: [{ text: "It's pretty dark here." }, { text: "This could be useful." }],
                displayTime: 5000,
            },
            LEATHERJACKET001: {
                lines: [
                    { text: "Toby's Leather Jacket." },
                    { text: "Toby was the most social guy in Jimmy’s crew." },
                    { text: "Jimmy and Nathan spent a lot more time alone." },
                ],
                displayTime: 8000,
            },
            BASEBALLCAP001: {
                lines: [
                    { text: "Nathan's Baseball Cap." },
                    { text: "I think Nathan was Jimmy's best friend." },
                    { text: "When Jimmy didn’t come to that house party," },
                    { text: "Nathan just fell apart." },
                    { text: "" },
                    { text: "That night changed everything." },
                ],
                offsetY: -11,
                displayTime: 10000,
            },
            HOCKEYHELMET001: {
                lines: [
                    { text: "Toby's Hockey Helmet." },
                    { text: "That guy was really serious about hockey." },
                ],
                displayTime: 5000,
            },
        },
    },
};

export function getExitLevelLines(hasEnoughCoins, hasEnoughSplinters, hasEnoughArtifacts) {
    if (hasEnoughCoins && hasEnoughSplinters && hasEnoughArtifacts) {
        return MESSAGES.EXIT.READY;
    }
    const lines = [];
    if (!hasEnoughCoins) {
        lines.push(MESSAGES.EXIT.NOT_ENOUGH_COINS);
    }
    if (!hasEnoughSplinters) {
        lines.push(MESSAGES.EXIT.NOT_ENOUGH_SPLINTERS);
    }
    if (!hasEnoughArtifacts) {
        lines.push(MESSAGES.EXIT.NOT_ENOUGH_ARTIFACTS);
    }
    lines.push(MESSAGES.EXIT.COMPLETION_REQUIRED);
    return lines;
}
