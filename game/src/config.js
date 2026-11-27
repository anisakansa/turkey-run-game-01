// Every tuning number and colour in one place. The playfield is a fixed 1280x720 logical
// area; the renderer scales it to the window, so no rule below depends on the screen size.

export const FIELD = { width: 1280, height: 720, groundY: 664 };

/** The simulation's fixed step, in seconds: 60 updates a second whatever the display's rate. */
export const STEP = 1 / 60;

/** The three running lanes: the turkey's feet rest on one of these y values. */
export const LANES = [528, 592, 656];
export const LANE_COUNT = 3;

export const TURKEY = {
  x: 300,
  width: 64,
  height: 62,
  laneSwitchSeconds: 0.16,
  jumpVelocity: -1000,
  gravity: 2200,
  invulnerable: 1.5,
};

export const LIVES = 3;

/** Distance in metres the turkey must cover to reach the open back door and escape. */
export const ESCAPE_DISTANCE = 1000;
/** Pixels of scroll per metre of distance. */
export const PX_PER_METRE = 10;

export const SPEED = {
  base: 300,
  perStage: 34,
  gravyBoost: 130,
  gravySeconds: 3,
};

export const FARMER = {
  startGap: 260,
  chasePerSecond: 3,
  chasePerStage: 1.5,
  spotMultiplier: 2.5,
  spotSeconds: 1.5,
  hitClosesGap: 55,
  hideResetsGap: 210,
  gravySlipsGap: 100,
  catchGap: 0,
};

export const SPAWN = {
  obstacleInterval: 1.15,
  obstacleIntervalScale: 0.86,
  minObstacleInterval: 0.42,
  pickupInterval: 1.7,
  hayInterval: 13,
};

export const SCORE = {
  perMetre: 1,
  corn: 10,
  hide: 50,
  stage: 100,
  escape: 500,
};

/** Stage boundaries in metres, and what each stage is called and throws at the turkey. */
export const STAGES = [
  { from: 0, name: 'FARMYARD', banner: 'THE FARMYARD — run, turkey, run!' },
  { from: 300, name: 'GARDEN', banner: 'THE GARDEN — the knives are out!' },
  { from: 650, name: 'KITCHEN', banner: 'THE KITCHEN — dodge the oven!' },
];

export const PALETTE = {
  skyTop: '#f7b733',
  skyMid: '#fc9d6b',
  skyBottom: '#ffe3b3',
  sun: '#fff3c4',
  cloud: '#fff8ec',
  hillFar: '#c98a4b',
  hillNear: '#a86532',
  ground: '#8a5a2b',
  groundTop: '#b5773a',
  grass: '#7fae4c',
  leaf: ['#e07b39', '#e8a33c', '#c94f2e', '#f2c94c'],
  fence: '#6e4520',
  fenceLight: '#8a5a2b',
  pumpkin: '#e07b39',
  pumpkinDark: '#b85c22',
  hay: '#e8c25a',
  hayDark: '#c99b3f',
  corn: '#f2c94c',
  cornHusk: '#5da24a',
  knifeBlade: '#d7dde6',
  knifeHandle: '#3a2a1a',
  oven: '#2b2b30',
  ovenDoor: '#4a4a52',
  flame: ['#ffdd55', '#ff9933', '#ff5522'],
  turkeyBody: '#8a5230',
  turkeyDark: '#6e3f22',
  turkeyTail: ['#a0522d', '#d2691e', '#e8a33c', '#c94f2e', '#f2c94c'],
  turkeyHead: '#e8e0d0',
  turkeyWattle: '#e5534b',
  turkeyBeak: '#f2a93b',
  farmerHat: '#d9b23c',
  farmerShirt: '#c94f2e',
  farmerOveralls: '#3b5a8a',
  farmerSkin: '#e8b98a',
  panel: 'rgba(43, 24, 8, 0.82)',
  panelEdge: '#f2c94c',
  text: '#fff6e6',
  textDark: '#3a2410',
  muted: '#d9b98a',
  danger: '#ff5522',
  good: '#7fd66a',
};

export const FONT = '"Trebuchet MS", "Segoe UI", system-ui, sans-serif';
export const FONT_DISPLAY = '"Trebuchet MS", "Segoe UI", system-ui, sans-serif';

/** Where the best score is kept between visits (this browser only). */
export const BEST_KEY = 'turkey-run.best';
