// Keyboard and mouse (and touch taps) as game actions: the loop asks what happened since
// the last frame, and the input forgets it once asked, so a press is never read twice.

export const ACTION_CONFIRM = 1;
export const ACTION_UP = 2;
export const ACTION_DOWN = 4;
export const ACTION_JUMP = 8;
export const ACTION_HIDE = 16;
export const ACTION_PAUSE = 32;
export const ACTION_MUTE = 64;

const KEY_ACTIONS = {
  Enter: ACTION_CONFIRM,
  Space: ACTION_CONFIRM | ACTION_JUMP,
  ArrowUp: ACTION_UP,
  KeyW: ACTION_UP,
  ArrowDown: ACTION_DOWN,
  KeyS: ACTION_DOWN,
  ArrowLeft: ACTION_DOWN,
  KeyA: ACTION_DOWN,
  ArrowRight: ACTION_UP,
  KeyD: ACTION_UP,
  KeyH: ACTION_HIDE,
  KeyP: ACTION_PAUSE,
  Escape: ACTION_PAUSE,
  KeyM: ACTION_MUTE,
};

export function createInput(canvas) {
  let pending = 0;

  function press(action) {
    pending |= action;
  }

  function onKeyDown(event) {
    const action = KEY_ACTIONS[event.code];
    if (action === undefined) return;
    event.preventDefault();
    if (event.repeat) return;
    press(action);
  }

  function onPointerDown(event) {
    event.preventDefault();
    // A click or tap is a jump; on the title and end screens it also starts the game.
    press(ACTION_JUMP | ACTION_CONFIRM);
  }

  window.addEventListener('keydown', onKeyDown);
  canvas.addEventListener('pointerdown', onPointerDown);

  return {
    /** The actions pressed since the last call, then cleared. */
    takeActions() {
      const actions = pending;
      pending = 0;
      return actions;
    },
  };
}
