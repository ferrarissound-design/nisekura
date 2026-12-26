'use strict';

function captureControl(element, e) {
  try { element.setPointerCapture(e.pointerId); return true }
  catch (err) { if (err.name === 'NotFoundError') return false; throw err }
}

// Pointer IDs and Touch identifiers are independent. Remember the first touch
// on each owned control, so another finger can stay down when its owner lifts.
function createTouchRecovery() {
  const active = new Map();
  function watch(element, release) {
    element.addEventListener('touchstart', e => {
      const owner = active.get(element);
      if (owner && owner.id === null) owner.id = e.changedTouches[0].identifier;
    }, {passive:true});
    return {
      begin(e) {
        if (e.pointerType === 'touch') active.set(element, {id:null, release});
      },
      replaces(e) {
        return e.pointerType === 'touch' && e.isPrimary && active.has(element);
      },
      end() { active.delete(element) }
    };
  }
  function check(e) {
    for (const [element, owner] of active) {
      let found = false;
      for (const t of e.touches) {
        if (owner.id === null ? t.target === element || element.contains?.(t.target) : owner.id === t.identifier) {
          found = true;
          break;
        }
      }
      if (!found) owner.release();
    }
  }
  return {watch, check, reset: () => active.clear()};
}

// A button belongs to one pointer until release, capture loss or a game-wide reset.
function createHoldControls({enabled, onAction, contacts}) {
  const owners = new Map();
  function bind(button, press, setHeld) {
    const touch = contacts.watch(button, release);
    button.addEventListener('pointerdown', e => {
      e.preventDefault();
      if (!enabled()) return;
      if (touch.replaces(e)) release();
      if (owners.has(button) || !captureControl(button, e)) return;
      owners.set(button, e.pointerId);
      touch.begin(e);
      setHeld(true);
      onAction();
      press();
    });
    function release(e) {
      if (e && owners.get(button) !== e.pointerId) return;
      owners.delete(button);
      touch.end();
      setHeld(false);
    }
    for (const event of ['pointerup', 'pointercancel', 'lostpointercapture'])
      button.addEventListener(event, release);
  }
  return {bind, reset: () => owners.clear()};
}
