// Gobble Dash — the world: state, spawning, physics and collisions.
//
// The turkey runs in place at TURKEY_X while the farmyard scrolls past.
// Obstacles, knives and corn spawn ahead by distance, so the same seed
// always deals the same farmyard. A hit costs a life and lets the farmer
// close in; reach ESCAPE_DISTANCE_M and the turkey is free.

import {
  VIEW_W, GROUND_Y, TURKEY_X, ESCAPE_DISTANCE_M,
  SPEED_START, SPEED_PER_100M, SPEED_MAX,
  JUMP_VELOCITY, GRAVITY,
  FARMER_GAP_START, FARMER_GAP_MAX, FARMER_GAP_HIT, FARMER_GAP_RECOVER_PER_S,
  LIVES_START, INVINCIBLE_S, PX_PER_M,
  FIRST_OBSTACLE_M, SPAWN_GAP_MIN_M, SPAWN_GAP_MAX_M,
  KNIFE_WARN_S, KNIFE_STICK_S, KNIFE_BLADE_H, CORN_POINTS,
} from './config.js';
import { mulberry32, range, pick } from './random.js';

// How far ahead of the screen new things appear.
const SPAWN_X = VIEW_W + 120;
// The turkey's body box, in pixels, relative to its feet (x, y).
const BODY_W = 74;
const BODY_H = 62;
const DUCK_H = 38;

export function createWorld(seed) {
  const rand = mulberry32(seed);

  const world = {
    state: 'title', // title | playing | paused | caught | escaped
    seed,
    time: 0,
    distanceM: 0,
    score: 0,
    corn: 0,
    lives: LIVES_START,
    farmerGap: FARMER_GAP_START,
    speed: SPEED_START,
    turkeyY: GROUND_Y, // feet
    turkeyVy: 0,
    onGround: true,
    ducking: false,
    invincibleT: 0,
    shakeT: 0,
    nextSpawnM: FIRST_OBSTACLE_M,
    obstacles: [], // {kind: 'oven'|'fence', x, w, h}
    knives: [], // {x, phase: 'warn'|'falling'|'stuck', t, y}
    corns: [], // {x, y, taken}
    clouds: [], // {x, y, s} — decor, scrolls slowly
    muted: false,
    endReason: '',
  };

  for (let i = 0; i < 5; i += 1) {
    world.clouds.push({
      x: rand() * VIEW_W,
      y: 40 + rand() * 130,
      s: 0.6 + rand() * 0.9,
    });
  }

  function speedFor(distanceM) {
    return Math.min(
      SPEED_MAX,
      SPEED_START + Math.floor(distanceM / 100) * SPEED_PER_100M,
    );
  }

  function spawnPattern() {
    const kind = pick(rand, ['oven', 'fence', 'knife', 'corn', 'ovenCorn', 'double']);
    const x = SPAWN_X;
    if (kind === 'oven') {
      world.obstacles.push({ kind: 'oven', x, w: 96, h: 112 });
    } else if (kind === 'fence') {
      world.obstacles.push({ kind: 'fence', x, w: 62, h: 56 });
    } else if (kind === 'knife') {
      world.knives.push({ x: x + 40, phase: 'warn', t: 0, y: 0 });
    } else if (kind === 'corn') {
      arcCorn(x, 0);
    } else if (kind === 'ovenCorn') {
      world.obstacles.push({ kind: 'oven', x, w: 96, h: 112 });
      arcCorn(x + 170, 0);
    } else {
      world.obstacles.push({ kind: 'fence', x, w: 62, h: 56 });
      world.obstacles.push({ kind: 'oven', x: x + 240, w: 96, h: 112 });
    }
    world.nextSpawnM = world.distanceM
      + range(rand, SPAWN_GAP_MIN_M, SPAWN_GAP_MAX_M)
      // A 'double' pattern stretches 240 px past its front, so the next
      // pattern waits until that oven has fully passed the screen's edge.
      + (kind === 'double' ? 24 : 0);
  }

  // A little arc of corn cobs floating at jump height.
  function arcCorn(x, _unused) {
    for (let i = 0; i < 4; i += 1) {
      world.corns.push({
        x: x + i * 46,
        y: GROUND_Y - 150 - Math.sin((i / 3) * Math.PI) * 46,
        taken: false,
      });
    }
  }

  function turkeyBox() {
    const h = world.ducking ? DUCK_H : BODY_H;
    return {
      x: TURKEY_X - BODY_W / 2 + 8,
      y: world.turkeyY - h,
      w: BODY_W - 16,
      h,
    };
  }

  function overlap(a, b) {
    return a.x < b.x + b.w && a.x + a.w > b.x
      && a.y < b.y + b.h && a.y + a.h > b.y;
  }

  function hit() {
    if (world.invincibleT > 0) return;
    world.lives -= 1;
    world.invincibleT = INVINCIBLE_S;
    world.shakeT = 0.35;
    world.farmerGap = Math.max(0, world.farmerGap - FARMER_GAP_HIT);
    if (world.lives <= 0 || world.farmerGap <= 0) {
      world.state = 'caught';
      world.endReason = world.lives <= 0
        ? 'Three strikes — the farmer finally grabs the turkey.'
        : 'The farmer caught up with the turkey.';
    }
  }

  // Rebuild the run's data in place. Only data fields are copied: the
  // methods stay the ones this world was born with, because they close
  // over this very object — copying a fresh world's methods would make
  // update() mutate the fresh copy instead of this world.
  world.reset = function reset(newSeed) {
    const fresh = createWorld(newSeed === undefined ? world.seed : newSeed);
    Object.keys(fresh).forEach((k) => {
      if (typeof fresh[k] !== 'function') world[k] = fresh[k];
    });
    world.state = 'playing';
  };

  world.start = function start() {
    if (world.state === 'title' || world.state === 'caught'
      || world.state === 'escaped') {
      world.reset(world.seed);
    }
  };

  world.jump = function jump() {
    if (world.state !== 'playing' || !world.onGround) return;
    world.turkeyVy = JUMP_VELOCITY;
    world.onGround = false;
    world.ducking = false;
  };

  world.setDuck = function setDuck(duck) {
    if (world.state !== 'playing') return;
    world.ducking = duck && world.onGround;
  };

  world.togglePause = function togglePause() {
    if (world.state === 'playing') world.state = 'paused';
    else if (world.state === 'paused') world.state = 'playing';
  };

  world.update = function update(dt) {
    world.time += dt;
    if (world.invincibleT > 0) world.invincibleT -= dt;
    if (world.shakeT > 0) world.shakeT -= dt;

    // Clouds drift even on the title screen, so it feels alive.
    world.clouds.forEach((c) => {
      c.x -= (world.state === 'playing' ? world.speed * 0.12 : 12) * dt;
      if (c.x < -160) {
        c.x = VIEW_W + 60;
        c.y = 40 + rand() * 130;
      }
    });
    if (world.state !== 'playing') return;

    world.speed = speedFor(world.distanceM);
    const dx = world.speed * dt;
    world.distanceM += dx / PX_PER_M;
    world.score = Math.floor(world.distanceM) + world.corn * CORN_POINTS;

    // A clean run slowly opens the gap to the farmer again.
    if (world.invincibleT <= 0) {
      world.farmerGap = Math.min(
        FARMER_GAP_MAX,
        world.farmerGap + FARMER_GAP_RECOVER_PER_S * dt,
      );
    }

    // Turkey physics: gravity, ground, ducking.
    if (!world.onGround) {
      world.turkeyVy += GRAVITY * dt;
      world.turkeyY += world.turkeyVy * dt;
      if (world.turkeyY >= GROUND_Y) {
        world.turkeyY = GROUND_Y;
        world.turkeyVy = 0;
        world.onGround = true;
      }
    }

    // Spawn the next pattern once the turkey has run far enough.
    if (world.distanceM >= world.nextSpawnM) spawnPattern();

    // Scroll everything left and drop what has passed.
    const scroll = (list) => {
      list.forEach((e) => { e.x -= dx; });
      return list.filter((e) => e.x > -220);
    };
    world.obstacles = scroll(world.obstacles);
    world.corns = scroll(world.corns);
    world.knives = scroll(world.knives).filter((k) => k.phase !== 'done');

    // Knives: warn, then fall fast, then stick in the dirt a moment.
    world.knives.forEach((k) => {
      k.t += dt;
      if (k.phase === 'warn' && k.t >= KNIFE_WARN_S) {
        k.phase = 'falling';
        k.t = 0;
        k.y = -140;
      } else if (k.phase === 'falling') {
        k.y += 1500 * dt;
        if (k.y >= GROUND_Y - KNIFE_BLADE_H) {
          k.y = GROUND_Y - KNIFE_BLADE_H;
          k.phase = 'stuck';
          k.t = 0;
        }
      } else if (k.phase === 'stuck' && k.t >= KNIFE_STICK_S) {
        k.phase = 'done';
      }
    });

    // Collisions, with a forgiving shrink on every box: the oven's box
    // sits a little inside its drawing, so a jump that clears it by a
    // whisker counts as clearing it.
    const tb = turkeyBox();
    world.obstacles.forEach((o) => {
      const box = { x: o.x + 14, y: GROUND_Y - o.h + 14, w: o.w - 28, h: o.h - 14 };
      if (overlap(tb, box)) hit();
    });
    world.knives.forEach((k) => {
      if (k.phase === 'falling' || k.phase === 'stuck') {
        const box = { x: k.x - 8, y: k.y, w: 16, h: KNIFE_BLADE_H };
        if (overlap(tb, box)) hit();
      }
    });
    world.corns.forEach((c) => {
      if (c.taken) return;
      const box = { x: c.x - 16, y: c.y - 16, w: 32, h: 32 };
      if (overlap(tb, box)) {
        c.taken = true;
        world.corn += 1;
      }
    });
    world.corns = world.corns.filter((c) => !c.taken);

    // The win: 1500 metres, the woods, freedom.
    if (world.distanceM >= ESCAPE_DISTANCE_M) {
      world.state = 'escaped';
      world.endReason = 'The turkey reaches the woods — free, and just in '
        + 'time for someone else to be Thanksgiving dinner.';
    }
  };

  world.turkeyBox = turkeyBox;
  world.speedFor = speedFor;
  return world;
}
