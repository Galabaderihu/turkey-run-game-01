// Gobble Dash — the numbers that tune the game.
//
// A turkey runs from the farmhouse to the woods, 1500 metres away, while
// the farmer gives chase. The player jumps ovens and fences, dodges the
// carving knives that drop from the sky, and grabs corn on the way.
// Everything here is a plain constant so the world, the renderer and the
// screenshot scenes all agree on the same game.

export const VIEW_W = 1280;
export const VIEW_H = 720;

// The dirt path the turkey runs on; the turkey's feet rest on this line.
export const GROUND_Y = 600;

// Where the turkey runs on screen (x stays fixed; the world scrolls).
export const TURKEY_X = 230;

// The escape: reach this distance and the turkey is free.
export const ESCAPE_DISTANCE_M = 1500;

// Speed in pixels per second, and how it grows with distance.
export const SPEED_START = 260;
export const SPEED_PER_100M = 9;
export const SPEED_MAX = 520;

// Jump physics: a high, floaty arc — high enough to clear an oven or a
// stuck knife with room to spare, short enough to feel snappy. Gravity
// pulls the turkey back to GROUND_Y.
export const JUMP_VELOCITY = -1000;
export const GRAVITY = 2400;

// How far behind the turkey the farmer starts (pixels), how far he may
// fall behind, and how fast the gap closes when the turkey is hit or
// opens while the turkey runs clean.
export const FARMER_GAP_START = 260;
export const FARMER_GAP_MAX = 420;
export const FARMER_GAP_HIT = 130;
export const FARMER_GAP_RECOVER_PER_S = 26;

// Lives, and how long the turkey blinks invincible after a hit.
export const LIVES_START = 3;
export const INVINCIBLE_S = 1.6;

// Pixels the turkey covers per metre, used to turn speed into distance.
export const PX_PER_M = 8;

// Spawning: the first obstacle appears after this many metres, then a
// new one every gap of metres drawn from the range below. The gap is
// wider than any one pattern, so patterns never overlap into a wall.
export const FIRST_OBSTACLE_M = 24;
export const SPAWN_GAP_MIN_M = 34;
export const SPAWN_GAP_MAX_M = 48;

// A falling knife is telegraphed this long before it lands, then sticks
// in the ground for this long. The stuck blade stands this tall: low
// enough for a good jump to clear it.
export const KNIFE_WARN_S = 0.75;
export const KNIFE_STICK_S = 0.55;
export const KNIFE_BLADE_H = 90;

// Corn is worth this many points a cob, on top of one point per metre.
export const CORN_POINTS = 10;

// Colours, kept in one place so the farmyard always matches itself.
export const COLORS = {
  skyTop: '#7ec8ee',
  skyBottom: '#dff3fb',
  sun: '#ffd94d',
  cloud: '#ffffff',
  hillFar: '#9ccb7a',
  hillNear: '#79b657',
  path: '#d9b380',
  pathEdge: '#b98d54',
  grass: '#5da244',
  barn: '#a63d2f',
  barnRoof: '#7d2c21',
  fence: '#8a6b45',
  turkeyBody: '#8a5a2b',
  turkeyDark: '#6e451f',
  turkeyHead: '#c98a4b',
  turkeyBeak: '#e8a13c',
  turkeyWattle: '#c0392b',
  turkeyTail: '#a06a35',
  farmerShirt: '#b03a2e',
  farmerSkin: '#e8b98a',
  farmerHat: '#5b4636',
  oven: '#7f8c8d',
  ovenDark: '#616a6b',
  ovenFire: '#ff8c1a',
  knifeBlade: '#dfe6e9',
  knifeHandle: '#4a2f1d',
  corn: '#f2c531',
  cornHusk: '#4e9b47',
  hudBg: 'rgba(16, 34, 64, 0.82)',
  hudText: '#ffffff',
  hudGold: '#ffd94d',
};
