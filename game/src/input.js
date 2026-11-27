// Gobble Dash — keyboard, mouse and touch input.
//
// One small object owns every control: Space / ArrowUp / click / tap to
// jump, ArrowDown / S to duck under a swinging knife, P to pause, M to
// mute, R to restart after an ending. Keys are edge-triggered: holding
// Space does not keep jumping. The game reads the flags; this file only
// collects them.

export function createInput(canvas) {
  const input = {
    jumpPressed: false, // set on keydown/click, cleared by the game loop
    duckHeld: false,
    pausePressed: false,
    mutePressed: false,
    restartPressed: false,
    anyPressed: false, // any key or click: used to leave the title screen
  };

  function pressJump() {
    input.jumpPressed = true;
    input.anyPressed = true;
  }

  function onKeyDown(event) {
    if (event.repeat) return;
    switch (event.code) {
      case 'Space':
      case 'ArrowUp':
      case 'KeyW':
        event.preventDefault();
        pressJump();
        break;
      case 'ArrowDown':
      case 'KeyS':
        event.preventDefault();
        input.duckHeld = true;
        input.anyPressed = true;
        break;
      case 'KeyP':
        input.pausePressed = true;
        input.anyPressed = true;
        break;
      case 'KeyM':
        input.mutePressed = true;
        break;
      case 'KeyR':
      case 'Enter':
        input.restartPressed = true;
        input.anyPressed = true;
        break;
      default:
        break;
    }
  }

  function onKeyUp(event) {
    if (event.code === 'ArrowDown' || event.code === 'KeyS') {
      input.duckHeld = false;
    }
  }

  function onPointerDown(event) {
    event.preventDefault();
    pressJump();
  }

  window.addEventListener('keydown', onKeyDown);
  window.addEventListener('keyup', onKeyUp);
  canvas.addEventListener('pointerdown', onPointerDown);

  // The game loop clears the edge-triggered flags once a frame.
  input.consumeFrame = function consumeFrame() {
    input.jumpPressed = false;
    input.pausePressed = false;
    input.mutePressed = false;
    input.restartPressed = false;
    input.anyPressed = false;
  };

  return input;
}
