// Gobble Dash — the main loop and wiring.
//
// ?seed=N fixes the world. ?shot=title|play|chase|end (with &seed=N)
// stages one still scene for a screenshot instead of playing, and sets
// window.__shotReady once it is drawn. Otherwise the game opens on its
// title screen and runs at the display's refresh rate, with the clock
// clamped so a slow frame never jumps the turkey across the farmyard.

import { VIEW_W, VIEW_H } from './config.js';
import { createWorld } from './world.js';
import { createRenderer } from './render.js';
import { createInput } from './input.js';
import { createAudio } from './audio.js';
import { stageShot } from './shots.js';

const canvas = document.getElementById('game');
canvas.width = VIEW_W;
canvas.height = VIEW_H;

const params = new URLSearchParams(window.location.search);
const seed = Number(params.get('seed') || 7);
const shot = params.get('shot');

const world = createWorld(seed);
const renderer = createRenderer(canvas);
const input = createInput(canvas);
const audio = createAudio();
const status = document.getElementById('status');

function announce() {
  if (!status) return;
  const line = world.state === 'playing'
    ? `Score ${world.score}, ${Math.floor(world.distanceM)} metres, `
      + `${world.lives} lives, farmer ${Math.round(world.farmerGap)} away.`
    : `Gobble Dash: ${world.state}. Score ${world.score}.`;
  if (status.textContent !== line) status.textContent = line;
}

function step(dt) {
  if (input.mutePressed) {
    world.muted = audio.toggleMute();
  }
  if (input.pausePressed && world.state !== 'title') {
    world.togglePause();
    audio.unlock();
  }
  if (world.state === 'title' && (input.jumpPressed || input.anyPressed)) {
    audio.unlock();
    audio.gobble();
    world.start();
  } else if (world.state === 'playing') {
    if (input.jumpPressed) {
      audio.unlock();
      world.jump();
    }
    world.setDuck(input.duckHeld);
  } else if ((world.state === 'caught' || world.state === 'escaped')
    && (input.restartPressed || input.jumpPressed)) {
    audio.unlock();
    audio.gobble();
    world.start();
  }

  const livesBefore = world.lives;
  const cornBefore = world.corn;
  const stateBefore = world.state;
  world.update(dt);
  if (world.corn > cornBefore) audio.pickup();
  if (world.lives < livesBefore) audio.hit();
  if (world.state === 'escaped' && stateBefore !== 'escaped') audio.win();
  if (world.state === 'caught' && stateBefore !== 'caught') audio.hit();

  input.consumeFrame();
  renderer.draw(world);
  announce();
}

if (shot) {
  // A still scene for a screenshot: draw it once and say it is ready.
  stageShot(world, shot);
  renderer.draw(world);
  announce();
  window.__shotReady = true;
} else {
  let last = performance.now();
  function frame(now) {
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    step(dt);
    requestAnimationFrame(frame);
  }
  renderer.draw(world);
  requestAnimationFrame(frame);
}
