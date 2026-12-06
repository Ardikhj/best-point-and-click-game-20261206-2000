// The Lantern Keeper — every tuning number, colour and layout constant in one place.
// The playfield is a fixed 1280x720 logical area; the renderer scales it to the window,
// so no rule below depends on the screen size. The scene occupies y 0..600, the ground
// line is y 560, and the inventory strip sits at the bottom, y 612..708.

export const FIELD = { width: 1280, height: 720, groundY: 560, sceneBottom: 600 };

/** The simulation's fixed step, in seconds: 60 updates a second whatever the display's rate. */
export const STEP = 1 / 60;

/** Mara, the keeper: how fast she walks, how big she is drawn, how long a step sounds. */
export const MARA = {
  width: 46,
  height: 96,
  walkSpeed: 260,
  climbSpeed: 150,
  stepInterval: 0.32,
};

/** The lighthouse lamp: where its beam starts and how far it reaches. */
export const LAMP = { x: 1015, y: 196, beamLength: 900, beamWidth: 0.22 };

export const PALETTE = {
  skyTop: '#232347',
  skyMid: '#4a3a6b',
  skyLow: '#c96f4a',
  horizon: '#e89a5c',
  sea: '#1d3a4a',
  seaLight: '#2e5a6e',
  moon: '#f4e8c8',
  grass: '#3d5a3a',
  grassDark: '#2c4229',
  path: '#8a6f4d',
  cottageWall: '#e8d5a8',
  cottageRoof: '#8a4a3a',
  cottageTrim: '#6b3a2a',
  windowGlow: '#ffd97a',
  towerWhite: '#f0e8d8',
  towerRed: '#a83a2e',
  lampGlass: '#ffe9a8',
  beam: '#ffe9a8',
  cat: '#3a3a44',
  catBelly: '#6e6e7a',
  maraCloak: '#2e6b6b',
  maraHood: '#e8a34c',
  maraSkin: '#e8c49a',
  panel: '#1e1e2e',
  panelEdge: '#4a4a66',
  text: '#f2ead8',
  muted: '#b8b0a0',
  gold: '#f2c94c',
  danger: '#e5534b',
};

export const FONT = 'Georgia, "Times New Roman", serif';
export const UI_FONT = 'system-ui, -apple-system, "Segoe UI", sans-serif';

/** The two inventory objects Mara starts with or finds, in the order they appear. */
export const ITEMS = {
  oil: { id: 'oil', name: 'Oil Can', hint: 'Lamp oil, for the great lamp.' },
  key: { id: 'key', name: 'Brass Key', hint: 'Heavy, warm from the sun. It fits a lighthouse door.' },
};

/**
 * Hotspots: what the player can click, where they stand on screen, where Mara walks to
 * use them, and the verb the cursor shows. The lamp room is reached by climbing the tower
 * once the door stands open.
 */
export const HOTSPOTS = [
  {
    id: 'flowerpot',
    name: 'Flowerpot',
    verb: 'Look in',
    rect: { x: 500, y: 486, w: 92, h: 74 },
    standX: 556,
    glow: '#f2c94c',
  },
  {
    id: 'cat',
    name: 'Bram the cat',
    verb: 'Talk to',
    rect: { x: 678, y: 462, w: 128, h: 98 },
    standX: 742,
    glow: '#ffd97a',
  },
  {
    id: 'door',
    name: 'Lighthouse door',
    verb: 'Open',
    rect: { x: 972, y: 458, w: 96, h: 102 },
    standX: 1015,
    glow: '#e89a5c',
  },
  {
    id: 'lamp',
    name: 'Lamp room',
    verb: 'Tend the lamp',
    rect: { x: 940, y: 138, w: 150, h: 108 },
    standX: 1015,
    glow: '#ffe9a8',
  },
];

/** What Bram the cat says, remembering what Mara has already done. */
export const BRAM_LINES = {
  first: "Bram: 'The great lamp is dark, Mara. The ships can't see the rocks tonight.'",
  afterKey: "Bram: 'You found my key? I buried it... I mean, the flowers did.'",
  afterDoor: "Bram: 'Up you go, keeper. Mind the stairs — I counted ninety-seven of them.'",
  afterOil: "Bram: 'Smells like lamp oil. Light it before the fog rolls in!'",
  win: "Bram: 'There she burns! Best keeper on the whole coast.'",
};

/** Hints shown when Mara tries something that cannot work yet. */
export const HINTS = {
  doorLocked: 'Locked. The brass key must be somewhere in the garden.',
  lampLocked: 'The lamp room is up there — but the lighthouse door is locked.',
  lampDry: 'The lamp is dry as a bone. It needs oil first.',
  lampOiled: 'The lamp is oiled and ready. Light it!',
  potEmpty: 'Just geraniums now. And one very smug cat.',
  keyUsed: 'The door already stands open.',
  nothingHere: 'Nothing more to find here.',
};

/** How long, in seconds, a dialogue line and a hint stay on screen. */
export const DIALOGUE_SECONDS = 6;
export const HINT_SECONDS = 4;
