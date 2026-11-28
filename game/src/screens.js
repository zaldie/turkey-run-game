// No Gravy Tonight! — title and end screens, drawn over the game's own world render.

import { GROUND_Y, H, RUN_LENGTH, W } from './config.js';
import { PAL, drawDog, drawFarmer, drawPardonGate, drawPumpkin, drawTurkey, ellipse, rr } from './art.js';
import { bubble } from './render.js';

function bigPanel(ctx, x, y, wdt, hgt) {
  ctx.fillStyle = 'rgba(26,13,6,0.88)';
  rr(ctx, x, y, wdt, hgt, 18);
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,205,120,0.65)';
  ctx.lineWidth = 2;
  ctx.stroke();
}

export function drawTitle(ctx, w, save) {
  // posed chase at the bottom of the farm scene — the turkey as the hero of the cover
  ctx.fillStyle = 'rgba(30,14,4,0.25)';
  ellipse(ctx, 140, GROUND_Y + 12, 46, 7.5); ctx.fill();
  ellipse(ctx, 336, GROUND_Y + 10, 28, 5.5); ctx.fill();
  ellipse(ctx, 592, GROUND_Y + 13, 62, 9); ctx.fill();
  drawFarmer(ctx, 128, GROUND_Y, { runPhase: w.t * 11 });
  drawDog(ctx, 330, GROUND_Y, { runPhase: w.t * 15 + 1 });
  // pumpkin cluster filling the right of the strip
  drawPumpkin(ctx, 884, GROUND_Y + 2, 1.3);
  drawPumpkin(ctx, 950, GROUND_Y + 2, 0.9);
  ctx.save();
  ctx.translate(585, GROUND_Y);
  ctx.scale(1.45, 1.45);
  drawTurkey(ctx, 0, 0, { runPhase: w.t * 12.5, t: w.t });
  ctx.restore();

  bigPanel(ctx, 197, 30, 630, 302);
  // badge
  ctx.fillStyle = '#b03a2e';
  const badge = 'A THANKSGIVING CHASE · 3 ZONES · 6 HAZARDS';
  ctx.font = 'bold 12px system-ui, sans-serif';
  const bw = ctx.measureText(badge).width + 30;
  rr(ctx, W / 2 - bw / 2, 48, bw, 24, 12);
  ctx.fill();
  ctx.fillStyle = '#ffe9d0';
  ctx.textAlign = 'center';
  ctx.fillText(badge, W / 2, 64);

  ctx.fillStyle = '#ffd23e';
  ctx.font = 'bold 57px Georgia, "Times New Roman", serif';
  ctx.fillText('NO GRAVY TONIGHT!', W / 2, 128);
  ctx.fillStyle = '#fff6e3';
  ctx.font = '15.5px system-ui, sans-serif';
  ctx.fillText('Outrun Farmer Bram, dodge the 425°F oven & the carving knife —', W / 2, 158);
  ctx.fillText('and reach the Pardon Gate before dinner is served.', W / 2, 180);

  // roadmap chips
  const stops = ['① DAWN FARMYARD', '② LANTERN BARN', '③ 425°F KITCHEN', '★ PARDONED!'];
  let cx = 232;
  ctx.font = 'bold 12px system-ui, sans-serif';
  stops.forEach((s, i) => {
    const wdt = ctx.measureText(s).width + 22;
    ctx.fillStyle = i === 3 ? '#1f7a4d' : 'rgba(255,246,227,0.14)';
    rr(ctx, cx, 198, wdt, 27, 13.5);
    ctx.fill();
    ctx.fillStyle = '#fff6e3';
    ctx.textAlign = 'left';
    ctx.fillText(s, cx + 11, 216);
    cx += wdt + 8;
    if (i < 3) {
      ctx.fillStyle = '#ffb35e';
      ctx.fillText('›', cx - 4, 216);
      cx += 8;
    }
  });
  ctx.textAlign = 'center';

  // play button (gentle pulse) + best chip
  const pulse = 1 + Math.sin(w.t * 3.2) * 0.02;
  ctx.save();
  ctx.translate(W / 2 - 88, 268);
  ctx.scale(pulse, pulse);
  const grad = ctx.createLinearGradient(0, -24, 0, 24);
  grad.addColorStop(0, '#ffb03a');
  grad.addColorStop(1, '#e07b1e');
  ctx.fillStyle = grad;
  rr(ctx, -118, -23, 236, 46, 12);
  ctx.fill();
  ctx.fillStyle = '#3a1c05';
  ctx.font = 'bold 19px system-ui, sans-serif';
  ctx.fillText('RUN FOR IT!  [SPACE]', 0, 7);
  ctx.restore();

  ctx.fillStyle = 'rgba(255,246,227,0.14)';
  const bestTxt = `BEST: ${Math.floor(save.best || 0).toLocaleString('en-US')} · ESCAPES: ${save.escapes || 0}`;
  ctx.font = 'bold 12.5px system-ui, sans-serif';
  const bw2 = ctx.measureText(bestTxt).width + 26;
  rr(ctx, W / 2 + 138, 245, bw2, 46, 12);
  ctx.fill();
  ctx.fillStyle = '#ffe9a8';
  ctx.fillText(bestTxt, W / 2 + 138 + bw2 / 2, 273);

  // feature chips
  const feats = ['FEATHER DASH', 'DOUBLE-FLAP GLIDE', 'HIDE IN THE HAY', 'CORN DECOYS', 'CLOSE CALL BONUS'];
  let fx = 0;
  ctx.font = 'bold 11.5px system-ui, sans-serif';
  const widths = feats.map((f) => ctx.measureText(f).width + 22);
  fx = W / 2 - (widths.reduce((a, b) => a + b, 0) + (feats.length - 1) * 8) / 2;
  feats.forEach((f, i) => {
    ctx.fillStyle = 'rgba(26,13,6,0.8)';
    rr(ctx, fx, 348, widths[i], 25, 12.5);
    ctx.fill();
    ctx.fillStyle = '#ffd98a';
    ctx.fillText(f, fx + widths[i] / 2, 365);
    fx += widths[i] + 8;
  });

  // the farmer's shout goes last so the panel never swallows it
  bubble(ctx, 196, GROUND_Y - 200, 'COME BACK HERE, DINNER!');

  // controls footer
  ctx.fillStyle = 'rgba(26,13,6,0.72)';
  rr(ctx, 132, H - 40, 760, 28, 14);
  ctx.fill();
  ctx.fillStyle = '#fff6e3';
  ctx.font = '12.5px system-ui, sans-serif';
  ctx.fillText('SPACE / W — Jump, again to Glide · S / ↓ — Slide & Hide · SHIFT — Feather Dash · K — Corn Decoy · M — Mute', W / 2, H - 21);
}

function statGrid(ctx, w, cx, y) {
  const stats = [
    ['SCORE', Math.floor(w.score).toLocaleString('en-US')],
    ['DISTANCE', `${Math.min(RUN_LENGTH, Math.floor(w.distance))}m`],
    ['CORN', `${w.stats.corn}`],
    ['CLOSE CALLS', `${w.stats.nearMiss}`],
    ['BEST COMBO', `×${w.stats.bestCombo}`],
    ['FEATHERS LEFT', `${Math.max(0, w.lives)}`],
  ];
  stats.forEach((s, i) => {
    const colX = cx - 168 + (i % 3) * 168;
    const rowY = y + Math.floor(i / 3) * 47;
    ctx.textAlign = 'center';
    ctx.fillStyle = '#ffb35e';
    ctx.font = 'bold 10.5px system-ui, sans-serif';
    ctx.fillText(s[0], colX, rowY);
    ctx.fillStyle = '#fff6e3';
    ctx.font = 'bold 21px system-ui, sans-serif';
    ctx.fillText(s[1], colX, rowY + 25);
  });
  ctx.textAlign = 'center';
}

export function drawEnd(ctx, w, save) {
  if (w.state === 'escaped') {
    // outside at last: an opaque dawn sky (no kitchen ghosts bleeding through),
    // a fenced yard under the gate, and the gate standing clear at the right
    const dawn = ctx.createLinearGradient(0, 0, 0, H);
    dawn.addColorStop(0, '#7e3d68');
    dawn.addColorStop(0.55, '#d96b4a');
    dawn.addColorStop(1, '#f7a83c');
    ctx.fillStyle = dawn;
    ctx.fillRect(0, 0, W, H);
    const sun = ctx.createRadialGradient(884, 128, 8, 884, 128, 120);
    sun.addColorStop(0, 'rgba(255,244,205,0.75)');
    sun.addColorStop(1, 'rgba(255,244,205,0)');
    ctx.fillStyle = sun;
    ctx.fillRect(740, 0, 284, 280);
    ctx.fillStyle = '#ffeec2';
    ellipse(ctx, 884, 128, 30, 30); ctx.fill();
    // the yard: ground band, a fence run behind the gate, pumpkins by the posts
    ctx.fillStyle = '#b06a34';
    ctx.fillRect(0, GROUND_Y + 4, W, H - GROUND_Y);
    ctx.fillStyle = 'rgba(120,66,30,0.55)';
    ctx.fillRect(0, GROUND_Y + 4, W, 5);
    ctx.strokeStyle = 'rgba(96,54,26,0.65)';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(616, GROUND_Y - 44); ctx.lineTo(1024, GROUND_Y - 44);
    ctx.moveTo(616, GROUND_Y - 20); ctx.lineTo(1024, GROUND_Y - 20);
    ctx.stroke();
    ctx.fillStyle = 'rgba(96,54,26,0.75)';
    for (let fx = 632; fx < 1024; fx += 52) ctx.fillRect(fx, GROUND_Y - 52, 6, 56);
    drawPumpkin(ctx, 640, GROUND_Y + 6, 0.8);
    drawPumpkin(ctx, 986, GROUND_Y + 6, 0.95);
    // celebration dressing: bunting swags + falling confetti over the yard
    const flagCols = ['#e74c3c', '#f4b942', '#3fa46a', '#4a90c2', '#e8e3d5'];
    ctx.lineWidth = 2.4;
    for (const [x0, x1, sag] of [[-10, 520, 54], [500, 1034, 64]]) {
      ctx.strokeStyle = 'rgba(43,26,12,0.55)';
      ctx.beginPath();
      ctx.moveTo(x0, 26);
      ctx.quadraticCurveTo((x0 + x1) / 2, 26 + sag, x1, 26);
      ctx.stroke();
      for (let i = 1; i < 9; i++) {
        const tt = i / 9;
        const fx = (1 - tt) * (1 - tt) * x0 + 2 * (1 - tt) * tt * ((x0 + x1) / 2) + tt * tt * x1;
        const fy = (1 - tt) * (1 - tt) * 26 + 2 * (1 - tt) * tt * (26 + sag) + tt * tt * 26;
        ctx.fillStyle = flagCols[i % flagCols.length];
        ctx.beginPath();
        ctx.moveTo(fx - 11, fy);
        ctx.lineTo(fx + 11, fy);
        ctx.lineTo(fx, fy + 19);
        ctx.closePath(); ctx.fill();
      }
    }
    for (let i = 0; i < 34; i++) {
      const r1 = Math.abs(Math.sin(i * 127.1) * 43758.5453) % 1;
      const r2 = Math.abs(Math.sin(i * 311.7) * 12543.123) % 1;
      const cxp = r1 * W;
      const cyp = (r2 * H * 0.62 + w.t * 46) % (H * 0.66);
      ctx.save();
      ctx.translate(cxp + Math.sin(w.t * 2 + i) * 7, cyp);
      ctx.rotate(i * 1.7 + w.t * (1 + r2));
      ctx.fillStyle = flagCols[i % flagCols.length];
      ctx.fillRect(-5, -2.5, 10, 5);
      ctx.restore();
    }
    drawPardonGate(ctx, 742, GROUND_Y, w.t);
    ctx.fillStyle = 'rgba(30,14,4,0.25)';
    ellipse(ctx, 678, GROUND_Y + 12, 52, 8); ctx.fill();
    ctx.save();
    ctx.translate(672, GROUND_Y);
    ctx.scale(1.25, 1.25);
    drawTurkey(ctx, 0, 0, { runPhase: 0, t: w.t, gliding: true });
    ctx.restore();
    bigPanel(ctx, 36, 96, 566, 348);
    drawEndBody(ctx, w, save, 319);
    return;
  }
  ctx.fillStyle = 'rgba(20,4,2,0.55)';
  ctx.fillRect(0, 0, W, H);
  bigPanel(ctx, 212, 96, 600, 348);
  drawEndBody(ctx, w, save, W / 2);
}

function drawEndBody(ctx, w, save, cx) {
  let gridY = 292;
  if (w.state === 'caught') {
    ctx.fillStyle = '#ff7a5e';
    ctx.font = 'bold 44px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('DINNER IS SERVED', cx, 150);
    // the platter
    ctx.fillStyle = '#c8ccd2';
    ellipse(ctx, cx, 238, 108, 20); ctx.fill();
    ctx.fillStyle = '#9aa2ab';
    ellipse(ctx, cx, 233, 108, 19); ctx.fill();
    drawTurkey(ctx, cx - 6, 228, { runPhase: 0, hurt: true, t: w.t });
    // garnish around the platter rim — parsley leaves and orange slices
    for (let i = 0; i < 7; i++) {
      const gx = cx - 84 + i * 28;
      ctx.fillStyle = i % 2 ? '#3fa46a' : '#35794d';
      ellipse(ctx, gx, 246, 8.5, 4.4); ctx.fill();
    }
    for (const s of [-1, 1]) {
      ctx.fillStyle = '#f39c2c';
      ellipse(ctx, cx + s * 96, 240, 8, 6); ctx.fill();
      ctx.fillStyle = '#fbe3b0';
      ellipse(ctx, cx + s * 96, 240, 4.6, 3.4); ctx.fill();
    }
    // steam — off the hot platter rim, clear of the bird, thin and tall
    ctx.strokeStyle = 'rgba(255,255,255,0.42)';
    ctx.lineWidth = 2.4;
    for (const s of [-1, 1]) {
      ctx.beginPath();
      const sx = cx + s * 82;
      ctx.moveTo(sx, 224);
      ctx.quadraticCurveTo(sx + 9, 206, sx, 190 + Math.sin(w.t * 3 + s) * 3);
      ctx.stroke();
    }
    // table dressing: a gravy boat standing by, candles lit, one loose feather
    ctx.fillStyle = '#efe9dc';
    ctx.beginPath();
    ctx.moveTo(cx - 186, 234);
    ctx.quadraticCurveTo(cx - 190, 248, cx - 174, 250);
    ctx.lineTo(cx - 148, 250);
    ctx.quadraticCurveTo(cx - 134, 246, cx - 138, 234);
    ctx.quadraticCurveTo(cx - 160, 226, cx - 186, 234);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#7a4a21';
    ellipse(ctx, cx - 162, 233, 15, 3.6); ctx.fill();
    ctx.strokeStyle = '#efe9dc';
    ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(cx - 137, 238); ctx.quadraticCurveTo(cx - 127, 240, cx - 129, 247); ctx.stroke();
    for (const s of [-1, 1]) {
      ctx.fillStyle = '#efe9dc';
      ctx.fillRect(cx + s * 128 - 3, 216, 6, 22);
      const fy = 208 + Math.sin(w.t * 6 + s) * 1.5;
      ctx.fillStyle = 'rgba(255,150,50,0.35)';
      ellipse(ctx, cx + s * 128, fy, 7.5, 10); ctx.fill();
      ctx.fillStyle = '#ffd23e';
      ellipse(ctx, cx + s * 128, fy, 3.6, 6); ctx.fill();
    }
    ctx.save();
    ctx.translate(cx + 90, 247);
    ctx.rotate(0.7);
    ctx.fillStyle = '#fdf6dd';
    ctx.beginPath();
    ctx.moveTo(0, -9);
    ctx.quadraticCurveTo(6, -3, 4, 7);
    ctx.quadraticCurveTo(1, 10, 0, 10);
    ctx.quadraticCurveTo(-1, 10, -4, 7);
    ctx.quadraticCurveTo(-6, -3, 0, -9);
    ctx.closePath(); ctx.fill();
    ctx.restore();
    ctx.fillStyle = '#fff6e3';
    ctx.font = '15px system-ui, sans-serif';
    ctx.fillText(`Farmer Bram caught Wattle ${Math.floor(w.distance)}m from home.`, cx, 276);
    ctx.fillText('The gravy boat sails on…', cx, 296);
    gridY = 312;
  } else {
    ctx.fillStyle = '#ffd23e';
    ctx.font = 'bold 52px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('PARDONED!', cx, 162);
    ctx.fillStyle = '#fff6e3';
    ctx.font = '15.5px system-ui, sans-serif';
    ctx.fillText('Wattle reached the Pardon Gate — officially NOT dinner.', cx, 198);
    ctx.fillText('Escape bonus +1,000!', cx, 222);
    ctx.fillStyle = '#ffe9a8';
    ctx.font = 'bold 14px system-ui, sans-serif';
    ctx.fillText(`Total escapes so far: ${save.escapes || 0}`, cx, 252);
    gridY = 282;
  }
  statGrid(ctx, w, cx, gridY);
  // restart button
  const grad = ctx.createLinearGradient(0, 386, 0, 428);
  grad.addColorStop(0, '#ffb03a');
  grad.addColorStop(1, '#e07b1e');
  ctx.fillStyle = grad;
  rr(ctx, cx - 118, 388, 236, 42, 11);
  ctx.fill();
  ctx.fillStyle = '#3a1c05';
  ctx.font = 'bold 17px system-ui, sans-serif';
  ctx.fillText('RUN AGAIN  [R]', cx, 415);
  ctx.fillStyle = PAL.cream;
}
