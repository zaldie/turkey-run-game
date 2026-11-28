// No Gravy Tonight! — all art is drawn in code: characters, props and hazards.
// One consistent autumn palette, thick shapes, soft shading — built to read at screenshot size.

export const PAL = {
  sky: '#f7b733',
  cream: '#fff6e3',
  ink: '#3a2415',
  brown: '#6b4226',
  darkBrown: '#4a2c17',
  turkeyBody: '#8a5a2b',
  turkeyDark: '#6e4520',
  red: '#c0392b',
  orange: '#e67e22',
  gold: '#f1c40f',
  farmerShirt: '#b03a2e',
  farmerDenim: '#2e5f8a',
  barnRed: '#a03428',
  barnDark: '#7c271e',
  wood: '#9c6b3f',
  woodDark: '#77502c',
  leaf: '#d97b29',
  leafRed: '#b84a2b',
  grass: '#7a9a3d',
};

export function rr(ctx, x, y, w, h, r) {
  const rad = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rad, y);
  ctx.arcTo(x + w, y, x + w, y + h, rad);
  ctx.arcTo(x + w, y + h, x, y + h, rad);
  ctx.arcTo(x, y + h, x, y, rad);
  ctx.arcTo(x, y, x + w, y, rad);
  ctx.closePath();
}

export function ellipse(ctx, x, y, rx, ry) {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
}

// ---------------------------------------------------------------- the turkey
// (x, y) is the turkey's ground anchor (feet). Drawn facing right.
export function drawTurkey(ctx, x, y, o = {}) {
  const run = o.runPhase || 0;
  const sliding = !!o.sliding;
  const gliding = !!o.gliding;
  const hurt = !!o.hurt;
  const bob = sliding ? 0 : Math.abs(Math.sin(run)) * 4;
  const bodyY = y - (sliding ? 16 : 34) - bob;
  const lean = o.dashing ? 0.22 : sliding ? 0.5 : 0.08;

  ctx.save();
  ctx.translate(x, bodyY);
  ctx.rotate(lean * 0.4);

  // tail fan — a big layered autumn fan: the turkey's hero silhouette
  const fan = [-1.15, -0.86, -0.57, -0.28, 0, 0.28, 0.55];
  const fanCols = ['#a03d20', '#b84a2b', '#d97b29', '#e8a13a', '#d97b29', '#b84a2b', '#a03d20'];
  fan.forEach((a, i) => {
    ctx.save();
    ctx.translate(-20, 2);
    ctx.rotate(a - 0.5);
    ctx.fillStyle = fanCols[i];
    ellipse(ctx, -19, 0, 29, 10);
    ctx.fill();
    ctx.strokeStyle = 'rgba(46,26,12,0.35)';
    ctx.lineWidth = 1.8;
    ctx.stroke();
    ctx.beginPath(); // feather shaft line
    ctx.moveTo(2, 0); ctx.lineTo(-40, 0);
    ctx.strokeStyle = 'rgba(46,26,12,0.28)';
    ctx.stroke();
    ctx.fillStyle = 'rgba(255,230,160,0.9)';
    ellipse(ctx, -36, 0, 8, 5.8);
    ctx.fill();
    ctx.fillStyle = 'rgba(46,26,12,0.35)';
    ellipse(ctx, -36, 0, 2.6, 2);
    ctx.fill();
    ctx.restore();
  });

  // legs (skip while sliding — tucked): feathered drumstick, shank, real feet
  if (!sliding) {
    const l1 = Math.sin(run) * 13;
    const l2 = Math.sin(run + Math.PI) * 13;
    ctx.lineCap = 'round';
    for (const [hx, lx, far] of [[8, l2, true], [-4, l1, false]]) {
      const ax = hx + lx;
      const ay = 33 + bob * 0.5;
      // drumstick thigh, feathered where it leaves the body
      ctx.fillStyle = far ? '#6d4520' : PAL.turkeyDark;
      ellipse(ctx, hx, 17, 7, 9.5); ctx.fill();
      // orange shank
      ctx.strokeStyle = far ? '#c47424' : '#e08a2e';
      ctx.lineWidth = 4.5;
      ctx.beginPath();
      ctx.moveTo(hx, 21); ctx.lineTo(ax, ay);
      ctx.stroke();
      // a proper bird foot: three toes, two forward and one back
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(ax, ay); ctx.lineTo(ax + 9, ay + 2.5);
      ctx.moveTo(ax, ay); ctx.lineTo(ax + 3.5, ay + 3.8);
      ctx.moveTo(ax, ay); ctx.lineTo(ax - 6, ay + 2.5);
      ctx.stroke();
    }
  }

  // body
  ctx.fillStyle = hurt ? '#a03d2a' : PAL.turkeyBody;
  ellipse(ctx, 0, 0, 30, 21);
  ctx.fill();
  ctx.strokeStyle = 'rgba(46,26,12,0.4)';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = 'rgba(0,0,0,0.13)';
  ellipse(ctx, -4, 8, 24, 12);
  ctx.fill();
  ctx.fillStyle = hurt ? '#b84a30' : PAL.turkeyDark;
  ellipse(ctx, 4, -4, 20, 13);
  ctx.fill();
  // feather scallop lines across the back
  ctx.strokeStyle = 'rgba(46,26,12,0.30)';
  ctx.lineWidth = 1.7;
  for (let i = 0; i < 3; i++) {
    ctx.beginPath();
    ctx.arc(-8 + i * 11, -2 + (i % 2) * 5, 7.5, Math.PI * 0.15, Math.PI * 0.85);
    ctx.stroke();
  }
  // storybook light: a warm radial glow pooling on the back, fading to the belly
  const tg = ctx.createRadialGradient(-10, -13, 4, -4, -4, 38);
  tg.addColorStop(0, 'rgba(255,238,205,0.30)');
  tg.addColorStop(1, 'rgba(255,238,205,0)');
  ctx.fillStyle = tg;
  ellipse(ctx, 0, 0, 30, 21);
  ctx.fill();

  // wing — layered flight feathers, not a blob; flaps hard while gliding
  ctx.save();
  ctx.translate(2, 0);
  ctx.rotate(gliding ? Math.sin((o.t || 0) * 26) * 0.75 - 0.3 : Math.sin(run * 0.5) * 0.12);
  ctx.fillStyle = '#7c4f22';
  ellipse(ctx, -2, 2, 17, 9.5);
  ctx.fill();
  ctx.strokeStyle = 'rgba(46,26,12,0.35)';
  ctx.lineWidth = 1.6;
  ctx.stroke();
  // three primary feathers fanning toward the tail, each tipped lighter
  const primCols = ['#96682f', '#a5713a', '#8a5f2a'];
  for (let i = 0; i < 3; i++) {
    ctx.save();
    ctx.translate(2 - i * 2, -1 + i * 2.6);
    ctx.rotate(0.5 - i * 0.16);
    ctx.fillStyle = primCols[i];
    ellipse(ctx, -9, 0, 10.5, 3.6);
    ctx.fill();
    ctx.fillStyle = 'rgba(255,230,170,0.35)';
    ellipse(ctx, -16.5, 0, 3.4, 2.2);
    ctx.fill();
    ctx.restore();
  }
  ctx.fillStyle = '#b98a48'; // covert layer over the feather bases
  ellipse(ctx, 1, -2.5, 9.5, 5);
  ctx.fill();
  ctx.restore();

  // neck + head
  ctx.strokeStyle = hurt ? '#a03d2a' : PAL.turkeyBody;
  ctx.lineWidth = 11;
  ctx.beginPath();
  ctx.moveTo(20, -8);
  ctx.quadraticCurveTo(30, -20, 34, -26);
  ctx.stroke();
  ctx.fillStyle = '#7a4a21';
  ellipse(ctx, 36, -29, 11.5, 10);
  ctx.fill();
  ctx.strokeStyle = 'rgba(46,26,12,0.4)';
  ctx.lineWidth = 1.8;
  ctx.stroke();
  // snood + wattle
  ctx.fillStyle = '#d63c2f';
  ellipse(ctx, 40, -20, 4.5, 8);
  ctx.fill();
  ellipse(ctx, 33, -19, 3.6, 6);
  ctx.fill();
  // beak
  ctx.fillStyle = '#f39c2c';
  ctx.beginPath();
  ctx.moveTo(45, -31);
  ctx.lineTo(58, -27);
  ctx.lineTo(45, -24);
  ctx.closePath();
  ctx.fill();
  // cheek blush — a storybook turkey, not a diagram
  ctx.fillStyle = 'rgba(240,110,80,0.45)';
  ellipse(ctx, 31, -24, 5.5, 3.8);
  ctx.fill();
  // eye — wide and worried
  ctx.fillStyle = '#fff';
  ellipse(ctx, 38, -32, 4.6, 4.6);
  ctx.fill();
  ctx.fillStyle = PAL.ink;
  ellipse(ctx, 39.5, -32, 2.3, 2.3);
  ctx.fill();

  ctx.restore();
}

// ------------------------------------------------------------- the scarecrow
// A silent farmyard witness: pumpkin head, plaid shirt, straw everywhere.
// (x, gy) is the ground anchor of its post.
export function drawScarecrow(ctx, x, gy) {
  ctx.strokeStyle = '#5d3a1a';
  ctx.lineWidth = 6;
  ctx.beginPath(); ctx.moveTo(x, gy); ctx.lineTo(x, gy - 108); ctx.stroke();
  ctx.lineWidth = 5;
  ctx.beginPath(); ctx.moveTo(x - 34, gy - 88); ctx.lineTo(x + 34, gy - 80); ctx.stroke();
  // plaid shirt body
  ctx.fillStyle = '#a34a3a';
  ctx.beginPath();
  ctx.moveTo(x, gy - 96);
  ctx.lineTo(x + 20, gy - 40);
  ctx.lineTo(x + 8, gy - 38);
  ctx.lineTo(x - 8, gy - 38);
  ctx.lineTo(x - 20, gy - 40);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.14)';
  ctx.fillRect(x - 3, gy - 96, 4, 56);
  // straw hands
  ctx.strokeStyle = '#e8c35a';
  ctx.lineWidth = 3;
  for (const s of [-1, 1]) {
    for (let i = -1; i <= 1; i++) {
      ctx.beginPath();
      ctx.moveTo(x + s * 34, gy - 84 + s * 4);
      ctx.lineTo(x + s * (42 + Math.abs(i) * 2), gy - 84 + s * 4 + i * 5);
      ctx.stroke();
    }
  }
  // pumpkin head with a stitched grin + straw hat
  ctx.fillStyle = '#e07b1e';
  ellipse(ctx, x, gy - 112, 15, 13); ctx.fill();
  ctx.strokeStyle = 'rgba(120,52,8,0.55)';
  ctx.lineWidth = 1.6;
  ctx.beginPath(); ctx.arc(x, gy - 112, 8, Math.PI * 0.3, Math.PI * 0.7); ctx.stroke();
  ctx.fillStyle = '#3a2410';
  ctx.beginPath();
  ctx.moveTo(x - 8, gy - 116); ctx.lineTo(x - 3, gy - 116); ctx.lineTo(x - 5.5, gy - 111); ctx.closePath(); ctx.fill();
  ctx.beginPath();
  ctx.moveTo(x + 3, gy - 116); ctx.lineTo(x + 8, gy - 116); ctx.lineTo(x + 5.5, gy - 111); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = '#3a2410';
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.moveTo(x - 7, gy - 105);
  for (let i = 0; i < 4; i++) ctx.lineTo(x - 3.5 + i * 3.5, gy - 103 - (i % 2) * 2.4);
  ctx.lineTo(x + 7, gy - 105);
  ctx.stroke();
  ctx.fillStyle = '#d9a441';
  ellipse(ctx, x, gy - 124, 21, 5); ctx.fill();
  rr(ctx, x - 9, gy - 138, 18, 13, 3); ctx.fill();
}

// ---------------------------------------------------------------- Bram's dog
// Biscuit: a small farm dog who runs with the farmer — all enthusiasm, no plan.
// (x, y) is the dog's ground anchor, facing right.
export function drawDog(ctx, x, y, o = {}) {
  const run = o.runPhase || 0;
  const bob = Math.abs(Math.sin(run)) * 2.6;
  const f1 = Math.sin(run) * 7; // front-leg stride
  const f2 = Math.sin(run + Math.PI) * 6.5; // hind-leg stride
  ctx.save();
  ctx.translate(x, y);
  ctx.lineCap = 'round';

  // tail — thick at the base, wagging hard
  ctx.strokeStyle = '#8a5a2b';
  ctx.lineWidth = 5.5;
  ctx.beginPath();
  ctx.moveTo(-22, -25 - bob * 0.4);
  ctx.quadraticCurveTo(-32, -30 + Math.sin(run * 1.7) * 3, -31, -41 + Math.sin(run * 1.7) * 5);
  ctx.stroke();

  // far legs (darker, half a stride out of phase)
  ctx.strokeStyle = '#7c4f22';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(11, -20 - bob); ctx.lineTo(11 - f1 * 0.8, -2);
  ctx.moveTo(-13, -20 - bob); ctx.lineTo(-13 - f2 * 0.8, -2);
  ctx.stroke();

  // body — chest and hindquarters as two masses with a saddle patch
  ctx.fillStyle = '#a06a30';
  ellipse(ctx, -13, -27 - bob, 14.5, 12.5); ctx.fill();
  ellipse(ctx, 10, -27 - bob, 15.5, 12); ctx.fill();
  ellipse(ctx, -1, -28 - bob, 16, 11.5); ctx.fill();
  ctx.strokeStyle = 'rgba(46,26,12,0.30)';
  ctx.lineWidth = 1.8;
  ellipse(ctx, -1, -28 - bob, 24.5, 12); ctx.stroke();
  ctx.fillStyle = '#8a5a2b'; // saddle patch over the back
  ctx.beginPath();
  ctx.ellipse(-5, -35 - bob, 13.5, 6, -0.06, Math.PI * 1.02, Math.PI * 1.98);
  ctx.fill();
  ctx.fillStyle = 'rgba(255,225,170,0.32)'; // warm light along the back
  ctx.beginPath();
  ctx.ellipse(2, -36.5 - bob, 12, 4.6, 0, Math.PI * 1.08, Math.PI * 1.7);
  ctx.fill();
  ctx.fillStyle = 'rgba(90,55,20,0.35)'; // belly shade
  ctx.beginPath();
  ctx.ellipse(0, -19.5 - bob, 15, 4.6, 0, Math.PI * 0.15, Math.PI * 0.85);
  ctx.fill();

  // near hind leg — a real haunch: thigh curve, hock, paw
  ctx.strokeStyle = '#a06a30';
  ctx.lineWidth = 6.5;
  ctx.beginPath();
  ctx.moveTo(-14, -26 - bob);
  ctx.quadraticCurveTo(-20, -15 - bob * 0.5, -11 + f2 * 0.35, -9);
  ctx.lineTo(-9 + f2, -2.5);
  ctx.stroke();
  ctx.fillStyle = '#a06a30';
  ellipse(ctx, -6.5 + f2, -2, 5.6, 2.9); ctx.fill();
  // near front leg + paw
  ctx.lineWidth = 5.5;
  ctx.beginPath();
  ctx.moveTo(14, -24 - bob);
  ctx.lineTo(13 + f1, -2.5);
  ctx.stroke();
  ellipse(ctx, 15.5 + f1, -2, 5.4, 2.9); ctx.fill();

  // head — skull, a muzzle with a jaw line, one floppy ear
  ctx.fillStyle = '#a06a30';
  ellipse(ctx, 25, -38 - bob, 11.5, 9.8); ctx.fill();
  ctx.strokeStyle = 'rgba(46,26,12,0.30)';
  ctx.stroke();
  ctx.fillStyle = '#bd8140'; // muzzle
  ellipse(ctx, 34.5, -34.5 - bob, 8.4, 5.6); ctx.fill();
  ctx.strokeStyle = 'rgba(46,26,12,0.35)';
  ctx.lineWidth = 1.5;
  ctx.beginPath(); // jaw line
  ctx.moveTo(29, -30.5 - bob);
  ctx.quadraticCurveTo(35, -29 - bob, 40, -31.5 - bob);
  ctx.stroke();
  ctx.fillStyle = '#2b1a0e'; // nose
  ellipse(ctx, 41.5, -36.5 - bob, 3.1, 2.7); ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.5)';
  ellipse(ctx, 40.6, -37.6 - bob, 1.1, 0.9); ctx.fill();
  // tongue lolling out under the muzzle
  ctx.fillStyle = '#e06a7a';
  ctx.beginPath();
  ctx.moveTo(33, -30 - bob);
  ctx.quadraticCurveTo(37.5, -24.5 - bob, 33.5, -23.2 - bob);
  ctx.quadraticCurveTo(30.5, -25 - bob, 31, -29.5 - bob);
  ctx.closePath(); ctx.fill();
  // eye — bright, with a tan brow spot above it
  ctx.fillStyle = '#e8c39a';
  ellipse(ctx, 27, -44.5 - bob, 4.4, 2.8); ctx.fill();
  ctx.fillStyle = '#fff';
  ellipse(ctx, 27, -40 - bob, 3.5, 3.5); ctx.fill();
  ctx.fillStyle = PAL.ink;
  ellipse(ctx, 28.3, -40 - bob, 1.8, 1.8); ctx.fill();
  // floppy ear, dark, hanging over the back of the skull
  ctx.fillStyle = '#7c4f22';
  ctx.beginPath();
  ctx.moveTo(19, -46 - bob);
  ctx.quadraticCurveTo(12.5, -44 - bob, 13.5, -33 - bob);
  ctx.quadraticCurveTo(14.5, -27.5 - bob, 19.5, -29 - bob);
  ctx.quadraticCurveTo(23, -33 - bob, 21.5, -42 - bob);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = 'rgba(255,225,170,0.20)';
  ellipse(ctx, 17.5, -37 - bob, 2.4, 5.4); ctx.fill();
  // red collar with a gold tag, sitting on the neck
  ctx.strokeStyle = '#c0392b';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(15.5, -32 - bob); ctx.lineTo(20.5, -25.5 - bob);
  ctx.stroke();
  ctx.fillStyle = '#f1c40f';
  ellipse(ctx, 19.5, -23.8 - bob, 2.7, 2.7); ctx.fill();
  ctx.strokeStyle = 'rgba(120,85,10,0.6)';
  ctx.lineWidth = 1;
  ctx.stroke();
  ctx.restore();
}

// ---------------------------------------------------------------- the farmer
// (x, y) is the farmer's ground anchor. Big, looming, knife raised. Facing right.
export function drawFarmer(ctx, x, y, o = {}) {
  const run = o.runPhase || 0;
  const bob = Math.abs(Math.sin(run)) * 5;
  const top = y - 118 - bob;

  ctx.save();
  ctx.translate(x, top);

  // legs — proper denim pant legs with cuffs, ending in real boots
  const l1 = Math.sin(run) * 14;
  const l2 = Math.sin(run + Math.PI) * 14;
  const ankleY = 108 + bob * 0.3;
  ctx.lineCap = 'round';
  for (const [hx, lx] of [[-6, l1], [10, l2]]) {
    const ax = hx + lx;
    ctx.strokeStyle = PAL.farmerDenim;
    ctx.lineWidth = 13.5;
    ctx.beginPath();
    ctx.moveTo(hx, 76); ctx.lineTo(ax, ankleY);
    ctx.stroke();
    // cuff band across the ankle end of the leg
    const dx = ax - hx, dy = ankleY - 76;
    const len = Math.hypot(dx, dy) || 1;
    const ux = dx / len, uy = dy / len;
    ctx.strokeStyle = 'rgba(220,235,250,0.35)';
    ctx.lineWidth = 14.5;
    ctx.beginPath();
    ctx.moveTo(ax - ux * 7, ankleY - uy * 7);
    ctx.lineTo(ax - ux * 1.5, ankleY - uy * 1.5);
    ctx.stroke();
    // boot: shaft, forward toe, flat sole
    ctx.fillStyle = '#3a2415';
    ctx.beginPath();
    ctx.moveTo(ax - 6, ankleY - 5);
    ctx.lineTo(ax + 4, ankleY - 5);
    ctx.lineTo(ax + 5, ankleY + 1);
    ctx.lineTo(ax + 13, ankleY + 2.5);
    ctx.quadraticCurveTo(ax + 15.5, ankleY + 3.2, ax + 14, ankleY + 6);
    ctx.lineTo(ax - 5.5, ankleY + 6);
    ctx.quadraticCurveTo(ax - 7.5, ankleY + 3, ax - 6, ankleY - 5);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#241608';
    ctx.fillRect(ax - 6, ankleY + 5.4, 20.5, 2.8);
    ctx.fillStyle = 'rgba(255,235,200,0.22)';
    ellipse(ctx, ax + 8, ankleY + 0.5, 4.2, 1.6); ctx.fill();
  }

  // torso — red plaid shirt + denim overalls bib
  ctx.fillStyle = PAL.farmerShirt;
  rr(ctx, -19, 26, 42, 56, 9); ctx.fill();
  ctx.strokeStyle = 'rgba(46,26,12,0.45)';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = 'rgba(0,0,0,0.16)';
  for (let i = 0; i < 3; i++) { ctx.fillRect(-19, 36 + i * 15, 42, 3); }
  ctx.fillStyle = 'rgba(255,255,255,0.13)'; // plaid verticals
  for (let i = 0; i < 3; i++) { ctx.fillRect(-12 + i * 13, 27, 3, 54); }
  // overall straps running from the bib up over the shoulders
  ctx.fillStyle = PAL.farmerDenim;
  ctx.fillRect(-11, 27, 7.5, 22);
  ctx.fillRect(7.5, 27, 7.5, 22);
  ctx.fillStyle = '#f1c40f';
  ellipse(ctx, -7.2, 45, 2.2, 2.2); ctx.fill();
  ellipse(ctx, 11.2, 45, 2.2, 2.2); ctx.fill();
  ctx.fillStyle = PAL.farmerDenim;
  rr(ctx, -13, 46, 30, 36, 5); ctx.fill();
  ctx.strokeStyle = 'rgba(255,220,150,0.55)'; // stitch lines on the bib
  ctx.lineWidth = 1.4;
  ctx.setLineDash([4, 3]);
  ctx.strokeRect(-10, 49, 24, 30);
  ctx.setLineDash([]);
  ctx.fillStyle = '#f1c40f';
  ellipse(ctx, -6, 54, 2.6, 2.6); ctx.fill();
  ellipse(ctx, 10, 54, 2.6, 2.6); ctx.fill();
  // storybook shading on the torso: warm top light, shade pooling at the hem
  ctx.save();
  rr(ctx, -19, 26, 42, 56, 9); ctx.clip();
  const fg = ctx.createLinearGradient(0, 26, 0, 82);
  fg.addColorStop(0, 'rgba(255,230,190,0.20)');
  fg.addColorStop(0.55, 'rgba(255,230,190,0)');
  fg.addColorStop(1, 'rgba(30,10,0,0.22)');
  ctx.fillStyle = fg;
  ctx.fillRect(-19, 26, 42, 56);
  ctx.restore();
  // shirt collar peeking above the bib
  ctx.fillStyle = '#8c2f26';
  ctx.beginPath();
  ctx.moveTo(-5, 25); ctx.lineTo(13, 25); ctx.lineTo(4, 33);
  ctx.closePath(); ctx.fill();

  // back arm pumping — with a hand at the end of the sleeve
  ctx.strokeStyle = PAL.farmerShirt;
  ctx.lineWidth = 10;
  ctx.beginPath();
  ctx.moveTo(-14, 34);
  ctx.lineTo(-24, 58 + Math.sin(run) * 7);
  ctx.stroke();
  ctx.fillStyle = '#e8a06a';
  ellipse(ctx, -25, 60 + Math.sin(run) * 7, 5, 5); ctx.fill();

  // front arm raised with the carving knife — hand gripping the handle
  ctx.beginPath();
  ctx.moveTo(18, 34);
  ctx.lineTo(34, 16 + Math.sin(run * 2) * 3);
  ctx.stroke();
  ctx.fillStyle = '#e8a06a';
  ellipse(ctx, 36, 13 + Math.sin(run * 2) * 3, 5.6, 5.6); ctx.fill();
  ctx.save();
  ctx.translate(36, 12 + Math.sin(run * 2) * 3);
  ctx.rotate(-0.5 + Math.sin(run * 2) * 0.12);
  ctx.fillStyle = '#5a3a1e';
  rr(ctx, -3, -16, 6, 16, 3); ctx.fill(); // handle
  const grad = ctx.createLinearGradient(0, -52, 0, -14);
  grad.addColorStop(0, '#eef2f5');
  grad.addColorStop(1, '#aeb9c2');
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.moveTo(-3.5, -14);
  ctx.lineTo(3.5, -14);
  ctx.lineTo(2, -44);
  ctx.quadraticCurveTo(1, -54, -2.5, -50);
  ctx.lineTo(-3.5, -30);
  ctx.closePath();
  ctx.fill();
  ctx.restore();

  // head — sunburnt, moustache, straw hat (the simple face: it read cleaner)
  ctx.fillStyle = '#e8a06a';
  ellipse(ctx, 2, 12, 14.5, 13);
  ctx.fill();
  ctx.fillStyle = '#8a5a2b';
  rr(ctx, -8, 16, 21, 6, 3); ctx.fill(); // moustache
  ctx.fillStyle = PAL.ink;
  ellipse(ctx, 7, 8, 1.9, 2.4); ctx.fill(); // eye
  ctx.strokeStyle = PAL.ink;
  ctx.lineWidth = 2;
  ctx.beginPath(); // angry brow
  ctx.moveTo(2, 3); ctx.lineTo(11, 5);
  ctx.stroke();
  ctx.fillStyle = '#e8c35a';
  ellipse(ctx, 2, 0, 21, 5.5); ctx.fill(); // hat brim
  rr(ctx, -9, -12, 22, 12, 5); ctx.fill(); // hat crown
  ctx.fillStyle = '#b03a2e';
  ctx.fillRect(-9, -3, 22, 3.5);

  ctx.restore();
}

// ---------------------------------------------------------------- scenery & props
// All props take (ctx, x, groundY) with the prop's base sitting on groundY.

export function drawTree(ctx, x, gy, s = 1, hue = 0) {
  ctx.save();
  ctx.translate(x, gy);
  ctx.scale(s, s);
  ctx.fillStyle = '#5f4126';
  rr(ctx, -7, -86, 14, 86, 6); ctx.fill();
  const cols = hue ? ['#c65a24', '#dd8438', '#b84a2b'] : ['#d97b29', '#e8a13a', '#c65a24'];
  ctx.fillStyle = cols[0];
  ellipse(ctx, 0, -118, 52, 44); ctx.fill();
  ctx.fillStyle = cols[1];
  ellipse(ctx, -30, -96, 34, 28); ctx.fill();
  ellipse(ctx, 32, -100, 36, 30); ctx.fill();
  ctx.fillStyle = cols[2];
  ellipse(ctx, 4, -132, 30, 24); ctx.fill();
  ctx.fillStyle = 'rgba(255,220,150,0.5)';
  ellipse(ctx, -14, -126, 15, 10); ctx.fill();
  // canopy texture — soft scallop lines so the crown reads as leaves, not a blob
  ctx.strokeStyle = 'rgba(90,40,14,0.35)';
  ctx.lineWidth = 2;
  const arcs = [[-26, -108, 13], [8, -96, 15], [30, -122, 11], [-6, -140, 12], [-38, -88, 9]];
  for (const [ax, ay, ar] of arcs) {
    ctx.beginPath();
    ctx.arc(ax, ay, ar, Math.PI * 0.1, Math.PI * 0.75);
    ctx.stroke();
  }
  ctx.restore();
}

export function drawPumpkin(ctx, x, gy, s = 1) {
  ctx.save();
  ctx.translate(x, gy);
  ctx.scale(s, s);
  ctx.fillStyle = '#d96f1e';
  ellipse(ctx, 0, -13, 21, 14); ctx.fill();
  ctx.fillStyle = '#c65f16';
  ellipse(ctx, -9, -13, 12, 13); ctx.fill();
  ellipse(ctx, 9, -13, 12, 13); ctx.fill();
  ctx.strokeStyle = 'rgba(120,52,8,0.5)';
  ctx.lineWidth = 1.8;
  for (const rx of [-13, 0, 13]) {
    ctx.beginPath();
    ctx.arc(rx * 0.4, -13, Math.abs(rx) + 8, Math.PI * 0.25, Math.PI * 0.75);
    ctx.stroke();
  }
  ctx.fillStyle = '#5f7a2e';
  rr(ctx, -2.5, -30, 5, 7, 2); ctx.fill();
  ctx.restore();
}

export function drawFenceRun(ctx, x, gy, w) {
  ctx.fillStyle = PAL.woodDark;
  for (let px = x; px < x + w; px += 46) ctx.fillRect(px, gy - 52, 7, 52);
  ctx.fillStyle = PAL.wood;
  ctx.fillRect(x - 4, gy - 46, w + 8, 8);
  ctx.fillRect(x - 4, gy - 24, w + 8, 8);
  // wood grain lines along the rails
  ctx.strokeStyle = 'rgba(62,38,16,0.45)';
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.moveTo(x - 4, gy - 42.5);
  for (let gx = x; gx < x + w; gx += 58) ctx.quadraticCurveTo(gx + 20, gy - 44 + ((gx * 7) % 3), gx + 46, gy - 42.5);
  ctx.moveTo(x - 4, gy - 20.5);
  for (let gx = x; gx < x + w; gx += 58) ctx.quadraticCurveTo(gx + 20, gy - 22 + ((gx * 5) % 3), gx + 46, gy - 20.5);
  ctx.stroke();
}

// A red barn front with a white-cross door — the farm's anchor building.
export function drawBarnBuilding(ctx, x, gy, s = 1) {
  ctx.save();
  ctx.translate(x, gy);
  ctx.scale(s, s);
  ctx.fillStyle = PAL.barnDark;
  ctx.beginPath();
  ctx.moveTo(-86, -150); ctx.lineTo(0, -196); ctx.lineTo(86, -150); ctx.lineTo(86, 0); ctx.lineTo(-86, 0);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = PAL.barnRed;
  ctx.fillRect(-78, -146, 156, 146);
  ctx.fillStyle = '#5f231b';
  ctx.beginPath();
  ctx.moveTo(-90, -146); ctx.lineTo(0, -198); ctx.lineTo(90, -146); ctx.lineTo(74, -146); ctx.lineTo(0, -186); ctx.lineTo(-74, -146);
  ctx.closePath(); ctx.fill();
  // loft window
  ctx.fillStyle = '#ffd98a';
  rr(ctx, -13, -132, 26, 26, 3); ctx.fill();
  ctx.strokeStyle = '#fff6e3';
  ctx.lineWidth = 3;
  ctx.strokeRect(-13, -132, 26, 26);
  ctx.beginPath(); ctx.moveTo(0, -132); ctx.lineTo(0, -106); ctx.moveTo(-13, -119); ctx.lineTo(13, -119); ctx.stroke();
  // big door with white cross
  ctx.fillStyle = '#7c271e';
  rr(ctx, -27, -78, 54, 78, 3); ctx.fill();
  ctx.strokeStyle = '#fff6e3';
  ctx.lineWidth = 5;
  ctx.strokeRect(-27, -78, 54, 78);
  ctx.beginPath();
  ctx.moveTo(-27, -78); ctx.lineTo(27, 0); ctx.moveTo(27, -78); ctx.lineTo(-27, 0);
  ctx.stroke();
  ctx.restore();
}

export function drawLantern(ctx, x, y, t) {
  const sway = Math.sin(t * 1.4 + x) * 3;
  ctx.strokeStyle = 'rgba(40,22,10,0.8)';
  ctx.lineWidth = 2.5;
  ctx.beginPath(); ctx.moveTo(x, y - 52); ctx.lineTo(x + sway, y - 18); ctx.stroke();
  // a glow big enough to justify the light pools on the barn floor
  const glow = ctx.createRadialGradient(x + sway, y, 2, x + sway, y, 64);
  glow.addColorStop(0, 'rgba(255,196,86,0.65)');
  glow.addColorStop(1, 'rgba(255,196,86,0)');
  ctx.fillStyle = glow;
  ellipse(ctx, x + sway, y, 64, 64); ctx.fill();
  // iron frame: cap, glass, cross bars, base knob — a lantern, not a latch
  ctx.fillStyle = '#3a2415';
  ctx.beginPath();
  ctx.moveTo(x + sway - 8, y - 16); ctx.lineTo(x + sway + 8, y - 16); ctx.lineTo(x + sway + 3.5, y - 22); ctx.lineTo(x + sway - 3.5, y - 22);
  ctx.closePath(); ctx.fill();
  rr(ctx, x + sway - 10, y - 16, 20, 30, 3); ctx.fill();
  ctx.fillStyle = '#ffcf6e';
  rr(ctx, x + sway - 6.5, y - 12.5, 13, 23, 2); ctx.fill();
  ctx.fillStyle = 'rgba(255,246,214,0.95)';
  ellipse(ctx, x + sway, y - 1, 3.6, 6.4); ctx.fill();
  ctx.strokeStyle = 'rgba(58,36,21,0.85)';
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.moveTo(x + sway, y - 12.5); ctx.lineTo(x + sway, y + 10.5);
  ctx.moveTo(x + sway - 6.5, y - 1); ctx.lineTo(x + sway + 6.5, y - 1);
  ctx.stroke();
  ctx.fillStyle = '#3a2415';
  ellipse(ctx, x + sway, y + 16.5, 4, 3); ctx.fill();
}

// ---------------------------------------------------------------- hazards & pickups

export function drawFenceHazard(ctx, x, gy) {
  ctx.fillStyle = PAL.woodDark;
  ctx.fillRect(x, gy - 56, 8, 56);
  ctx.fillRect(x + 44, gy - 56, 8, 56);
  ctx.fillStyle = PAL.wood;
  ctx.fillRect(x - 5, gy - 52, 62, 9);
  ctx.fillRect(x - 5, gy - 30, 62, 9);
  ctx.fillStyle = '#fff6e3';
  ctx.beginPath();
  ctx.moveTo(x + 12, gy - 52); ctx.lineTo(x + 22, gy - 64); ctx.lineTo(x + 32, gy - 52);
  ctx.closePath(); ctx.fill();
}

export function drawHayBale(ctx, x, gy, big = false) {
  const w = big ? 74 : 56;
  const h = big ? 54 : 42;
  ctx.fillStyle = '#dfa83e';
  rr(ctx, x, gy - h, w, h, 12); ctx.fill();
  // straw strokes: wavy, varied, following the bale's roundness — uniform
  // straight ticks used to read as lettering against the twine bands
  ctx.lineWidth = 1.7;
  for (let i = 0; i < 11; i++) {
    const ry = gy - h + 8 + i * (h - 15) / 10;
    const inset = 6 + Math.abs(i - 5) * 1.1;
    const sx = x + inset + (i % 3) * 4;
    const len = (w - inset * 2) * (0.55 + (i % 4) * 0.13);
    ctx.strokeStyle = i % 2 ? 'rgba(140,95,20,0.5)' : 'rgba(255,240,190,0.5)';
    ctx.beginPath();
    ctx.moveTo(sx, ry);
    ctx.quadraticCurveTo(sx + len / 2, ry + (i % 2 ? 2.6 : -2.6), sx + len, ry + (i % 3 - 1) * 1.6);
    ctx.stroke();
  }
  // twine bands, slightly wavy so they sit on the straw
  ctx.strokeStyle = '#b9832a';
  ctx.lineWidth = 3;
  for (const fx of [0.3, 0.68]) {
    ctx.beginPath();
    ctx.moveTo(x + w * fx, gy - h + 3);
    ctx.quadraticCurveTo(x + w * fx + 2.5, gy - h / 2, x + w * fx, gy - 3);
    ctx.stroke();
  }
  ctx.fillStyle = 'rgba(255,240,190,0.5)';
  rr(ctx, x + 5, gy - h + 4, w - 10, 8, 4); ctx.fill();
  // loose straws poking out of the silhouette
  ctx.strokeStyle = 'rgba(146,102,24,0.8)';
  ctx.lineWidth = 1.8;
  for (const [px, py, a] of [[0.16, 0.04, -0.7], [0.55, 0.0, -0.25], [0.86, 0.1, 0.5], [0.97, 0.45, 0.9], [0.03, 0.5, -2.6]]) {
    const sx = x + w * px, sy = gy - h + h * py;
    ctx.beginPath();
    ctx.moveTo(sx, sy);
    ctx.lineTo(sx + Math.cos(a) * 9, sy + Math.sin(a) * 9);
    ctx.stroke();
  }
  ctx.strokeStyle = 'rgba(90,58,12,0.5)';
  ctx.lineWidth = 2;
  rr(ctx, x, gy - h, w, h, 12); ctx.stroke();
}

export function drawMud(ctx, x, gy, w) {
  ctx.fillStyle = '#5d4023';
  ellipse(ctx, x + w / 2, gy + 4, w / 2, 9); ctx.fill();
  ctx.fillStyle = '#71522c';
  ellipse(ctx, x + w / 2 - 8, gy + 2, w / 3, 6); ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.18)';
  ellipse(ctx, x + w / 2 - 16, gy + 1, 16, 3); ctx.fill();
  ctx.strokeStyle = 'rgba(30,18,6,0.5)';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.ellipse(x + w / 2 + 12, gy + 3, 13, 3.4, 0, Math.PI * 0.2, Math.PI * 1.1);
  ctx.stroke();
}

export function drawBarrel(ctx, x, gy) {
  ctx.fillStyle = '#8a5a30';
  rr(ctx, x, gy - 52, 40, 52, 8); ctx.fill();
  ctx.strokeStyle = 'rgba(46,26,12,0.5)';
  ctx.lineWidth = 2;
  rr(ctx, x, gy - 52, 40, 52, 8); ctx.stroke();
  ctx.strokeStyle = 'rgba(62,38,16,0.4)';
  ctx.lineWidth = 1.4;
  for (const gx of [x + 14, x + 26]) {
    ctx.beginPath();
    ctx.moveTo(gx, gy - 49);
    ctx.quadraticCurveTo(gx + 2, gy - 26, gx, gy - 3);
    ctx.stroke();
  }
  ctx.fillStyle = '#4c3320';
  ctx.fillRect(x, gy - 40, 40, 5);
  ctx.fillRect(x, gy - 16, 40, 5);
  ctx.fillStyle = 'rgba(255,235,200,0.35)';
  ctx.fillRect(x + 6, gy - 50, 7, 48);
}

export function drawCrates(ctx, x, gy) {
  ctx.fillStyle = '#a4743e';
  rr(ctx, x, gy - 44, 46, 44, 3); ctx.fill();
  rr(ctx, x + 8, gy - 84, 40, 40, 3); ctx.fill();
  ctx.strokeStyle = '#77502c';
  ctx.lineWidth = 3.5;
  ctx.strokeRect(x + 2, gy - 42, 42, 40);
  ctx.strokeRect(x + 10, gy - 82, 36, 36);
  ctx.beginPath();
  ctx.moveTo(x + 2, gy - 42); ctx.lineTo(x + 44, gy - 2);
  ctx.moveTo(x + 44, gy - 42); ctx.lineTo(x + 2, gy - 2);
  ctx.stroke();
}

// The oven: a black iron range whose door bursts open with flame on a timer.
// flame: 0 (shut) .. 1 (full burst)
export function drawOven(ctx, x, gy, flame, t) {
  // heat shimmer + steam wisps off the hot stovetop
  ctx.strokeStyle = 'rgba(255,255,255,0.34)';
  ctx.lineWidth = 2.6;
  ctx.lineCap = 'round';
  for (const [ox, ph] of [[16, 0], [33, 2.1]]) {
    ctx.beginPath();
    ctx.moveTo(x + ox, gy - 136);
    ctx.quadraticCurveTo(x + ox + 6 + Math.sin(t * 3 + ph) * 3, gy - 152, x + ox + Math.sin(t * 2.2 + ph) * 5, gy - 170);
    ctx.stroke();
  }
  ctx.fillStyle = '#2b2b30';
  rr(ctx, x, gy - 108, 86, 108, 8); ctx.fill();
  ctx.fillStyle = '#3d3d44';
  rr(ctx, x + 6, gy - 130, 74, 26, 6); ctx.fill(); // stovetop back
  ctx.fillStyle = '#17171a';
  ellipse(ctx, x + 24, gy - 118, 11, 5); ctx.fill();
  ellipse(ctx, x + 58, gy - 118, 13, 5); ctx.fill();
  // a stock pot simmering on the stove top
  ctx.fillStyle = '#686874';
  rr(ctx, x + 46, gy - 128, 32, 20, 3); ctx.fill();
  ctx.strokeStyle = 'rgba(0,0,0,0.45)';
  ctx.lineWidth = 1.6;
  ctx.stroke();
  ctx.fillStyle = 'rgba(255,255,255,0.28)';
  ctx.fillRect(x + 50, gy - 125, 6, 15);
  ctx.fillStyle = '#82828e';
  rr(ctx, x + 43, gy - 132, 38, 6, 3); ctx.fill();
  ctx.fillStyle = '#2b2b30';
  ellipse(ctx, x + 62, gy - 134, 3.4, 2.6); ctx.fill();
  // temperature dial — deep in the red
  ctx.fillStyle = '#efe9dc';
  ellipse(ctx, x + 43, gy - 92, 10, 10); ctx.fill();
  ctx.strokeStyle = '#c0392b';
  ctx.lineWidth = 2.5;
  ctx.beginPath(); ctx.moveTo(x + 43, gy - 92); ctx.lineTo(x + 49, gy - 98); ctx.stroke();
  ctx.fillStyle = '#c0392b';
  ctx.font = 'bold 10px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('425°F', x + 43, gy - 76);
  // door
  const open = flame > 0.05;
  ctx.fillStyle = open ? '#120d0a' : '#45454d';
  rr(ctx, x + 12, gy - 66, 62, 56, 6); ctx.fill();
  if (open) {
    // flame as three flickering tongues, not a searchlight cone
    const flick = 0.85 + Math.sin(t * 31) * 0.15;
    const fw = (26 + flame * 74) * flick;
    const tongue = (cy, len, hgt, col, ph) => {
      ctx.fillStyle = col;
      ctx.beginPath();
      ctx.moveTo(x + 14, cy - hgt * 0.55);
      ctx.quadraticCurveTo(x + 14 + len * 0.55, cy - hgt, x + 14 + len, cy + Math.sin(t * 23 + ph) * 3.5);
      ctx.quadraticCurveTo(x + 14 + len * 0.55, cy + hgt * 0.8, x + 14, cy + hgt * 0.55);
      ctx.closePath(); ctx.fill();
    };
    tongue(gy - 40, fw + 30, 17, 'rgba(255,110,18,0.92)', 0);
    tongue(gy - 37, fw * 0.72 + 18, 12.5, 'rgba(255,176,32,0.92)', 2.1);
    tongue(gy - 39.5, fw * 0.45 + 10, 8, 'rgba(255,226,140,0.95)', 4.4);
    ctx.fillStyle = 'rgba(255,230,150,0.9)';
    ellipse(ctx, x + 26, gy - 38, 13, 10); ctx.fill();
  } else {
    ctx.fillStyle = 'rgba(255,140,40,0.5)';
    rr(ctx, x + 18, gy - 60, 50, 44, 5); ctx.fill();
  }
  ctx.fillStyle = '#888';
  rr(ctx, x + 12, gy - 72, 62, 6, 3); ctx.fill(); // handle
  // panel seams + rivets so the iron reads as built, not pasted
  ctx.strokeStyle = 'rgba(0,0,0,0.5)';
  ctx.lineWidth = 1.6;
  rr(ctx, x + 3, gy - 104, 80, 100, 7); ctx.stroke();
  ctx.fillStyle = '#8f8f99';
  for (const [rx, ry] of [[10, -100], [76, -100], [10, -10], [76, -10]]) {
    ellipse(ctx, x + rx, gy + ry, 2.2, 2.2); ctx.fill();
  }
}

// A carving knife, drawn pointing down-left in flight. angle in radians.
export function drawKnife(ctx, x, y, angle, s = 1) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.scale(s, s);
  ctx.fillStyle = '#5a3a1e';
  rr(ctx, -4, -26, 8, 24, 3.5); ctx.fill();
  const grad = ctx.createLinearGradient(0, 0, 0, 44);
  grad.addColorStop(0, '#eef2f5');
  grad.addColorStop(1, '#9fb0bc');
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.moveTo(-5, 0);
  ctx.lineTo(5, 0);
  ctx.lineTo(3.4, 30);
  ctx.quadraticCurveTo(2.4, 44, -3.4, 38);
  ctx.lineTo(-5, 16);
  ctx.closePath(); ctx.fill();
  ctx.restore();
}

export function drawRollingPin(ctx, x, gy, rot) {
  ctx.save();
  ctx.translate(x, gy - 13);
  ctx.rotate(rot);
  // handles rotate with the body — a pin is one rigid piece of wood
  ctx.fillStyle = '#8a5a30';
  rr(ctx, -43, -4, 13, 8, 3); ctx.fill();
  rr(ctx, 30, -4, 13, 8, 3); ctx.fill();
  ctx.fillStyle = '#c99a5e';
  rr(ctx, -30, -11, 60, 22, 10); ctx.fill();
  ctx.strokeStyle = 'rgba(46,26,12,0.4)';
  ctx.lineWidth = 1.8;
  ctx.stroke();
  ctx.fillStyle = '#a4743e';
  ctx.fillRect(-30, -3, 60, 5);
  ctx.fillStyle = 'rgba(255,240,210,0.5)';
  rr(ctx, -24, -9, 48, 4.5, 2); ctx.fill();
  ctx.restore();
}

export function drawPot(ctx, x, y) {
  ctx.fillStyle = '#565660';
  ctx.beginPath();
  ctx.moveTo(x - 20, y);
  ctx.lineTo(x + 20, y);
  ctx.lineTo(x + 15, y + 26);
  ctx.quadraticCurveTo(x, y + 32, x - 15, y + 26);
  ctx.closePath(); ctx.fill();
  // a lit edge down the left so the iron reads round, not flat
  ctx.fillStyle = 'rgba(255,255,255,0.20)';
  ctx.beginPath();
  ctx.moveTo(x - 17, y + 2);
  ctx.lineTo(x - 9, y + 2);
  ctx.lineTo(x - 11, y + 24);
  ctx.quadraticCurveTo(x - 15, y + 22, x - 17, y + 2);
  ctx.closePath(); ctx.fill();
  // side handles
  ctx.strokeStyle = '#3d3d44';
  ctx.lineWidth = 3;
  ctx.beginPath(); ctx.arc(x - 21, y + 9, 5, Math.PI * 0.5, Math.PI * 1.5); ctx.stroke();
  ctx.beginPath(); ctx.arc(x + 21, y + 9, 5, Math.PI * 1.5, Math.PI * 0.5); ctx.stroke();
  // rim + dark interior + lid handle
  ctx.fillStyle = '#3d3d44';
  ctx.fillRect(x - 23, y - 5, 46, 6);
  ctx.fillStyle = '#232329';
  ellipse(ctx, x, y - 2, 19, 3.2); ctx.fill();
  ctx.strokeStyle = '#3d3d44';
  ctx.lineWidth = 3.5;
  ctx.beginPath(); ctx.arc(x, y - 6, 7, Math.PI, 0); ctx.stroke();
}

export function drawCorn(ctx, x, y, t) {
  const bob = Math.sin(t * 3 + x * 0.05) * 3;
  ctx.save();
  ctx.translate(x, y + bob);
  ctx.rotate(0.5);
  ctx.fillStyle = '#f5c542';
  ellipse(ctx, 0, 0, 8, 15); ctx.fill();
  ctx.fillStyle = '#e0aa26';
  for (let rI = -1; rI <= 1; rI++) for (let cI = -2; cI <= 2; cI++) {
    ellipse(ctx, rI * 4.4, cI * 5.4, 1.7, 2.3); ctx.fill();
  }
  ctx.fillStyle = '#6f9a3d';
  ctx.beginPath();
  ctx.moveTo(-6, 8); ctx.quadraticCurveTo(-14, 18, -4, 20); ctx.quadraticCurveTo(-2, 13, 0, 9);
  ctx.closePath(); ctx.fill();
  ctx.restore();
}

export function drawFeatherPickup(ctx, x, y, t) {
  const bob = Math.sin(t * 2.6 + x * 0.04) * 4;
  ctx.save();
  ctx.translate(x, y + bob);
  ctx.rotate(-0.5 + Math.sin(t * 2 + x) * 0.12);
  const glow = ctx.createRadialGradient(0, 0, 2, 0, 0, 24);
  glow.addColorStop(0, 'rgba(255,240,190,0.75)');
  glow.addColorStop(1, 'rgba(255,240,190,0)');
  ctx.fillStyle = glow;
  ellipse(ctx, 0, 0, 24, 24); ctx.fill();
  ctx.fillStyle = '#fdf6dd';
  ctx.beginPath();
  ctx.moveTo(0, -17);
  ctx.quadraticCurveTo(11, -6, 7, 10);
  ctx.quadraticCurveTo(3, 17, 0, 18);
  ctx.quadraticCurveTo(-3, 17, -7, 10);
  ctx.quadraticCurveTo(-11, -6, 0, -17);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = '#c9a86a';
  ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(0, -15); ctx.lineTo(0, 17); ctx.stroke();
  ctx.restore();
}

// The finish: a white gate with a presidential-seal style banner — PARDONED!
export function drawPardonGate(ctx, x, gy, t) {
  ctx.fillStyle = '#f4ead2';
  ctx.fillRect(x, gy - 176, 14, 176);
  ctx.fillRect(x + 118, gy - 176, 14, 176);
  ctx.strokeStyle = 'rgba(120,95,50,0.55)';
  ctx.lineWidth = 1.5;
  for (const px of [x + 7, x + 125]) {
    ctx.beginPath();
    ctx.moveTo(px, gy - 168);
    ctx.quadraticCurveTo(px + 2.5, gy - 90, px, gy - 10);
    ctx.stroke();
  }
  ctx.fillStyle = '#e3d3ac';
  ctx.fillRect(x - 6, gy - 190, 144, 16);
  ctx.strokeStyle = 'rgba(120,95,50,0.6)';
  ctx.strokeRect(x - 6, gy - 190, 144, 16);
  // bunting
  const cols = ['#b03a2e', '#f4ead2', '#2e5f8a'];
  for (let i = 0; i < 6; i++) {
    ctx.fillStyle = cols[i % 3];
    ctx.beginPath();
    ctx.moveTo(x + 8 + i * 20, gy - 174);
    ctx.quadraticCurveTo(x + 18 + i * 20, gy - 156, x + 28 + i * 20, gy - 174);
    ctx.closePath(); ctx.fill();
  }
  // seal medallion
  const cy = gy - 128;
  ctx.fillStyle = '#2e5f8a';
  ellipse(ctx, x + 66, cy, 25, 25); ctx.fill();
  ctx.strokeStyle = '#f1c40f';
  ctx.lineWidth = 3;
  ctx.beginPath(); ctx.arc(x + 66, cy, 21, 0, Math.PI * 2); ctx.stroke();
  ctx.fillStyle = '#f4ead2';
  ctx.font = 'bold 15px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('★', x + 66, cy + 5);
  ctx.fillStyle = '#3a2415';
  ctx.font = 'bold 13px system-ui, sans-serif';
  ctx.fillText('PARDON GATE', x + 66, gy - 84);
  // light sparkles
  ctx.fillStyle = `rgba(255,220,120,${0.5 + Math.sin(t * 4) * 0.3})`;
  ellipse(ctx, x + 20, gy - 210, 3, 3); ctx.fill();
  ellipse(ctx, x + 112, gy - 216, 2.4, 2.4); ctx.fill();
}
