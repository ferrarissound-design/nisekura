'use strict';

// A button belongs to one pointer until release, capture loss or a game-wide reset.
function createHoldControls({enabled, onAction}) {
  const owners = new Map();
  function bind(button, press, setHeld) {
    button.addEventListener('pointerdown', e => {
      e.preventDefault();
      if (!enabled() || owners.has(button)) return;
      button.setPointerCapture(e.pointerId);
      owners.set(button, e.pointerId);
      setHeld(true);
      onAction();
      press();
    });
    function release(e) {
      if (e && owners.get(button) !== e.pointerId) return;
      owners.delete(button);
      setHeld(false);
    }
    for (const event of ['pointerup', 'pointercancel', 'lostpointercapture'])
      button.addEventListener(event, release);
  }
  return {bind, reset: () => owners.clear()};
}
