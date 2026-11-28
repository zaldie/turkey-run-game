// No Gravy Tonight! — tuning constants.
// One run, three zones, one gate: Dawn Farmyard -> Lantern Barn -> the 425F Kitchen -> Pardon Gate.

export const W = 1024;
export const H = 640;
export const GROUND_Y = 528; // top surface of the ground the turkey runs on

export const RUN_LENGTH = 1500; // metres to the Pardon Gate
export const ZONES = [
  { key: 'farm', name: 'DAWN FARMYARD', from: 0, to: 500 },
  { key: 'barn', name: 'LANTERN BARN', from: 500, to: 1000 },
  { key: 'kitchen', name: '425°F KITCHEN', from: 1000, to: 1500 },
];

export const PX_PER_M = 9; // world pixels per metre of distance
export const BASE_SPEED = 315; // px/s the world scrolls at a clean run
export const GRAVITY = 2400;
export const JUMP_VEL = 905;
export const GLIDE_FALL = 130; // max fall speed while gliding

export const START_LIVES = 3;
export const MAX_LIVES = 4;

export const CATCH_MAX = 100;
export const CATCH_HIT = 22; // farmer gains this much when the turkey is hit
export const CATCH_RECOVER = 5.2; // per second the farmer falls back on a clean run
export const CATCH_MUD = 16; // per second gained while slogging through mud

export const DASH_TIME = 0.34;
export const DASH_COOLDOWN = 1.15;
export const DASH_SPEED_MULT = 1.85;

export const SCORE_CORN = 50;
export const SCORE_NEAR_MISS = 100;
export const SCORE_ZONE = 250;

export function zoneAt(distance) {
  for (const z of ZONES) if (distance < z.to) return z;
  return ZONES[ZONES.length - 1];
}
