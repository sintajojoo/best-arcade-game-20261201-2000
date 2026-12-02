// Nasi Goreng Panik — every tuning number and colour in one place.
// The playfield is a fixed 1280x720 logical area; the renderer scales it to
// the window, so no rule below depends on the screen size.
export const FIELD = { width: 1280, height: 720, counterY: 656 };

/** The simulation's fixed step, in seconds: 60 updates a second whatever the display's rate. */
export const STEP = 1 / 60;

export const WAJAN = {
  width: 144,
  height: 30,
  speed: 640,
  invulnerable: 1.6,
  y: 616,
};

export const LIVES = 3;

/** Points per good ingredient, before the combo multiplier. */
export const POINTS = { telur: 10, bawang: 10, kecap: 15, cabai: 15, ayam: 20, udang: 50 };

/** Falling things: how they spawn, how fast they fall, how often they are burnt. */
export const FALL = {
  baseSpeed: 195,
  speedPerWave: 24,
  speedJitter: 80,
  /** Seconds between spawns at wave 1; multiplied down each wave. */
  interval: 0.45,
  intervalScale: 0.9,
  minInterval: 0.16,
  /** Chance a spawn is a burnt lump (rises with the wave). */
  burntBase: 0.13,
  burntPerWave: 0.03,
  burntMax: 0.45,
  /** Chance a good spawn is the rare golden shrimp — always dropped near a burnt lump. */
  udangChance: 0.07,
};

/** A wave (one customer's order) is done once this many good ingredients are caught. */
export const WAVE = {
  quotaBase: 6,
  quotaPerWave: 2,
  /** Seconds of banner + breather between waves. */
  betweenSeconds: 2.6,
  /** Bonus points when an order is finished, times the wave number. */
  bonusPerWave: 50,
  max: 99,
};

/** Combo: every 4 catches in a row raises the multiplier by one, up to x5. */
export const COMBO = { perStep: 4, maxMultiplier: 5 };

/** How many falling things can exist at once; the pool is allocated once, at boot. */
export const POOL_SIZE = 72;

export const PALETTE = {
  wallTop: '#f7e3b8',
  wallBottom: '#e8b877',
  brick: '#b06a3b',
  brickDark: '#96552e',
  counter: '#7c4a21',
  counterTop: '#a06a35',
  lampGlow: '#ffd98a',
  pan: '#23272e',
  panRim: '#c8ccd4',
  panHandle: '#5a3a22',
  eggWhite: '#fff8ea',
  yolk: '#ffb703',
  onion: '#b388d9',
  onionSkin: '#8e5bb5',
  kecap: '#5a2d12',
  kecapLabel: '#f2e3c6',
  cabai: '#e63946',
  cabaiStem: '#2e7d32',
  ayam: '#f4a259',
  ayamBone: '#fff3e0',
  udang: '#ffb703',
  burnt: '#17181c',
  smoke: 'rgba(120,120,120,0.55)',
  steam: 'rgba(255,255,255,0.5)',
  flame: '#ff7b24',
  panel: 'rgba(24,16,8,0.72)',
  text: '#fff7e8',
  muted: '#d8c49a',
  danger: '#ff5252',
  gold: '#ffd23f',
};

export const FONT = '"Trebuchet MS", "Segoe UI", system-ui, sans-serif';

/** Where the best score is kept between visits (this browser only). */
export const BEST_KEY = 'nasi-goreng-panik.best';
