// Gobble Dash — everything the player sees, drawn on one canvas.
//
// Flat colours and simple shapes: a farmyard under a wide sky, the
// turkey mid-stride, the farmer closing in behind, ovens and fences to
// jump, knives that drop from the sky, corn to grab, and a HUD that
// always says how far the turkey has run and how close the farmer is.
// Title, pause and ending screens are panels over the same scene.

import {
  VIEW_W, VIEW_H, GROUND_Y, TURKEY_X, ESCAPE_DISTANCE_M,
  FARMER_GAP_MAX, COLORS,
} from './config.js';

function heart(ctx, x, y, s, fill) {
  ctx.fillStyle = fill;
  ctx.beginPath();
  ctx.moveTo(x, y + s * 0.9);
  ctx.bezierCurveTo(x - s * 1.2, y, x - s * 0.6, y - s, x, y - s * 0.35);
  ctx.bezierCurveTo(x + s * 0.6, y - s, x + s * 1.2, y, x, y + s * 0.9);
  ctx.fill();
}

function ellipse(ctx, x, y, rx, ry) {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  ctx.fill();
}

export function createRenderer(canvas) {
  const ctx = canvas.getContext('2d');

  function sky() {
    const g = ctx.createLinearGradient(0, 0, 0, VIEW_H);
    g.addColorStop(0, COLORS.skyTop);
    g.addColorStop(0.62, COLORS.skyBottom);
    g.addColorStop(0.621, COLORS.hillFar);
    g.addColorStop(1, COLORS.hillNear);
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, VIEW_W, VIEW_H);
    // Sun.
    ctx.fillStyle = COLORS.sun;
    ellipse(ctx, 1120, 96, 46, 46);
    ctx.fillStyle = 'rgba(255, 217, 77, 0.35)';
    ellipse(ctx, 1120, 96, 62, 62);
  }

  function clouds(world) {
    ctx.fillStyle = COLORS.cloud;
    world.clouds.forEach((c) => {
      ellipse(ctx, c.x, c.y, 52 * c.s, 20 * c.s);
      ellipse(ctx, c.x + 34 * c.s, c.y + 8 * c.s, 40 * c.s, 16 * c.s);
      ellipse(ctx, c.x - 36 * c.s, c.y + 10 * c.s, 36 * c.s, 14 * c.s);
    });
  }

  function farmyard(world) {
    // Distant barn, scrolling slowly.
    const barnX = 900 - ((world.distanceM * 8 * 0.25) % 1600);
    ctx.fillStyle = COLORS.barn;
    ctx.fillRect(barnX, 420, 190, 130);
    ctx.fillStyle = COLORS.barnRoof;
    ctx.beginPath();
    ctx.moveTo(barnX - 14, 424);
    ctx.lineTo(barnX + 95, 356);
    ctx.lineTo(barnX + 204, 424);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#f7f2e7';
    ctx.fillRect(barnX + 74, 480, 44, 70);
    ctx.strokeStyle = COLORS.barnRoof;
    ctx.lineWidth = 4;
    ctx.strokeRect(barnX + 74, 480, 44, 70);

    // Fence posts scrolling with the world.
    ctx.fillStyle = COLORS.fence;
    const off = (world.distanceM * 8) % 130;
    for (let x = -off; x < VIEW_W + 40; x += 130) {
      ctx.fillRect(x, 512, 10, 62);
      ctx.fillRect(x + 58, 512, 10, 62);
      ctx.fillRect(x, 528, 118, 8);
      ctx.fillRect(x, 552, 118, 8);
    }

    // Grass band and dirt path.
    ctx.fillStyle = COLORS.grass;
    ctx.fillRect(0, 560, VIEW_W, 40);
    ctx.fillStyle = COLORS.path;
    ctx.fillRect(0, GROUND_Y, VIEW_W, VIEW_H - GROUND_Y);
    ctx.fillStyle = COLORS.pathEdge;
    ctx.fillRect(0, GROUND_Y, VIEW_W, 6);
    // Pebbles on the path, placed by distance so they scroll steadily.
    ctx.fillStyle = 'rgba(120, 84, 40, 0.5)';
    for (let i = 0; i < 14; i += 1) {
      const px = ((i * 173 + world.distanceM * 8) % 1400) - 60;
      ellipse(ctx, px, GROUND_Y + 34 + (i % 4) * 20, 7, 4);
    }
  }

  function turkey(world, x, feetY, opts) {
    const o = opts || {};
    const run = world.state === 'playing' && world.onGround;
    const legSwing = run ? Math.sin(world.time * 16) * 14 : 0;
    const blink = world.invincibleT > 0 && Math.floor(world.time * 12) % 2 === 0;
    ctx.save();
    if (blink) ctx.globalAlpha = 0.35;
    if (o.ghost) ctx.globalAlpha = 0.85;
    const duck = world.ducking && !o.ignoreDuck;
    const bodyY = feetY - (duck ? 26 : 40);
    const bodyRx = duck ? 46 : 40;
    const bodyRy = duck ? 20 : 28;

    // Tail fan.
    ctx.fillStyle = COLORS.turkeyTail;
    for (let i = -2; i <= 2; i += 1) {
      ctx.save();
      ctx.translate(x - 30, bodyY - 6);
      ctx.rotate(i * 0.42 - 0.5);
      ellipse(ctx, 0, -26, 9, 26);
      ctx.restore();
    }
    // Legs.
    ctx.strokeStyle = COLORS.turkeyBeak;
    ctx.lineWidth = 5;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(x - 8, feetY - 16);
    ctx.lineTo(x - 8 + legSwing, feetY);
    ctx.moveTo(x + 10, feetY - 16);
    ctx.lineTo(x + 10 - legSwing, feetY);
    ctx.stroke();
    // Body and wing.
    ctx.fillStyle = COLORS.turkeyBody;
    ellipse(ctx, x, bodyY, bodyRx, bodyRy);
    ctx.fillStyle = COLORS.turkeyDark;
    ellipse(ctx, x - 4, bodyY + 2, 24, 16);
    // Head, beak, wattle, eye.
    const hx = x + (duck ? 40 : 34);
    const hy = bodyY - (duck ? 6 : 26);
    ctx.fillStyle = COLORS.turkeyHead;
    ellipse(ctx, hx, hy, 15, 14);
    ctx.fillStyle = COLORS.turkeyBeak;
    ctx.beginPath();
    ctx.moveTo(hx + 10, hy - 2);
    ctx.lineTo(hx + 28, hy + 3);
    ctx.lineTo(hx + 10, hy + 8);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = COLORS.turkeyWattle;
    ellipse(ctx, hx + 12, hy + 12, 4, 8);
    ctx.fillStyle = '#1d1d1d';
    ellipse(ctx, hx + 5, hy - 4, 3, 3);
    ctx.restore();
  }

  function farmer(world) {
    const gap = world.farmerGap;
    const x = TURKEY_X - gap - 74;
    if (x < -120) return;
    const feetY = GROUND_Y;
    const swing = Math.sin(world.time * 14) * 12;
    // Pitchfork first (behind the body).
    ctx.strokeStyle = '#6b4a2a';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(x + 34, feetY - 96);
    ctx.lineTo(x + 52, feetY - 8);
    ctx.stroke();
    ctx.strokeStyle = '#c9ced6';
    ctx.lineWidth = 4;
    for (let i = -1; i <= 1; i += 1) {
      ctx.beginPath();
      ctx.moveTo(x + 34 + i * 8, feetY - 96);
      ctx.lineTo(x + 34 + i * 8, feetY - 116);
      ctx.stroke();
    }
    // Legs, body, arms, head, hat.
    ctx.strokeStyle = '#3d3d3d';
    ctx.lineWidth = 8;
    ctx.beginPath();
    ctx.moveTo(x - 6, feetY - 52);
    ctx.lineTo(x - 6 + swing, feetY);
    ctx.moveTo(x + 10, feetY - 52);
    ctx.lineTo(x + 10 - swing, feetY);
    ctx.stroke();
    ctx.fillStyle = COLORS.farmerShirt;
    ctx.fillRect(x - 22, feetY - 108, 48, 58);
    ctx.fillStyle = COLORS.farmerSkin;
    ellipse(ctx, x + 4, feetY - 122, 15, 15);
    ctx.fillStyle = COLORS.farmerHat;
    ctx.fillRect(x - 14, feetY - 140, 38, 10);
    ctx.fillRect(x - 8, feetY - 156, 26, 18);
    ctx.fillStyle = '#1d1d1d';
    ellipse(ctx, x + 10, feetY - 124, 2.5, 2.5);
  }

  function oven(o) {
    const y = GROUND_Y - o.h;
    ctx.fillStyle = COLORS.oven;
    ctx.fillRect(o.x, y, o.w, o.h);
    ctx.fillStyle = COLORS.ovenDark;
    ctx.fillRect(o.x, y, o.w, 10);
    ctx.fillRect(o.x, y + o.h - 12, o.w, 12);
    // Door with a fire window.
    ctx.fillStyle = '#2c3e50';
    ctx.fillRect(o.x + 14, y + 34, o.w - 28, 52);
    ctx.fillStyle = COLORS.ovenFire;
    ctx.fillRect(o.x + 24, y + 44, o.w - 48, 32);
    ctx.fillStyle = '#ffd94d';
    ctx.fillRect(o.x + 30, y + 50, o.w - 60, 10);
    // Dials on top.
    ctx.fillStyle = '#ecf0f1';
    ellipse(ctx, o.x + 24, y + 20, 7, 7);
    ellipse(ctx, o.x + 48, y + 20, 7, 7);
    ctx.fillStyle = '#c0392b';
    ellipse(ctx, o.x + 72, y + 20, 7, 7);
  }

  function fence(o) {
    const y = GROUND_Y - o.h;
    ctx.fillStyle = COLORS.fence;
    ctx.fillRect(o.x, y, 10, o.h);
    ctx.fillRect(o.x + o.w - 10, y, 10, o.h);
    ctx.fillRect(o.x, y + 10, o.w, 9);
    ctx.fillRect(o.x, y + 32, o.w, 9);
  }

  function knife(k) {
    if (k.phase === 'warn') {
      const pulse = 0.5 + 0.5 * Math.sin(k.t * 14);
      ctx.strokeStyle = `rgba(192, 57, 43, ${0.5 + pulse * 0.5})`;
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.ellipse(k.x, GROUND_Y + 8, 34, 10, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.fillStyle = '#c0392b';
      ctx.font = 'bold 34px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('!', k.x, GROUND_Y - 26);
      ctx.textAlign = 'left';
      return;
    }
    if (k.phase === 'falling' || k.phase === 'stuck') {
      // Blade and handle, point down.
      ctx.fillStyle = COLORS.knifeBlade;
      ctx.beginPath();
      ctx.moveTo(k.x - 11, k.y);
      ctx.lineTo(k.x + 11, k.y);
      ctx.lineTo(k.x, k.y + 96);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(k.x - 4, k.y + 8);
      ctx.lineTo(k.x - 1, k.y + 70);
      ctx.stroke();
      ctx.fillStyle = COLORS.knifeHandle;
      ctx.fillRect(k.x - 13, k.y - 22, 26, 24);
    }
  }

  function corn(c) {
    ctx.fillStyle = COLORS.cornHusk;
    ctx.beginPath();
    ctx.moveTo(c.x - 16, c.y + 12);
    ctx.lineTo(c.x - 26, c.y - 18);
    ctx.lineTo(c.x - 8, c.y - 6);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = COLORS.corn;
    ellipse(ctx, c.x, c.y, 15, 19);
    ctx.fillStyle = '#d4a017';
    for (let r = -1; r <= 1; r += 1) {
      for (let q = -1; q <= 1; q += 1) {
        ellipse(ctx, c.x + q * 7, c.y + r * 10, 2.4, 2.4);
      }
    }
  }

  function hud(world) {
    ctx.fillStyle = COLORS.hudBg;
    ctx.fillRect(0, 0, VIEW_W, 64);
    ctx.fillStyle = COLORS.hudText;
    ctx.font = 'bold 26px sans-serif';
    ctx.fillText(`SCORE ${world.score}`, 24, 42);
    // Distance progress: a bar to the woods.
    const frac = Math.min(1, world.distanceM / ESCAPE_DISTANCE_M);
    ctx.font = 'bold 20px sans-serif';
    ctx.fillText('TO THE WOODS', 300, 28);
    ctx.fillStyle = 'rgba(255, 255, 255, 0.25)';
    ctx.fillRect(300, 36, 320, 12);
    ctx.fillStyle = COLORS.hudGold;
    ctx.fillRect(300, 36, 320 * frac, 12);
    ctx.fillStyle = COLORS.hudText;
    ctx.fillText(`${Math.floor(world.distanceM)}m / ${ESCAPE_DISTANCE_M}m`,
      640, 48);
    // Lives as hearts.
    for (let i = 0; i < 3; i += 1) {
      heart(ctx, 1080 + i * 34, 22, 11,
        i < world.lives ? '#ff5b5b' : 'rgba(255,255,255,0.25)');
    }
    // Farmer gap meter.
    ctx.font = 'bold 20px sans-serif';
    ctx.fillStyle = COLORS.hudText;
    ctx.fillText('FARMER', 880, 28);
    ctx.fillStyle = 'rgba(255, 255, 255, 0.25)';
    ctx.fillRect(880, 36, 150, 12);
    const gapFrac = world.farmerGap / FARMER_GAP_MAX;
    ctx.fillStyle = gapFrac > 0.45 ? '#7ed957' : gapFrac > 0.2 ? '#ffb02e' : '#ff5b5b';
    ctx.fillRect(880, 36, 150 * gapFrac, 12);
  }

  function panel(title, lines, accent) {
    ctx.fillStyle = 'rgba(10, 18, 32, 0.55)';
    ctx.fillRect(0, 0, VIEW_W, VIEW_H);
    const pw = 780;
    const ph = 150 + lines.length * 44;
    const px = (VIEW_W - pw) / 2;
    const py = (VIEW_H - ph) / 2;
    ctx.fillStyle = '#f7f2e7';
    ctx.fillRect(px, py, pw, ph);
    ctx.fillStyle = accent;
    ctx.fillRect(px, py, pw, 10);
    ctx.fillStyle = INK_TEXT;
    ctx.font = 'bold 58px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText(title, VIEW_W / 2, py + 84);
    ctx.font = '26px Georgia, serif';
    lines.forEach((line, i) => {
      ctx.fillText(line, VIEW_W / 2, py + 140 + i * 44);
    });
    ctx.textAlign = 'left';
  }
  const INK_TEXT = '#181c26';

  function draw(world) {
    ctx.save();
    if (world.shakeT > 0) {
      const s = world.shakeT * 22;
      ctx.translate((Math.random() - 0.5) * s, (Math.random() - 0.5) * s);
    }
    sky();
    clouds(world);
    farmyard(world);
    world.obstacles.forEach((o) => (o.kind === 'oven' ? oven(o) : fence(o)));
    world.knives.forEach((k) => knife(k));
    world.corns.forEach((c) => corn(c));
    farmer(world);
    turkey(world, TURKEY_X, world.turkeyY);
    hud(world);

    if (world.state === 'title') {
      panel('GOBBLE DASH', [
        'A turkey\'s great Thanksgiving escape.',
        'SPACE or CLICK to jump  •  DOWN to duck  •  P to pause',
        'Dodge the oven, mind the falling knives, grab the corn —',
        'and don\'t let the farmer catch you before the woods.',
      ], '#b03a2e');
      ctx.fillStyle = INK_TEXT;
      ctx.font = 'bold 28px sans-serif';
      ctx.textAlign = 'center';
      const blink = Math.floor(world.time * 2) % 2 === 0;
      if (blink) ctx.fillText('PRESS SPACE TO START', VIEW_W / 2, 640);
      ctx.textAlign = 'left';
    } else if (world.state === 'paused') {
      panel('PAUSED', ['Take a breath. The farmer waits for no turkey.',
        'Press P to keep running.'], '#5b7fa6');
    } else if (world.state === 'caught') {
      panel('CAUGHT!', [
        world.endReason,
        `Score ${world.score}  •  ${Math.floor(world.distanceM)}m run  •  `
        + `${world.corn} corn`,
        'Press R to run again.',
      ], '#c0392b');
    } else if (world.state === 'escaped') {
      panel('ESCAPED!', [
        world.endReason,
        `Score ${world.score}  •  ${Math.floor(world.distanceM)}m run  •  `
        + `${world.corn} corn`,
        'Press R to run again.',
      ], '#4e9b47');
    }
    ctx.restore();
  }

  return { draw, turkey };
}
