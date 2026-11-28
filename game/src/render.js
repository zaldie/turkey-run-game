// No Gravy Tonight! — rendering: zone backgrounds, the world, HUD and screens.

import { GROUND_Y, H, RUN_LENGTH, W, ZONES, zoneAt } from './config.js';
import {
  PAL, drawBarrel, drawBarnBuilding, drawCorn, drawCrates, drawDog, drawFarmer, drawFeatherPickup,
  drawFenceHazard, drawFenceRun, drawHayBale, drawKnife, drawLantern, drawMud, drawOven,
  drawPardonGate, drawPot, drawPumpkin, drawRollingPin, drawScarecrow, drawTree, drawTurkey, ellipse, rr,
} from './art.js';

// one corn stalk of the farm's mid-band rows: stem, two leaves, one ripe cob
function drawCornStalk(ctx, x, gy, s) {
  ctx.strokeStyle = '#5f7a2e';
  ctx.lineWidth = 3.4 * s;
  ctx.beginPath();
  ctx.moveTo(x, gy);
  ctx.quadraticCurveTo(x + 3 * s, gy - 40 * s, x, gy - 78 * s);
  ctx.stroke();
  ctx.lineWidth = 2.4 * s;
  ctx.beginPath();
  ctx.moveTo(x, gy - 34 * s);
  ctx.quadraticCurveTo(x - 16 * s, gy - 44 * s, x - 20 * s, gy - 30 * s);
  ctx.moveTo(x + 1, gy - 52 * s);
  ctx.quadraticCurveTo(x + 16 * s, gy - 62 * s, x + 21 * s, gy - 48 * s);
  ctx.stroke();
  ctx.fillStyle = '#e8a13a';
  ellipse(ctx, x + 6 * s, gy - 58 * s, 4.6 * s, 8.5 * s);
  ctx.fill();
  ctx.fillStyle = '#7a9a3d';
  ellipse(ctx, x + 6 * s, gy - 50 * s, 4.4 * s, 5 * s);
  ctx.fill();
}
import { TURKEY_X, farmerScreenX } from './world.js';

// deterministic decoration from a world-tile index (no flicker between frames)
function hash(n) {
  let x = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
}

// ------------------------------------------------------------------ backgrounds

function drawFarm(ctx, w, alpha) {
  const t = w.t;
  const sky = ctx.createLinearGradient(0, 0, 0, GROUND_Y);
  sky.addColorStop(0, '#7e3d68');
  sky.addColorStop(0.42, '#d96b4a');
  sky.addColorStop(0.78, '#f7a83c');
  sky.addColorStop(1, '#ffc95e');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, W, GROUND_Y + 2);
  // low sun + glow
  const sunX = 760, sunY = 356;
  const glow = ctx.createRadialGradient(sunX, sunY, 10, sunX, sunY, 190);
  glow.addColorStop(0, 'rgba(255,226,150,0.9)');
  glow.addColorStop(0.25, 'rgba(255,196,92,0.45)');
  glow.addColorStop(1, 'rgba(255,196,92,0)');
  ctx.fillStyle = glow;
  ctx.fillRect(sunX - 200, sunY - 200, 400, 400);
  ctx.fillStyle = '#ffe9a8';
  ellipse(ctx, sunX, sunY, 40, 40); ctx.fill();
  // clouds — lit tops, dusky bellies
  for (let i = 0; i < 4; i++) {
    const cx = ((i * 330 - w.scroll * 0.05) % (W + 260) + W + 260) % (W + 260) - 130;
    const cy = 54 + (i % 2) * 44;
    ctx.fillStyle = 'rgba(255,214,170,0.75)';
    ellipse(ctx, cx, cy, 52, 15); ctx.fill();
    ellipse(ctx, cx + 30, cy + 5, 38, 12); ctx.fill();
    ctx.fillStyle = 'rgba(146,84,110,0.20)';
    ellipse(ctx, cx + 4, cy + 10, 34, 8); ctx.fill();
    ellipse(ctx, cx + 32, cy + 13, 22, 6); ctx.fill();
  }
  // far hills
  ctx.fillStyle = '#a34d33';
  ctx.beginPath();
  ctx.moveTo(0, GROUND_Y);
  for (let x = 0; x <= W; x += 32) {
    const wx = x + w.scroll * 0.12;
    ctx.lineTo(x, GROUND_Y - 118 - Math.sin(wx * 0.004) * 34 - Math.sin(wx * 0.0013) * 22);
  }
  ctx.lineTo(W, GROUND_Y);
  ctx.closePath(); ctx.fill();
  // hill contour line + a second, fainter ridge behind the fence line
  ctx.strokeStyle = 'rgba(70,26,18,0.5)';
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  for (let x = 0; x <= W; x += 32) {
    const wx = x + w.scroll * 0.12;
    const hy = GROUND_Y - 118 - Math.sin(wx * 0.004) * 34 - Math.sin(wx * 0.0013) * 22;
    if (x === 0) ctx.moveTo(x, hy); else ctx.lineTo(x, hy);
  }
  ctx.stroke();
  ctx.strokeStyle = 'rgba(70,26,18,0.28)';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  for (let x = 0; x <= W; x += 32) {
    const wx = x + w.scroll * 0.12;
    const hy = GROUND_Y - 88 - Math.sin(wx * 0.004 + 2) * 26 - Math.sin(wx * 0.0013) * 16;
    if (x === 0) ctx.moveTo(x, hy); else ctx.lineTo(x, hy);
  }
  ctx.stroke();
  // a windmill turning slow over the hills, anchored to the hill pattern
  const wmOff = w.scroll * 0.12;
  for (let tile = -1; tile < 2; tile++) {
    const sx = tile * 1800 + 950 - (wmOff % 1800);
    if (sx < -120 || sx > W + 120) continue;
    const wxp = sx + wmOff;
    // planted on the same hill line the contour stroke draws — with its own
    // private math it used to float, sink, or sprout out of a tree canopy
    const baseY = GROUND_Y - 88 - Math.sin(wxp * 0.004 + 2) * 26 - Math.sin(wxp * 0.0013) * 16 + 8;
    const topY = baseY - 104;
    ctx.strokeStyle = '#6e2f22';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(sx - 16, baseY); ctx.lineTo(sx, topY); ctx.lineTo(sx + 16, baseY);
    ctx.moveTo(sx - 9, baseY - 40); ctx.lineTo(sx + 9, baseY - 40);
    ctx.stroke();
    ctx.fillStyle = '#7c3626';
    rr(ctx, sx - 13, topY - 4, 26, 20, 3); ctx.fill();
    const hub = topY + 6;
    ctx.strokeStyle = '#5d281c';
    ctx.lineWidth = 3.4;
    for (let b = 0; b < 4; b++) {
      const a = t * 0.35 + b * Math.PI / 2 + 0.4;
      ctx.beginPath();
      ctx.moveTo(sx, hub);
      ctx.lineTo(sx + Math.cos(a) * 34, hub + Math.sin(a) * 34);
      ctx.stroke();
      // wide paddles at the blade tips, angled with the blade — it must read
      // as a windmill even when half of it hides behind something
      ctx.save();
      ctx.translate(sx + Math.cos(a) * 35, hub + Math.sin(a) * 35);
      ctx.rotate(a);
      ctx.fillStyle = '#a85a3c';
      rr(ctx, -3.4, -9, 6.8, 18, 2.5); ctx.fill();
      ctx.restore();
    }
    ctx.fillStyle = '#5d281c';
    ellipse(ctx, sx, hub, 4.6, 4.6); ctx.fill();
  }
  // mid layer: fence line + trees + the barn, parallax 0.45
  const mid = w.scroll * 0.45;
  ctx.fillStyle = '#8a4a2e';
  ctx.fillRect(0, GROUND_Y - 64, W, 64);
  // hedgerow scallops along the top edge of the mid band
  ctx.fillStyle = '#74391f';
  const hedgeOff = mid % 74;
  for (let x = -74; x < W + 74; x += 74) {
    const hx = x - hedgeOff;
    const hh = hash(Math.floor((hx + mid) / 74) * 3 + 1);
    ellipse(ctx, hx + 20, GROUND_Y - 63, 30, 10 + hh * 5); ctx.fill();
    ellipse(ctx, hx + 52, GROUND_Y - 64, 24, 8 + hh * 4); ctx.fill();
  }
  const barnOff = ((Math.floor(mid / 1400)) * 1400 - mid) + 620;
  drawBarnBuilding(ctx, barnOff, GROUND_Y - 58, 0.92);
  // corn rows in the mid band — this is a working farm, not a stage set
  for (let tile = Math.floor(mid / 150) - 1; tile < Math.floor(mid / 150) + 9; tile++) {
    if (hash(tile * 7 + 3) < 0.45) continue;
    const sx = tile * 150 - mid + hash(tile * 11) * 60;
    drawCornStalk(ctx, sx, GROUND_Y - 54, 0.9 + hash(tile * 13) * 0.5);
    drawCornStalk(ctx, sx + 22, GROUND_Y - 54, 0.7 + hash(tile * 17) * 0.4);
  }
  for (let tile = Math.floor(mid / 210) - 1; tile < Math.floor(mid / 210) + 7; tile++) {
    const sx = tile * 210 - mid;
    const h = hash(tile * 3 + 1);
    if (h < 0.62) drawTree(ctx, sx + 60 + h * 90, GROUND_Y - 56, 0.8 + h * 0.4, tile % 2);
    else drawPumpkin(ctx, sx + 90, GROUND_Y - 54, 1.1);
  }
  // the scarecrow stands in front of the tree line, big enough to be read —
  // drawn with the trees, he used to be a speck buried in a canopy
  ctx.save();
  ctx.translate(barnOff - 300, GROUND_Y - 56);
  ctx.scale(1.25, 1.25);
  drawScarecrow(ctx, 0, 0);
  ctx.restore();
  drawFenceRun(ctx, -((mid) % 46), GROUND_Y - 58, W + 60);
  // distant birds heading south
  ctx.strokeStyle = 'rgba(70,30,40,0.55)';
  ctx.lineWidth = 2.2;
  for (let i = 0; i < 3; i++) {
    const bx = ((i * 370 + 140 - w.scroll * 0.08 - t * 9) % (W + 120) + W + 120) % (W + 120) - 60;
    const by = 84 + (i % 2) * 52 + Math.sin(t * 2 + i * 2) * 5;
    const flap = Math.sin(t * 7 + i * 1.7) * 4;
    ctx.beginPath();
    ctx.moveTo(bx - 11, by + flap);
    ctx.quadraticCurveTo(bx - 4, by - 4, bx, by);
    ctx.quadraticCurveTo(bx + 4, by - 4, bx + 11, by + flap);
    ctx.stroke();
  }
  // falling leaves
  ctx.fillStyle = 'rgba(230,140,50,0.8)';
  for (let i = 0; i < 7; i++) {
    const lx = (hash(i * 17 + ((t * 22) | 0)) * W + i * 130 - t * 26) % W;
    const ly = (hash(i * 29) * 260 + t * 34 + i * 47) % 430;
    ctx.save();
    ctx.translate((lx + W) % W, ly);
    ctx.rotate(t * 2 + i);
    ellipse(ctx, 0, 0, 6, 3.4); ctx.fill();
    ctx.restore();
  }
  drawGround(ctx, w, '#8a5a30', '#77502c', '#a4743e', 'farm');
}

function drawGround(ctx, w, base, dark, light, kind) {
  ctx.fillStyle = base;
  ctx.fillRect(0, GROUND_Y, W, H - GROUND_Y);
  ctx.fillStyle = light;
  ctx.fillRect(0, GROUND_Y, W, 7);
  // scrolling detail: stones / tufts / floor seams, tile-hashed
  const tileW = kind === 'barn' || kind === 'kitchen' ? 92 : 128;
  const off = w.scroll % tileW;
  for (let x = -tileW; x < W + tileW; x += tileW) {
    const idx = Math.floor((w.scroll + x) / tileW);
    const h1 = hash(idx * 7 + 2);
    if (kind === 'farm') {
      // the worn dirt path the chase runs on
      ctx.fillStyle = 'rgba(255,222,170,0.10)';
      ctx.fillRect(x - off, GROUND_Y + 28, tileW, 38);
      // wheel-rut lines of the farm track, scrolling with the ground
      ctx.strokeStyle = 'rgba(62,38,16,0.35)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(x - off, GROUND_Y + 26); ctx.lineTo(x - off + tileW, GROUND_Y + 26);
      ctx.moveTo(x - off, GROUND_Y + 78); ctx.lineTo(x - off + tileW, GROUND_Y + 78);
      ctx.stroke();
      ctx.fillStyle = 'rgba(0,0,0,0.13)';
      ellipse(ctx, x - off + 20 + h1 * 70, GROUND_Y + 34 + h1 * 40, 15 + h1 * 12, 4.5); ctx.fill();
      ctx.strokeStyle = '#5f7a2e';
      ctx.lineWidth = 2.4;
      const gx = x - off + 90 * h1;
      ctx.beginPath();
      ctx.moveTo(gx, GROUND_Y + 12); ctx.lineTo(gx - 3, GROUND_Y + 2);
      ctx.moveTo(gx + 5, GROUND_Y + 12); ctx.lineTo(gx + 6, GROUND_Y + 1);
      ctx.stroke();
    } else {
      ctx.fillStyle = 'rgba(0,0,0,0.22)';
      ctx.fillRect(x - off, GROUND_Y, 3, H - GROUND_Y);
      ctx.fillStyle = 'rgba(255,255,255,0.05)';
      ctx.fillRect(x - off + 3, GROUND_Y, 2, H - GROUND_Y);
      // plank grain: two short wavy strokes per board
      ctx.strokeStyle = kind === 'barn' ? 'rgba(46,26,8,0.35)' : 'rgba(30,12,6,0.3)';
      ctx.lineWidth = 1.4;
      const gy1 = GROUND_Y + 30 + h1 * 46;
      ctx.beginPath();
      ctx.moveTo(x - off + 12 + h1 * 30, gy1);
      ctx.quadraticCurveTo(x - off + 34 + h1 * 30, gy1 + 3, x - off + 58 + h1 * 26, gy1);
      ctx.stroke();
    }
  }
}

function drawBarnBg(ctx, w) {
  // wooden plank walls
  const wall = ctx.createLinearGradient(0, 0, 0, GROUND_Y);
  wall.addColorStop(0, '#4c2c16');
  wall.addColorStop(1, '#6b4226');
  ctx.fillStyle = wall;
  ctx.fillRect(0, 0, W, GROUND_Y + 2);
  ctx.strokeStyle = 'rgba(0,0,0,0.28)';
  ctx.lineWidth = 2;
  for (let x = 0; x <= W; x += 64) {
    ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, GROUND_Y); ctx.stroke();
  }
  // beams
  ctx.fillStyle = '#3a2110';
  ctx.fillRect(0, 64, W, 20);
  ctx.fillRect(0, 300, W, 14);
  // nail heads along the beams
  ctx.fillStyle = 'rgba(220,190,140,0.5)';
  for (let x = 26; x < W; x += 86) {
    ellipse(ctx, x, 74, 2.2, 2.2); ctx.fill();
    ellipse(ctx, x + 40, 307, 2, 2); ctx.fill();
  }
  // windows with dusty light shafts
  for (let i = 0; i < 3; i++) {
    const wx = 130 + i * 330 - (w.scroll * 0.2 % 330);
    ctx.fillStyle = '#ffdf9e';
    rr(ctx, wx, 108, 74, 88, 4); ctx.fill();
    ctx.strokeStyle = '#2c1a0c';
    ctx.lineWidth = 5;
    ctx.strokeRect(wx, 108, 74, 88);
    ctx.beginPath(); ctx.moveTo(wx + 37, 108); ctx.lineTo(wx + 37, 196); ctx.moveTo(wx, 152); ctx.lineTo(wx + 74, 152); ctx.stroke();
    const shaft = ctx.createLinearGradient(wx, 190, wx + 60, GROUND_Y);
    shaft.addColorStop(0, 'rgba(255,214,130,0.20)');
    shaft.addColorStop(1, 'rgba(255,214,130,0)');
    ctx.fillStyle = shaft;
    ctx.beginPath();
    ctx.moveTo(wx + 4, 196); ctx.lineTo(wx + 70, 196); ctx.lineTo(wx + 150, GROUND_Y); ctx.lineTo(wx + 40, GROUND_Y);
    ctx.closePath(); ctx.fill();
  }
  // wall dressing between the windows: pitchforks and lucky horseshoes
  for (let i = 0; i < 3; i++) {
    const dx = 130 + i * 330 - (w.scroll * 0.2 % 330) + 182;
    if (dx < 235 || dx > 795) continue; // keep clear of the HUD panels' band
    if (i % 2 === 0) {
      ctx.strokeStyle = '#9aa0a6';
      ctx.lineWidth = 3.6;
      ctx.beginPath();
      ctx.moveTo(dx - 11, 106); ctx.lineTo(dx - 11, 134);
      ctx.moveTo(dx + 11, 106); ctx.lineTo(dx + 11, 134);
      ctx.moveTo(dx, 112); ctx.lineTo(dx, 134);
      ctx.moveTo(dx - 11, 134); ctx.quadraticCurveTo(dx, 142, dx + 11, 134);
      ctx.stroke();
      ctx.strokeStyle = '#5d3a1a';
      ctx.lineWidth = 5.5;
      ctx.beginPath(); ctx.moveTo(dx, 138); ctx.lineTo(dx, 224); ctx.stroke();
    } else {
      ctx.strokeStyle = '#777d84';
      ctx.lineWidth = 6.5;
      ctx.beginPath(); ctx.arc(dx, 172, 16, Math.PI * 0.8, Math.PI * 2.2); ctx.stroke();
      ctx.fillStyle = '#3a3f44';
      for (const [nx, ny] of [[-13, 160], [13, 160], [-15, 178], [15, 178]]) {
        ellipse(ctx, dx + nx, ny, 1.9, 1.9); ctx.fill();
      }
    }
  }
  // shelves with jars
  const shelfOff = w.scroll * 0.55;
  for (let tile = Math.floor(shelfOff / 300) - 1; tile < Math.floor(shelfOff / 300) + 5; tile++) {
    const sx = tile * 300 - shelfOff;
    const hy = 238 + (tile % 2) * 118;
    ctx.fillStyle = '#54341a';
    ctx.fillRect(sx, hy, 190, 9);
    const cols = ['#c65a24', '#7a9a3d', '#b03a2e', '#e8a13a', '#8a5a8c'];
    for (let j = 0; j < 4; j++) {
      ctx.fillStyle = cols[(tile * 4 + j) % 5];
      rr(ctx, sx + 14 + j * 44, hy - 30, 24, 30, 5); ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,0.25)';
      ctx.fillRect(sx + 18 + j * 44, hy - 26, 5, 20);
    }
  }
  // hanging lanterns (mid parallax)
  const lantOff = w.scroll * 0.8;
  for (let tile = Math.floor(lantOff / 340) - 1; tile < Math.floor(lantOff / 340) + 5; tile++) {
    drawLantern(ctx, tile * 340 - lantOff + 120, 128, w.t + tile);
  }
  drawGround(ctx, w, '#7c4f22', '#65401c', '#96682f', 'barn');
  // pools of window light where the shafts land on the floorboards
  ctx.fillStyle = 'rgba(255,214,130,0.10)';
  for (let i = 0; i < 3; i++) {
    const wx = 130 + i * 330 - (w.scroll * 0.2 % 330);
    ellipse(ctx, wx + 95, GROUND_Y + 18, 64, 9); ctx.fill();
  }
  // hay scatter on the floor
  ctx.strokeStyle = 'rgba(230,180,80,0.5)';
  ctx.lineWidth = 2;
  const off = w.scroll % 170;
  for (let x = -170; x < W + 170; x += 170) {
    const idx = Math.floor((w.scroll + x) / 170);
    const hx = x - off + hash(idx) * 90;
    ctx.beginPath();
    ctx.moveTo(hx, GROUND_Y + 16); ctx.lineTo(hx + 14, GROUND_Y + 11);
    ctx.moveTo(hx + 5, GROUND_Y + 22); ctx.lineTo(hx + 19, GROUND_Y + 18);
    ctx.stroke();
  }
}

function drawKitchenBg(ctx, w) {
  // tiled wall
  const wall = ctx.createLinearGradient(0, 0, 0, GROUND_Y);
  wall.addColorStop(0, '#8c4a3a');
  wall.addColorStop(1, '#a85f45');
  ctx.fillStyle = wall;
  ctx.fillRect(0, 0, W, GROUND_Y + 2);
  // wainscot band below the chair rail — structure for the big empty wall span
  ctx.fillStyle = 'rgba(40,14,6,0.16)';
  ctx.fillRect(0, 336, W, GROUND_Y - 336);
  ctx.fillStyle = '#5d3423';
  ctx.fillRect(0, 330, W, 7);
  ctx.fillStyle = 'rgba(255,220,180,0.20)';
  ctx.fillRect(0, 330, W, 2);
  ctx.strokeStyle = 'rgba(60,20,10,0.20)';
  ctx.lineWidth = 2;
  const tileOff = (w.scroll * 0.3) % 84;
  for (let x = -84; x < W + 84; x += 84) {
    ctx.beginPath(); ctx.moveTo(x - tileOff, 60); ctx.lineTo(x - tileOff, 330); ctx.stroke();
  }
  for (let y = 60; y < 340; y += 54) {
    ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke();
  }
  // wallpaper diamonds above the tile line — grandma's kitchen, properly papered
  ctx.strokeStyle = 'rgba(255,240,220,0.13)';
  ctx.lineWidth = 1.4;
  for (let row = 0; row < 3; row++) {
    const dy = 84 + row * 44;
    const doff = (w.scroll * 0.3) % 52 + (row % 2) * 26;
    for (let x = -52; x < W + 52; x += 52) {
      const dx = x - doff;
      ctx.beginPath();
      ctx.moveTo(dx, dy - 8); ctx.lineTo(dx + 8, dy); ctx.lineTo(dx, dy + 8); ctx.lineTo(dx - 8, dy);
      ctx.closePath(); ctx.stroke();
    }
  }
  // teal wall cabinets with brass knobs (parallax 0.65)
  const cabOff = w.scroll * 0.65;
  for (let tile = Math.floor(cabOff / 470) - 1; tile < Math.floor(cabOff / 470) + 4; tile++) {
    const sx = tile * 470 - cabOff + 60;
    ctx.fillStyle = 'rgba(0,0,0,0.18)';
    rr(ctx, sx + 4, 158, 132, 78, 5); ctx.fill();
    ctx.fillStyle = '#2e6f6a';
    rr(ctx, sx, 150, 132, 78, 5); ctx.fill();
    ctx.strokeStyle = 'rgba(20,50,48,0.8)';
    ctx.lineWidth = 2.5;
    ctx.strokeRect(sx + 7, 157, 54, 64);
    ctx.strokeRect(sx + 71, 157, 54, 64);
    ctx.fillStyle = '#e8c35a';
    ellipse(ctx, sx + 55, 190, 3.2, 3.2); ctx.fill();
    ellipse(ctx, sx + 77, 190, 3.2, 3.2); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.14)';
    ctx.fillRect(sx + 10, 160, 20, 58);
  }
  // hanging rail with utensils & pans (parallax 0.5)
  ctx.fillStyle = '#5d3423';
  ctx.fillRect(0, 96, W, 8);
  const railOff = w.scroll * 0.5;
  for (let tile = Math.floor(railOff / 260) - 1; tile < Math.floor(railOff / 260) + 6; tile++) {
    const sx = tile * 260 - railOff + 40;
    const kind = tile % 3;
    ctx.strokeStyle = '#3a2415';
    ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(sx, 104); ctx.lineTo(sx, 126); ctx.stroke();
    if (kind === 0) { // pan
      ctx.fillStyle = '#4a4a52';
      ellipse(ctx, sx, 148, 21, 21); ctx.fill();
      ctx.fillStyle = '#63636d';
      ellipse(ctx, sx, 148, 14, 14); ctx.fill();
    } else if (kind === 1) { // ladle
      ctx.strokeStyle = '#9fb0bc';
      ctx.lineWidth = 4;
      ctx.beginPath(); ctx.moveTo(sx, 126); ctx.lineTo(sx, 168); ctx.stroke();
      ctx.fillStyle = '#9fb0bc';
      ellipse(ctx, sx, 174, 9, 7); ctx.fill();
    } else { // cleaver silhouette
      ctx.fillStyle = '#7d8894';
      rr(ctx, sx - 13, 126, 26, 30, 3); ctx.fill();
      ctx.fillStyle = '#5a3a1e';
      ctx.fillRect(sx - 3, 112, 6, 15);
    }
  }
  // shelf with plates & spice jars
  const shelfOff = w.scroll * 0.65;
  for (let tile = Math.floor(shelfOff / 380) - 1; tile < Math.floor(shelfOff / 380) + 4; tile++) {
    const sx = tile * 380 - shelfOff;
    ctx.fillStyle = '#5d3423';
    ctx.fillRect(sx, 268, 250, 9);
    for (let j = 0; j < 3; j++) {
      ctx.fillStyle = '#efe9dc';
      ellipse(ctx, sx + 34 + j * 40, 258, 15, 15); ctx.fill();
      ctx.strokeStyle = '#c9bda6';
      ctx.beginPath(); ctx.arc(sx + 34 + j * 40, 258, 9, 0, Math.PI * 2); ctx.stroke();
    }
    const cols = ['#c0392b', '#e67e22', '#7a9a3d'];
    for (let j = 0; j < 3; j++) {
      ctx.fillStyle = cols[j];
      rr(ctx, sx + 168 + j * 27, 240, 19, 28, 4); ctx.fill();
    }
  }
  // cheery window, daylight — freedom is close
  const wx = 700 - (w.scroll * 0.2 % 900);
  ctx.fillStyle = '#ffe9a8';
  rr(ctx, wx, 120, 92, 110, 5); ctx.fill();
  ctx.strokeStyle = '#5d3423';
  ctx.lineWidth = 6;
  ctx.strokeRect(wx, 120, 92, 110);
  ctx.beginPath(); ctx.moveTo(wx + 46, 120); ctx.lineTo(wx + 46, 230); ctx.moveTo(wx, 175); ctx.lineTo(wx + 92, 175); ctx.stroke();
  // baseboard line where wall meets floor
  ctx.fillStyle = '#4c2718';
  ctx.fillRect(0, GROUND_Y - 12, W, 12);
  ctx.fillStyle = 'rgba(255,220,180,0.25)';
  ctx.fillRect(0, GROUND_Y - 12, W, 2.5);
  drawGround(ctx, w, '#6e3b2a', '#5d3423', '#8a4a30', 'kitchen');
  // checker strip at the floor line
  const chkOff = w.scroll % 44;
  for (let x = -44; x < W + 44; x += 44) {
    const idx = Math.floor((w.scroll + x) / 44);
    ctx.fillStyle = idx % 2 ? 'rgba(255,240,220,0.20)' : 'rgba(0,0,0,0.16)';
    ctx.fillRect(x - chkOff, GROUND_Y + 44, 44, 20);
  }
}

export function drawBackground(ctx, w) {
  const d = w.distance;
  const zone = zoneAt(d).key;
  // crossfade in the last 55 m before a zone boundary
  let next = null;
  let blend = 0;
  for (const z of ZONES) {
    if (d < z.to && z.to - d < 55 && z.to < RUN_LENGTH) {
      next = ZONES[ZONES.indexOf(z) + 1].key;
      blend = 1 - (z.to - d) / 55;
    }
  }
  const paint = (key) => {
    if (key === 'farm') drawFarm(ctx, w);
    else if (key === 'barn') drawBarnBg(ctx, w);
    else drawKitchenBg(ctx, w);
  };
  paint(zone);
  if (next && blend > 0) {
    ctx.save();
    ctx.globalAlpha = blend;
    paint(next);
    ctx.restore();
  }
}

// ------------------------------------------------------------------ the world

const GROUND_SHADOW_W = { fence: 64, hay: 84, barrel: 40, crates: 46, oven: 86, pot: 44, pin: 56 };

function drawEntity(ctx, w, e) {
  const sx = e.x - w.scroll;
  if (sx < -240 || sx > W + 240) return;
  const gw = GROUND_SHADOW_W[e.type];
  if (gw) { // soft contact shadow grounding the prop
    ctx.fillStyle = 'rgba(30,14,4,0.22)';
    ellipse(ctx, sx + gw / 2, GROUND_Y + 8, gw * 0.52, 5.5);
    ctx.fill();
  }
  switch (e.type) {
    case 'fence': drawFenceHazard(ctx, sx, GROUND_Y); break;
    case 'hay': drawHayBale(ctx, sx, GROUND_Y); break;
    case 'mud': drawMud(ctx, sx, GROUND_Y + 2, e.w || 100); break;
    case 'barrel': drawBarrel(ctx, sx, GROUND_Y); break;
    case 'crates': drawCrates(ctx, sx, GROUND_Y); break;
    case 'pin': drawRollingPin(ctx, sx + 28, GROUND_Y, e.rot || 0); break;
    case 'oven': drawOven(ctx, sx, GROUND_Y, e.flame || 0, w.t); break;
    case 'pot': {
      // telegraphs: a waiting pot peeks over the top edge, and a falling one
      // throws a growing shadow on the floor — it used to arrive unannounced
      if (e.falling && !e.landed) {
        const p = Math.max(0, Math.min(1, e.y / (GROUND_Y - 30)));
        ctx.fillStyle = `rgba(30,14,4,${0.10 + p * 0.22})`;
        ellipse(ctx, sx, GROUND_Y + 9, 10 + p * 17, 4 + p * 2.5); ctx.fill();
      }
      if (!e.landed || e.y >= GROUND_Y - 32) {
        const dy = (e.falling || e.landed) ? Math.min(e.y, GROUND_Y - 30) : Math.max(e.y, -16);
        drawPot(ctx, sx, dy);
      }
      break;
    }
    case 'knifeFly': drawKnife(ctx, sx, e.y, Math.PI / 2 + Math.sin(w.t * 30) * 0.08, 1.05); break;
    case 'knifeHang': {
      ctx.strokeStyle = 'rgba(30,18,8,0.85)';
      ctx.lineWidth = 2.5;
      ctx.beginPath(); ctx.moveTo(sx, GROUND_Y - 196); ctx.lineTo(sx, GROUND_Y - 116); ctx.stroke();
      drawKnife(ctx, sx, GROUND_Y - 92, 0, 1.15);
      break;
    }
    case 'corn': drawCorn(ctx, sx, e.y, w.t); break;
    case 'featherPickup': drawFeatherPickup(ctx, sx, e.y, w.t); break;
  }
}

export function drawWorld(ctx, w) {
  drawBackground(ctx, w);
  const tk = w.turkey;

  // the Pardon Gate appears at the end of the run (end screens draw their own)
  const gateX = RUN_LENGTH * 9 - w.scroll;
  if (w.state === 'play' && gateX < W + 200 && gateX > -240) drawPardonGate(ctx, gateX, GROUND_Y, w.t);

  for (const e of w.entities) drawEntity(ctx, w, e);

  // contact shadow under the turkey — shrinks and fades as it gains height
  if (w.state === 'play') {
    const airK = Math.max(0, Math.min(1, 1 - (GROUND_Y - tk.y) / 190));
    ctx.fillStyle = `rgba(30,14,4,${0.14 + airK * 0.18})`;
    ellipse(ctx, TURKEY_X + 4, GROUND_Y + 11, 28 + airK * 20, 6.5);
    ctx.fill();
  }

  // farmer — always on the turkey's tail (title/end screens pose their own cast)
  const fx = farmerScreenX(w);
  if (w.state === 'play') {
    ctx.fillStyle = 'rgba(30,14,4,0.28)';
    ellipse(ctx, fx + 46, GROUND_Y + 11, 42, 7); ctx.fill();
    ellipse(ctx, fx + 98, GROUND_Y + 9, 27, 5.5); ctx.fill();
    // Biscuit the dog runs ahead of Bram, tongue out
    drawDog(ctx, fx + 96, GROUND_Y, { runPhase: w.farmer.runPhase * 1.35 + 1 });
    if (w.farmer.decoyT > 0) {
      drawFarmer(ctx, fx, GROUND_Y, { runPhase: 2.2 });
      drawCorn(ctx, fx + 52, GROUND_Y - 14, w.t);
      drawCorn(ctx, fx + 68, GROUND_Y - 10, w.t + 1);
      bubble(ctx, fx + 30, GROUND_Y - 196, '?!');
    } else {
      drawFarmer(ctx, fx, GROUND_Y, { runPhase: w.farmer.runPhase });
      if (w.catch > 62 && w.state === 'play') bubble(ctx, fx + 34, GROUND_Y - 200, 'GOTCHA, DINNER!');
    }
  }

  // dash ghosts
  if (w.state === 'play' && tk.dashT > 0) {
    ctx.save();
    ctx.globalAlpha = 0.3;
    drawTurkey(ctx, TURKEY_X - 34, tk.y, { runPhase: tk.runPhase, t: w.t });
    ctx.globalAlpha = 0.16;
    drawTurkey(ctx, TURKEY_X - 66, tk.y, { runPhase: tk.runPhase, t: w.t });
    ctx.restore();
  }

  // the turkey (blink while invulnerable)
  const blink = tk.invulnT > 0 && Math.floor(w.t * 14) % 2 === 0;
  if (w.state === 'play' && !blink) {
    drawTurkey(ctx, TURKEY_X, tk.y, {
      runPhase: tk.runPhase, sliding: tk.sliding, gliding: tk.gliding,
      dashing: tk.dashT > 0, hurt: tk.hurtT > 0, t: w.t,
    });
  }
  if (w.state === 'play' && tk.hiddenT > 0) {
    drawHayBale(ctx, TURKEY_X - 30, tk.y, true);
    chip(ctx, TURKEY_X, tk.y - 118, 'HIDDEN · SAFE', '#1f7a4d');
  }
  if (w.state === 'play' && tk.gliding) chip(ctx, TURKEY_X, tk.y - 118, 'GLIDING', '#2e5f8a');
  if (w.state === 'play' && tk.sliding) chip(ctx, TURKEY_X, tk.y - 84, 'SLIDING!', '#2e5f8a');

  // particles — little feathers & dust
  for (const p of w.particles) {
    ctx.save();
    ctx.translate(p.x, p.y);
    ctx.rotate(p.rot);
    ctx.globalAlpha = Math.max(0, 1 - p.t / p.life);
    ctx.fillStyle = p.col;
    ellipse(ctx, 0, 0, p.size, p.size * 0.55);
    ctx.fill();
    ctx.restore();
  }
  ctx.globalAlpha = 1;

  // score floaters — pill chips, like every other event callout in the HUD
  ctx.textAlign = 'center';
  ctx.font = 'bold 15px system-ui, sans-serif';
  for (const f of w.floaters) {
    ctx.globalAlpha = Math.max(0, 1 - f.t / 1.1);
    const tw = ctx.measureText(f.text).width;
    ctx.fillStyle = 'rgba(26,13,6,0.85)';
    rr(ctx, f.x - tw / 2 - 11, f.y - 16, tw + 22, 23, 11.5); ctx.fill();
    ctx.strokeStyle = 'rgba(255,205,120,0.5)';
    ctx.lineWidth = 1.4;
    ctx.stroke();
    ctx.fillStyle = f.col;
    ctx.fillText(f.text, f.x, f.y + 1);
  }
  ctx.globalAlpha = 1;

  // incoming-knife alert — a flying blade on screen right is worth shouting about
  if (w.state === 'play') {
    const knife = w.entities.find((e) => e.type === 'knifeFly' && e.x - w.scroll > TURKEY_X - 10);
    if (knife) chip(ctx, W / 2, 100, '⚠ KNIFE INCOMING!', '#b03a2e');
  }

  // permanent cinematic vignette — very subtle, just enough to seat the scene
  const vg = ctx.createRadialGradient(W / 2, H / 2, H * 0.52, W / 2, H / 2, H * 0.98);
  vg.addColorStop(0, 'rgba(20,6,0,0)');
  vg.addColorStop(1, 'rgba(20,6,0,0.20)');
  ctx.fillStyle = vg;
  ctx.fillRect(0, 0, W, H);

  if (tk.hurtT > 0) {
    const v = ctx.createRadialGradient(W / 2, H / 2, H * 0.36, W / 2, H / 2, H * 0.78);
    v.addColorStop(0, 'rgba(160,20,10,0)');
    v.addColorStop(1, `rgba(160,20,10,${0.4 * (tk.hurtT / 0.5)})`);
    ctx.fillStyle = v;
    ctx.fillRect(0, 0, W, H);
  }
}

export function bubble(ctx, x, y, text) {
  ctx.font = 'bold 14px system-ui, sans-serif';
  const tw = ctx.measureText(text).width + 22;
  ctx.fillStyle = '#fff6e3';
  rr(ctx, x - tw / 2, y - 17, tw, 30, 9);
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(x - 6, y + 12); ctx.lineTo(x + 3, y + 12); ctx.lineTo(x - 2, y + 22);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = PAL.ink;
  ctx.textAlign = 'center';
  ctx.fillText(text, x, y + 4);
}

export function chip(ctx, x, y, text, bg) {
  ctx.font = 'bold 12.5px system-ui, sans-serif';
  const tw = ctx.measureText(text).width + 20;
  ctx.fillStyle = bg;
  rr(ctx, x - tw / 2, y - 12, tw, 24, 12);
  ctx.fill();
  ctx.fillStyle = '#fff';
  ctx.textAlign = 'center';
  ctx.fillText(text, x, y + 4.5);
}

// ------------------------------------------------------------------ HUD

function panel(ctx, x, y, wdt, hgt) {
  ctx.fillStyle = 'rgba(10,4,0,0.35)'; // drop shadow — panels float over the scene
  rr(ctx, x + 3, y + 5, wdt, hgt, 12);
  ctx.fill();
  ctx.fillStyle = 'rgba(24,12,6,0.78)';
  rr(ctx, x, y, wdt, hgt, 12);
  ctx.fill();
  ctx.fillStyle = 'rgba(255,230,180,0.10)'; // top sheen
  rr(ctx, x + 2, y + 2, wdt - 4, 13, 6);
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,214,140,0.4)';
  ctx.lineWidth = 1.5;
  ctx.stroke();
}

export function drawHUD(ctx, w, muted) {
  const tk = w.turkey;
  // score panel
  panel(ctx, 16, 14, 196, 108);
  ctx.textAlign = 'left';
  ctx.fillStyle = '#ffb35e';
  ctx.font = 'bold 11px system-ui, sans-serif';
  ctx.fillText('SCORE', 30, 38);
  ctx.fillStyle = '#fff6e3';
  ctx.font = 'bold 27px system-ui, sans-serif';
  ctx.fillText(String(Math.floor(w.score)).padStart(5, '0'), 30, 68);
  if (w.combo >= 3) {
    ctx.fillStyle = '#ffe9a8';
    ctx.font = 'bold 13px system-ui, sans-serif';
    ctx.fillText(`COMBO ×${w.combo}`, 128, 66);
  }
  // dash stamina
  ctx.fillStyle = '#ffb35e';
  ctx.font = 'bold 10px system-ui, sans-serif';
  ctx.fillText('DASH', 30, 88);
  ctx.fillStyle = 'rgba(255,255,255,0.18)';
  rr(ctx, 66, 79, 92, 10, 5); ctx.fill();
  const dashReady = tk.dashCD <= 0 ? 1 : 1 - tk.dashCD / 1.15;
  ctx.fillStyle = dashReady >= 1 ? '#ffd23e' : '#a4743e';
  rr(ctx, 66, 79, 92 * dashReady, 10, 5); ctx.fill();
  ctx.fillStyle = '#fff6e3';
  ctx.font = 'bold 11px system-ui, sans-serif';
  ctx.fillText(`🌽×${w.decoys}`, 166, 89);
  // farmer grip (catch meter)
  ctx.fillStyle = '#ff9d8a';
  ctx.font = 'bold 10px system-ui, sans-serif';
  ctx.fillText("BRAM'S GRIP", 30, 110);
  ctx.fillStyle = 'rgba(255,255,255,0.18)';
  rr(ctx, 108, 101, 90, 10, 5); ctx.fill();
  ctx.fillStyle = w.catch > 70 ? '#e63c2a' : '#e67e22';
  rr(ctx, 108, 101, 90 * (w.catch / 100), 10, 5); ctx.fill();

  // progress panel — zones + distance
  panel(ctx, 316, 14, 392, 64);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#fff6e3';
  ctx.font = 'bold 13px system-ui, sans-serif';
  ctx.fillText(`${zoneAt(w.distance).name} · ${Math.min(RUN_LENGTH, Math.floor(w.distance))}m / ${RUN_LENGTH}m`, 512, 38);
  const bx = 336, bw = 352;
  for (let i = 0; i < 3; i++) {
    const segX = bx + (bw / 3) * i;
    const segW = bw / 3 - 5;
    const fill = Math.max(0, Math.min(1, (w.distance - ZONES[i].from) / (ZONES[i].to - ZONES[i].from)));
    ctx.fillStyle = 'rgba(255,255,255,0.16)';
    rr(ctx, segX, 48, segW, 13, 6); ctx.fill();
    ctx.fillStyle = ['#e8a13a', '#c97b4a', '#e63c2a'][i];
    if (fill > 0) { rr(ctx, segX, 48, segW * fill, 13, 6); ctx.fill(); }
    ctx.fillStyle = 'rgba(255,246,227,0.85)';
    ctx.font = 'bold 9px system-ui, sans-serif';
    ctx.fillText(['FARM', 'BARN', 'KITCHEN'][i], segX + segW / 2, 73);
  }
  // the turkey's own head marks its progress along the bar
  const frac = Math.max(0, Math.min(1, w.distance / RUN_LENGTH));
  const mx = bx + bw * frac;
  ctx.fillStyle = '#fff6e3';
  ellipse(ctx, mx, 54.5, 5.6, 5.6); ctx.fill();
  ctx.strokeStyle = '#7a2d12';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = '#e8a13a';
  ctx.beginPath();
  ctx.moveTo(mx + 4, 51.8); ctx.lineTo(mx + 10.5, 54.5); ctx.lineTo(mx + 4, 57.2);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#ffe9a8';
  ctx.font = 'bold 10px system-ui, sans-serif';
  ctx.textAlign = 'right';
  ctx.fillText('PARDON GATE ▸', 700, 38);

  // lives + sound
  panel(ctx, 812, 14, 196, 64);
  ctx.textAlign = 'left';
  ctx.fillStyle = '#ffb35e';
  ctx.font = 'bold 11px system-ui, sans-serif';
  ctx.fillText('FEATHERS', 826, 38);
  for (let i = 0; i < 4; i++) {
    ctx.save();
    ctx.translate(838 + i * 32, 58);
    ctx.rotate(-0.5);
    ctx.fillStyle = i < w.lives ? '#fdf6dd' : 'rgba(255,255,255,0.15)';
    ctx.beginPath();
    ctx.moveTo(0, -11);
    ctx.quadraticCurveTo(8, -4, 5, 8);
    ctx.quadraticCurveTo(2, 12, 0, 12);
    ctx.quadraticCurveTo(-2, 12, -5, 8);
    ctx.quadraticCurveTo(-8, -4, 0, -11);
    ctx.closePath(); ctx.fill();
    ctx.restore();
  }
  chip(ctx, 966, 46, muted ? 'SFX OFF' : 'SFX ON', muted ? '#6b5a4a' : '#1f7a4d');
}

// zone banner
export function drawBanner(ctx, w) {
  if (!w.banner) return;
  const b = w.banner;
  const a = Math.min(1, b.t / 0.4, (2.2 - b.t) / 0.4 + 0.2);
  ctx.save();
  ctx.globalAlpha = Math.max(0, Math.min(1, a));
  ctx.fillStyle = 'rgba(24,12,6,0.85)';
  const tw = 430;
  rr(ctx, W / 2 - tw / 2, 104, tw, 74, 14);
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,214,140,0.55)';
  ctx.lineWidth = 1.5;
  ctx.stroke();
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffd98a';
  ctx.font = 'bold 25px Georgia, serif';
  ctx.fillText(b.text, W / 2, 138);
  ctx.fillStyle = '#fff6e3';
  ctx.font = '13.5px system-ui, sans-serif';
  ctx.fillText(b.sub, W / 2, 162);
  ctx.restore();
}
