// Gobble Dash — the staged scenes behind ?shot=title|play|chase|end.
//
// Screenshots must show the real game, not a mock-up, so each scene is
// the world itself with its state set to a chosen moment: the title
// screen, a mid-run jump over an oven, the farmer breathing down the
// turkey's neck, and the caught ending. Every scene runs on the same
// fixed seed, so the pictures are the same on every run.

import { GROUND_Y, TURKEY_X, KNIFE_BLADE_H } from './config.js';

// Put a fixed, readable set of things in front of the turkey.
function setPiece(world, spec) {
  world.obstacles = [];
  world.knives = [];
  world.corns = [];
  (spec.ovens || []).forEach((x) => {
    world.obstacles.push({ kind: 'oven', x, w: 96, h: 112 });
  });
  (spec.fences || []).forEach((x) => {
    world.obstacles.push({ kind: 'fence', x, w: 62, h: 56 });
  });
  (spec.knives || []).forEach((x) => {
    world.knives.push({ x, phase: 'stuck', t: 0, y: GROUND_Y - KNIFE_BLADE_H });
  });
  (spec.warnKnives || []).forEach((x) => {
    world.knives.push({ x, phase: 'warn', t: 0.2, y: 0 });
  });
  (spec.corn || []).forEach(([x, y]) => {
    world.corns.push({ x, y, taken: false });
  });
}

export function stageShot(world, shot) {
  if (shot === 'title') {
    world.state = 'title';
    world.distanceM = 0;
    world.score = 0;
    world.corn = 0;
    world.lives = 3;
    world.farmerGap = 300;
    setPiece(world, {
      ovens: [760],
      fences: [1020],
      corn: [[560, GROUND_Y - 150], [606, GROUND_Y - 172], [652, GROUND_Y - 150]],
    });
    return;
  }
  if (shot === 'play') {
    world.state = 'playing';
    world.distanceM = 612;
    world.score = 742;
    world.corn = 13;
    world.lives = 3;
    world.farmerGap = 300;
    // High over the oven, corn arc overhead, knife warning ahead.
    world.turkeyY = GROUND_Y - 150;
    world.turkeyVy = -300;
    world.onGround = false;
    setPiece(world, {
      ovens: [TURKEY_X + 130],
      warnKnives: [980],
      corn: [[430, GROUND_Y - 190], [476, GROUND_Y - 212], [522, GROUND_Y - 190]],
    });
    return;
  }
  if (shot === 'chase') {
    world.state = 'playing';
    world.distanceM = 1180;
    world.score = 1290;
    world.corn = 11;
    world.lives = 1;
    world.farmerGap = 42;
    world.turkeyY = GROUND_Y;
    world.onGround = true;
    setPiece(world, {
      fences: [620],
      ovens: [900],
      knives: [1140],
      corn: [[760, GROUND_Y - 150]],
    });
    return;
  }
  if (shot === 'end') {
    world.state = 'caught';
    world.distanceM = 874;
    world.score = 964;
    world.corn = 9;
    world.lives = 0;
    world.farmerGap = 0;
    world.endReason = 'Three strikes — the farmer finally grabs the turkey.';
    world.turkeyY = GROUND_Y;
    world.onGround = true;
    setPiece(world, { ovens: [820] });
  }
}
