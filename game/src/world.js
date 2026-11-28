// No Gravy Tonight! — game state and simulation. Rendering lives in render.js, art in art.js.

import {
  BASE_SPEED, CATCH_HIT, CATCH_MAX, CATCH_MUD, CATCH_RECOVER, DASH_COOLDOWN, DASH_SPEED_MULT,
  DASH_TIME, GLIDE_FALL, GRAVITY, GROUND_Y, JUMP_VEL, MAX_LIVES, PX_PER_M, RUN_LENGTH,
  SCORE_CORN, SCORE_NEAR_MISS, SCORE_ZONE, START_LIVES, zoneAt,
} from './config.js';

export const TURKEY_X = 300;

export function mulberry32(seed) {
  let a = seed >>> 0;
  return function () {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function createWorld(seed = (Math.random() * 1e9) | 0) {
  return {
    state: 'title', // title | play | caught | escaped
    t: 0,
    seed,
    rng: mulberry32(seed),
    scroll: 0,
    distance: 0,
    score: 0,
    lives: START_LIVES,
    catch: 18,
    zoneIdx: 0,
    banner: null, // { text, sub, t }
    turkey: {
      y: GROUND_Y, vy: 0, grounded: true, jumps: 0,
      sliding: false, gliding: false, runPhase: 0,
      dashT: 0, dashCD: 0, invulnT: 0, hiddenT: 0, hurtT: 0, inMud: false,
    },
    farmer: { runPhase: 0, decoyT: 0 },
    decoys: 2,
    entities: [],
    particles: [],
    floaters: [],
    nextSpawnX: 1050,
    endT: 0,
    stats: { corn: 0, nearMiss: 0, hits: 0, bestCombo: 0 },
    combo: 0,
  };
}

export function startRun(w) {
  const fresh = createWorld(w.seed);
  Object.assign(w, fresh);
  w.state = 'play';
  w.banner = { text: 'DAWN FARMYARD', sub: 'Outrun Farmer Bram — reach the Pardon Gate!', t: 2.2 };
}

const HAZARDS = {
  farm: ['fence', 'hay', 'fence', 'mud', 'hay'],
  barn: ['barrel', 'knifeHang', 'crates', 'barrel', 'hay', 'knifeHang'],
  kitchen: ['oven', 'knifeFly', 'pin', 'oven', 'pot', 'knifeFly'],
};

function spawnNext(w) {
  const zone = zoneAt(w.distance).key;
  const x = w.nextSpawnX;
  const roll = w.rng();
  if (roll < 0.22) {
    // a little arc of corn
    const n = 3 + ((w.rng() * 3) | 0);
    const lift = w.rng() < 0.5 ? 0 : 74;
    for (let i = 0; i < n; i++) {
      w.entities.push({ type: 'corn', x: x + i * 44, y: GROUND_Y - 42 - Math.sin((i / (n - 1)) * Math.PI) * lift, taken: false });
    }
    w.nextSpawnX += n * 44 + 190 + w.rng() * 160;
    return;
  }
  if (roll < 0.21 && w.lives < MAX_LIVES) {
    w.entities.push({ type: 'featherPickup', x, y: GROUND_Y - 96, taken: false });
    w.nextSpawnX += 260;
    return;
  }
  const table = HAZARDS[zone];
  const type = table[(w.rng() * table.length) | 0];
  const e = { type, x, passed: false, hitDone: false };
  if (type === 'mud') e.w = 92 + w.rng() * 50;
  if (type === 'oven') e.phase = w.rng() * 2.6;
  if (type === 'knifeFly') e.y = GROUND_Y - 96 - w.rng() * 14;
  if (type === 'pot') { e.y = -50; e.falling = false; e.vy = 0; }
  w.entities.push(e);
  const gap = type === 'oven' ? 430 : 300 + w.rng() * 240;
  w.nextSpawnX += gap;
}

function burstFeathers(w, n, x, y, cols) {
  for (let i = 0; i < n; i++) {
    w.particles.push({
      x, y, vx: (w.rng() - 0.5) * 320, vy: -w.rng() * 300 - 60,
      rot: w.rng() * 6.28, vr: (w.rng() - 0.5) * 9, t: 0, life: 0.7 + w.rng() * 0.5,
      col: cols[(w.rng() * cols.length) | 0], size: 4 + w.rng() * 5,
    });
  }
}

function floater(w, x, y, text, col = '#fff6e3') {
  // floaters born in the same moment (a crash that is also a close call)
  // stack upward instead of printing on top of each other
  const near = w.floaters.filter((f) => Math.abs(f.x - x) < 90).length;
  w.floaters.push({ x, y: y - near * 25, text, col, t: 0 });
}

function hitTurkey(w, why) {
  const tk = w.turkey;
  if (tk.invulnT > 0 || tk.dashT > 0) return;
  w.lives -= 1;
  w.stats.hits += 1;
  w.combo = 0;
  w.catch = Math.min(CATCH_MAX, w.catch + CATCH_HIT);
  tk.invulnT = 1.25;
  tk.hurtT = 0.5;
  burstFeathers(w, 10, TURKEY_X, tk.y - 30, ['#d97b29', '#b84a2b', '#fdf6dd']);
  floater(w, TURKEY_X + 10, tk.y - 96, why, '#ff9d8a');
  if (w.lives <= 0) {
    w.state = 'caught';
    w.endT = 0;
  }
}

// Axis-aligned overlap helpers, in screen space.
function overlaps(tk, ex, ew, ey, eh) {
  const tw = tk.sliding ? 62 : 52;
  const th = tk.sliding ? 30 : 64;
  const tx = TURKEY_X - tw / 2;
  const ty = tk.y - th;
  return tx < ex + ew && tx + tw > ex && ty < ey + eh && ty + th > ey;
}

export function update(w, dt, input, events) {
  w.t += dt;
  const tk = w.turkey;

  // particles & floaters always drift
  for (const p of w.particles) {
    p.t += dt; p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 900 * dt; p.rot += p.vr * dt;
  }
  w.particles = w.particles.filter((p) => p.t < p.life);
  for (const f of w.floaters) { f.t += dt; f.y -= 34 * dt; }
  w.floaters = w.floaters.filter((f) => f.t < 1.1);
  if (w.banner) { w.banner.t -= dt; if (w.banner.t <= 0) w.banner = null; }

  if (w.state === 'caught' || w.state === 'escaped') { w.endT += dt; return; }
  if (w.state !== 'play') return;

  // --- farmer pressure
  const fm = w.farmer;
  if (fm.decoyT > 0) {
    fm.decoyT -= dt;
    w.catch = Math.max(0, w.catch - 22 * dt);
  } else {
    fm.runPhase += dt * 11;
    w.catch -= CATCH_RECOVER * dt * (tk.hiddenT > 0 ? 2.6 : 1);
    if (tk.inMud) w.catch += CATCH_MUD * dt;
    // the farmer always creeps a little — standing clean is never fully safe
    w.catch += 0.45 * dt;
    w.catch = Math.max(0, Math.min(CATCH_MAX, w.catch));
  }
  if (w.catch >= CATCH_MAX) {
    w.state = 'caught';
    w.endT = 0;
    events.push('caught');
    return;
  }

  // --- turkey movement
  tk.dashCD = Math.max(0, tk.dashCD - dt);
  tk.invulnT = Math.max(0, tk.invulnT - dt);
  tk.hurtT = Math.max(0, tk.hurtT - dt);
  tk.hiddenT = Math.max(0, tk.hiddenT - dt);

  if (input.dashPressed && tk.dashCD <= 0 && tk.dashT <= 0) {
    tk.dashT = DASH_TIME;
    tk.dashCD = DASH_COOLDOWN;
    events.push('dash');
    burstFeathers(w, 5, TURKEY_X - 24, tk.y - 24, ['#fdf6dd', '#e8a13a']);
  }
  tk.dashT = Math.max(0, tk.dashT - dt);

  tk.sliding = !!input.slideHeld && tk.grounded;
  if (input.jumpPressed && tk.jumps < 2) {
    tk.vy = -JUMP_VEL * (tk.jumps === 1 ? 0.82 : 1);
    tk.jumps += 1;
    tk.grounded = false;
    events.push('jump');
  }
  tk.gliding = !tk.grounded && tk.vy > 0 && !!input.jumpHeld && tk.jumps >= 1;
  if (!tk.grounded) {
    tk.vy += GRAVITY * dt;
    if (tk.gliding) tk.vy = Math.min(tk.vy, GLIDE_FALL);
    tk.y += tk.vy * dt;
    if (tk.y >= GROUND_Y) {
      tk.y = GROUND_Y;
      tk.vy = 0;
      tk.grounded = true;
      tk.jumps = 0;
      tk.gliding = false;
      burstFeathers(w, 3, TURKEY_X, GROUND_Y - 2, ['#cbb590']);
    }
  }
  tk.runPhase += dt * (tk.inMud ? 7 : 12.5);

  if (input.decoyPressed && w.decoys > 0 && fm.decoyT <= 0) {
    w.decoys -= 1;
    fm.decoyT = 1.35;
    w.catch = Math.max(0, w.catch - 10);
    events.push('decoy');
    floater(w, 120, GROUND_Y - 170, 'DECOY!', '#ffe9a8');
  }

  // --- world scroll
  const speed = BASE_SPEED * (tk.dashT > 0 ? DASH_SPEED_MULT : 1) * (tk.inMud ? 0.55 : 1);
  w.scroll += speed * dt;
  w.distance = w.scroll / PX_PER_M;
  w.score += (speed * dt) / PX_PER_M * 2;

  const zone = zoneAt(w.distance);
  if (zone.key !== ['farm', 'barn', 'kitchen'][w.zoneIdx] && w.distance < RUN_LENGTH) {
    w.zoneIdx = ['farm', 'barn', 'kitchen'].indexOf(zone.key);
    w.score += SCORE_ZONE;
    w.banner = { text: zone.name, sub: zone.key === 'kitchen' ? 'Mind the oven — 425 degrees of trouble!' : 'Keep running, Wattle!', t: 2.2 };
    events.push('zone');
  }
  if (w.distance >= RUN_LENGTH) {
    w.state = 'escaped';
    w.endT = 0;
    w.score += 1000;
    events.push('escaped');
    return;
  }

  // --- spawning
  while (w.nextSpawnX < w.scroll + 1500) spawnNext(w);

  // --- entities
  tk.inMud = false;
  for (const e of w.entities) {
    const sx = e.x - w.scroll;
    if (e.type === 'corn' || e.type === 'featherPickup') {
      if (!e.taken && Math.abs(sx - TURKEY_X) < 34 && Math.abs(e.y - (tk.y - 30)) < 46) {
        e.taken = true;
        if (e.type === 'corn') {
          w.score += SCORE_CORN;
          w.stats.corn += 1;
          w.combo += 1;
          w.stats.bestCombo = Math.max(w.stats.bestCombo, w.combo);
          events.push('corn');
          floater(w, sx, e.y - 18, `+${SCORE_CORN}`, '#ffe9a8');
          if (w.stats.corn % 12 === 0 && w.decoys < 3) { w.decoys += 1; floater(w, sx, e.y - 44, '+1 DECOY', '#baf0c0'); }
        } else {
          w.lives = Math.min(MAX_LIVES, w.lives + 1);
          events.push('feather');
          floater(w, sx, e.y - 18, '+1 FEATHER', '#fdf6dd');
        }
      }
      continue;
    }
    if (e.type === 'knifeFly') {
      e.x -= 265 * dt; // knives fly against the run
      if (!e.passed && sx < TURKEY_X - 30) {
        e.passed = true;
        if (!e.hitDone) { w.score += SCORE_NEAR_MISS; w.stats.nearMiss += 1; floater(w, TURKEY_X, tk.y - 100, `CLOSE CALL +${SCORE_NEAR_MISS}`, '#aee6ff'); events.push('near'); }
      }
      if (!e.hitDone && overlaps(tk, sx - 8, 16, e.y - 6, 52)) { e.hitDone = true; hitTurkey(w, 'SLICED!'); events.push('hit'); }
      continue;
    }
    if (e.type === 'pot') {
      if (!e.falling && sx - TURKEY_X < 150 && sx > TURKEY_X - 20) { e.falling = true; }
      if (e.falling && e.y < GROUND_Y - 30) { e.vy += 2600 * dt; e.y += e.vy * dt; }
      if (e.falling && e.y >= GROUND_Y - 30 && !e.landed) {
        e.landed = true;
        burstFeathers(w, 6, sx, GROUND_Y - 6, ['#9aa2ab']);
        events.push('potland');
      }
      if (!e.hitDone && e.falling && overlaps(tk, sx - 18, 36, e.y, 30)) { e.hitDone = true; hitTurkey(w, 'BONKED!'); events.push('hit'); }
      continue;
    }
    // ground hazards
    let hw = 52, hh = 56, hy = GROUND_Y - 56;
    if (e.type === 'fence') { hw = 52; hh = 56; hy = GROUND_Y - hh; }
    if (e.type === 'hay') { hw = 62; hh = 46; hy = GROUND_Y - hh; }
    if (e.type === 'barrel') { hw = 40; hh = 52; hy = GROUND_Y - hh; }
    if (e.type === 'crates') { hw = 48; hh = 84; hy = GROUND_Y - hh; }
    if (e.type === 'pin') { hw = 56; hh = 26; hy = GROUND_Y - hh; e.rot = (e.rot || 0) - dt * 6; }
    if (e.type === 'knifeHang') {
      // hanging blade: deadly unless the turkey slides beneath it
      if (!e.passed && sx < TURKEY_X - 30) {
        e.passed = true;
        if (!e.hitDone) { w.score += SCORE_NEAR_MISS; w.stats.nearMiss += 1; floater(w, TURKEY_X, tk.y - 100, `CLOSE CALL +${SCORE_NEAR_MISS}`, '#aee6ff'); events.push('near'); }
      }
      if (!e.hitDone && !tk.sliding && overlaps(tk, sx - 6, 12, GROUND_Y - 118, 74)) { e.hitDone = true; hitTurkey(w, 'SHAVED!'); events.push('hit'); }
      continue;
    }
    if (e.type === 'oven') {
      e.phase += dt;
      const cyc = e.phase % 2.6;
      e.flame = cyc < 1.15 ? Math.min(1, Math.min(cyc / 0.18, (1.15 - cyc) / 0.25 + 0.4)) : 0;
      if (e.flame > 0.5 && cyc < 0.1) events.push('oven');
      // flame reaches left out of the door
      if (!e.hitDone && e.flame > 0.35 && overlaps(tk, sx - 104 * e.flame, 104 * e.flame, GROUND_Y - 62, 46)) { e.hitDone = true; hitTurkey(w, 'ROASTED!'); events.push('hit'); continue; }
      if (!e.hitDone && overlaps(tk, sx + 4, 78, GROUND_Y - 104, 104)) { e.hitDone = true; hitTurkey(w, 'INTO THE OVEN!'); events.push('hit'); }
      continue;
    }
    if (e.type === 'mud') {
      if (tk.grounded && sx < TURKEY_X + 20 && sx + e.w > TURKEY_X - 20) tk.inMud = true;
      continue;
    }
    if (e.type === 'hay' && tk.sliding && sx < TURKEY_X + 26 && sx + hw > TURKEY_X - 26) {
      // sliding through hay: hidden, farmer loses the trail
      if (tk.hiddenT <= 0) { floater(w, TURKEY_X, tk.y - 80, 'HIDDEN!', '#baf0c0'); events.push('hide'); }
      tk.hiddenT = 0.9;
      continue;
    }
    if (!e.passed && sx + hw < TURKEY_X - 30) {
      e.passed = true;
      if (!e.hitDone && e.type !== 'oven') { w.score += SCORE_NEAR_MISS; w.stats.nearMiss += 1; floater(w, TURKEY_X, tk.y - 100, `CLOSE CALL +${SCORE_NEAR_MISS}`, '#aee6ff'); events.push('near'); }
    }
    if (!e.hitDone && overlaps(tk, sx, hw, hy, hh)) { e.hitDone = true; hitTurkey(w, e.type === 'pin' ? 'FLATTENED!' : 'CRASHED!'); events.push('hit'); }
  }
  w.entities = w.entities.filter((e) => e.x - w.scroll > -260 && !e.taken);

  // running dust
  if (tk.grounded && Math.random() < 0.35) {
    w.particles.push({
      x: TURKEY_X - 26, y: GROUND_Y - 3, vx: -60 - Math.random() * 60, vy: -20 - Math.random() * 40,
      rot: 0, vr: 0, t: 0, life: 0.45, col: '#cbb590', size: 3 + Math.random() * 3,
    });
  }
}

export function farmerScreenX(w) {
  // the top end is unchanged (he is on top of you at full grip), but the floor
  // rises so Bram always looms at the left edge — at zero grip he used to
  // vanish entirely and the dog chased alone, against the game's own pitch
  return -6 + (w.catch / CATCH_MAX) * 210;
}
