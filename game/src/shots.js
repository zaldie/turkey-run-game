// No Gravy Tonight! — staged scenes for the entry screenshots.
// Each shot is a real world state rendered by the game's own code (the kit's ?shot= pattern):
// no update loop runs, the frame is exactly what the renderer draws for that state.

import { GROUND_Y, RUN_LENGTH } from './config.js';
import { createWorld, TURKEY_X } from './world.js';

function base(seed) {
  const w = createWorld(seed);
  w.t = 2.4;
  return w;
}

export function makeShotWorld(kind) {
  if (kind === 'barn') {
    const w = base(11);
    w.state = 'play';
    w.distance = 690;
    w.scroll = w.distance * 9;
    w.score = 1640;
    w.lives = 3;
    w.catch = 66;
    w.zoneIdx = 1;
    w.turkey.runPhase = 3.4;
    w.turkey.y = GROUND_Y - 118; // mid-glide over the barrel
    w.turkey.gliding = true;
    w.turkey.jumps = 1;
    w.farmer.runPhase = 5.2;
    w.entities = [
      { type: 'barrel', x: w.scroll + 452 },
      { type: 'hay', x: w.scroll + 566, w: 84 },
      { type: 'knifeHang', x: w.scroll + 700 },
      { type: 'crates', x: w.scroll + 892 },
      { type: 'corn', x: w.scroll + 566, y: GROUND_Y - 168, taken: false },
      { type: 'corn', x: w.scroll + 614, y: GROUND_Y - 184, taken: false },
      { type: 'featherPickup', x: w.scroll + 796, y: GROUND_Y - 148, taken: false },
    ];
    return w;
  }
  if (kind === 'kitchen') {
    const w = base(23);
    w.state = 'play';
    w.distance = 1175;
    w.scroll = w.distance * 9;
    w.score = 4310;
    w.lives = 2;
    w.catch = 38;
    w.zoneIdx = 2;
    w.combo = 6;
    w.decoys = 1;
    w.turkey.runPhase = 7.8;
    w.turkey.sliding = true; // sliding under the flying knife — the set's third verb
    w.farmer.runPhase = 8.4;
    w.entities = [
      { type: 'oven', x: w.scroll + 560, flame: 0.92, phase: 0.6 },
      { type: 'knifeFly', x: w.scroll + 468, y: GROUND_Y - 102 },
      { type: 'pin', x: w.scroll + 756, rot: 2.2 },
      { type: 'corn', x: w.scroll + 660, y: GROUND_Y - 148, taken: false },
      { type: 'corn', x: w.scroll + 708, y: GROUND_Y - 168, taken: false },
      { type: 'corn', x: w.scroll + 756, y: GROUND_Y - 148, taken: false },
    ];
    w.floaters = [{ x: TURKEY_X + 16, y: GROUND_Y - 196, text: 'CLOSE CALL +100', col: '#aee6ff', t: 0.25 }];
    return w;
  }
  if (kind === 'end') {
    const w = base(37);
    w.state = 'escaped';
    w.distance = RUN_LENGTH;
    w.scroll = RUN_LENGTH * 9 - 690;
    w.score = 8640;
    w.lives = 2;
    w.catch = 30;
    w.zoneIdx = 2;
    w.stats = { corn: 23, nearMiss: 9, hits: 1, bestCombo: 11 };
    w.endT = 1.2;
    return w;
  }
  if (kind === 'caught') {
    const w = base(41);
    w.state = 'caught';
    w.distance = 812;
    w.scroll = w.distance * 9;
    w.score = 3980;
    w.lives = 0;
    w.catch = 100;
    w.zoneIdx = 1;
    w.stats = { corn: 14, nearMiss: 5, hits: 3, bestCombo: 7 };
    w.endT = 1.1;
    return w;
  }
  // title
  const w = base(7);
  w.state = 'title';
  w.distance = 130;
  w.scroll = 1150; // parallax offset: parks the barn at the left of the scene strip
  w.catch = 34;
  return w;
}
