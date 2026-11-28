// No Gravy Tonight! — entry point: canvas, input, the game loop, sound triggers, saves,
// and the kit's ?shot= screenshot mode.

import { H, W } from './config.js';
import { createWorld, startRun, update } from './world.js';
import { drawBanner, drawHUD, drawWorld } from './render.js';
import { drawEnd, drawTitle } from './screens.js';
import { makeShotWorld } from './shots.js';
import {
  ensureAudio, isMuted, sfxCaught, sfxCorn, sfxDash, sfxEscaped, sfxFeather, sfxGobble,
  sfxHit, sfxJump, sfxNearMiss, sfxOven, sfxPotLand, sfxSquawk, sfxZone, startMusic, toggleMute,
} from './audio.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
canvas.width = W;
canvas.height = H;
const status = document.getElementById('status');

const SAVE_KEY = 'no-gravy-tonight-save';
let save = { best: 0, escapes: 0 };
try {
  const raw = localStorage.getItem(SAVE_KEY);
  if (raw) save = JSON.parse(raw);
} catch { /* private mode: play without saving */ }
function persist() {
  try { localStorage.setItem(SAVE_KEY, JSON.stringify(save)); } catch { /* ignore */ }
}

const params = new URLSearchParams(location.search);
const shotKind = params.get('shot');

const input = { jumpHeld: false, slideHeld: false, jumpPressed: false, dashPressed: false, decoyPressed: false };
let world = shotKind ? makeShotWorld(shotKind) : createWorld();
if (shotKind) {
  // staged scenes show a veteran's save line, consistent with their staged stats
  save = { best: Math.max(save.best, 8640), escapes: Math.max(save.escapes, 3) };
}
let announced = '';

function handleEventSfx(events) {
  for (const e of events) {
    if (e === 'jump') sfxJump();
    else if (e === 'dash') sfxDash();
    else if (e === 'corn') sfxCorn();
    else if (e === 'feather') sfxFeather();
    else if (e === 'hit') sfxHit();
    else if (e === 'near') sfxNearMiss();
    else if (e === 'oven') sfxOven();
    else if (e === 'potland') sfxPotLand();
    else if (e === 'zone') sfxZone();
    else if (e === 'decoy') sfxGobble();
    else if (e === 'hide') sfxSquawk();
    else if (e === 'caught') { sfxCaught(); onEnd(false); }
    else if (e === 'escaped') { sfxEscaped(); onEnd(true); }
  }
}

function onEnd(escaped) {
  if (world.score > save.best) save.best = Math.floor(world.score);
  if (escaped) save.escapes = (save.escapes || 0) + 1;
  persist();
}

function beginRun() {
  ensureAudio();
  startMusic();
  startRun(world);
  sfxGobble();
}

function pressAction() {
  ensureAudio();
  if (world.state === 'title') beginRun();
  else if ((world.state === 'caught' || world.state === 'escaped') && world.endT > 0.5) beginRun();
  else if (world.state === 'play') input.jumpPressed = true;
}

addEventListener('keydown', (e) => {
  if (e.repeat) { if (['Space', 'ArrowUp', 'ArrowDown'].includes(e.code)) e.preventDefault(); return; }
  ensureAudio();
  switch (e.code) {
    case 'Space': case 'KeyW': case 'ArrowUp':
      e.preventDefault();
      input.jumpHeld = true;
      pressAction();
      break;
    case 'KeyS': case 'ArrowDown':
      e.preventDefault();
      input.slideHeld = true;
      break;
    case 'ShiftLeft': case 'ShiftRight': case 'KeyJ':
      if (world.state === 'play') input.dashPressed = true;
      break;
    case 'KeyK': case 'KeyX':
      if (world.state === 'play') input.decoyPressed = true;
      break;
    case 'KeyR':
      if (world.state === 'caught' || world.state === 'escaped') beginRun();
      break;
    case 'KeyM': {
      const m = toggleMute();
      announced = m ? 'Sound off' : 'Sound on';
      break;
    }
    case 'Enter':
      pressAction();
      break;
  }
});
addEventListener('keyup', (e) => {
  if (['Space', 'KeyW', 'ArrowUp'].includes(e.code)) input.jumpHeld = false;
  if (['KeyS', 'ArrowDown'].includes(e.code)) input.slideHeld = false;
});
canvas.addEventListener('pointerdown', () => {
  ensureAudio();
  if (world.state === 'play') { input.jumpHeld = true; input.jumpPressed = true; }
  else pressAction();
});
canvas.addEventListener('pointerup', () => { input.jumpHeld = false; });

function frame(worldToDraw) {
  ctx.clearRect(0, 0, W, H);
  drawWorld(ctx, worldToDraw);
  if (worldToDraw.state === 'title') drawTitle(ctx, worldToDraw, save);
  else if (worldToDraw.state === 'play') { drawHUD(ctx, worldToDraw, isMuted()); drawBanner(ctx, worldToDraw); }
  else drawEnd(ctx, worldToDraw, save);
}

// Dev hook for automated play-tests: read (or nudge) the live world from a test harness.
window.__ngt = { get world() { return world; } };

if (shotKind) {
  // Screenshot mode: render the staged scene a few times so glows/gradients settle, then signal ready.
  for (let i = 0; i < 3; i++) frame(world);
  window.__shotReady = true;
} else {
  let last = performance.now();
  const loop = (now) => {
    const dt = Math.min(0.033, (now - last) / 1000);
    last = now;
    const events = [];
    update(world, dt, input, events);
    handleEventSfx(events);
    input.jumpPressed = false;
    input.dashPressed = false;
    input.decoyPressed = false;
    frame(world);
    const line = world.state === 'play'
      ? `Score ${Math.floor(world.score)}, ${Math.floor(world.distance)} metres, ${world.lives} feathers left`
      : world.state;
    if (line !== announced && world.state === 'play') { announced = line; status.textContent = line; }
    requestAnimationFrame(loop);
  };
  requestAnimationFrame(loop);
}
