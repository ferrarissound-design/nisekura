const assert = require('node:assert/strict');
const { boot, run } = require('./tests/harness.cjs');
const b = boot(JSON.stringify(require('./tests/fixtures/a099ab1.json')));
const finger = (pointerId) => ({ pointerId, clientX: 90, clientY: 56, preventDefault() {} });
const send = (id, event, n) => b.nodes[id].listeners[event].forEach((fn) => fn(finger(n)));
run(b, 'paused=false');
b.nodes.stick.onpointerdown(finger(1));
b.nodes.world.onpointerdown(finger(2));
send('down', 'pointerdown', 3);
b.nodes.stick.onpointerdown(finger(4));
b.nodes.world.onpointerdown(finger(4));
for (const id of ['world', 'stick', 'down']) send(id, 'pointercancel', 4);
assert(run(b, 'stickId===1&&joy.x>0&&lookId===2&&tapId===2&&descendHeld'));
for (const [id, n] of [
  ['stick', 1],
  ['world', 2],
  ['down', 3],
])
  send(id, 'lostpointercapture', n);
assert(run(b, 'stickId===null&&!joy.x&&lookId===null&&tapId===null&&!descendHeld'));
b.nodes.world.onpointerdown(finger(5));
send('down', 'pointerdown', 6);
b.c.onblur();
assert(run(b, 'tapId===null&&lookId===null&&!descendHeld'));
send('down', 'pointerdown', 7);
send('down', 'pointerup', 6);
assert(run(b, 'descendHeld'));
console.log('PASS: pointer ownership, lost capture and blur');

// The owner can lift outside the pad even if pointer capture was interrupted.
const beginStick = n => b.nodes.stick.onpointerdown({ ...finger(n), pointerType: 'touch' });
const endOutside = (type, n) => b.windowEvents[type]?.(finger(n));
const neutral = () => run(b, 'stickId===null&&!joy.x&&!joy.y&&!$("knob").style.transform');
beginStick(8);
endOutside('pointerup', 99);
assert(run(b, 'stickId===8&&joy.x>0'));
endOutside('pointerup', 8);
assert(neutral(), 'release outside the stick must stop movement');
assert(run(b, 'descendHeld'));
beginStick(9);
endOutside('pointercancel', 9);
assert(neutral());

// Touch identifiers are independent of pointer IDs. Lifting a second finger
// must not stop the first one, even if both touched the pad.
function startContact(identifier) {
  const e = { changedTouches: [{ identifier, target: b.nodes.stick }] };
  for (const handler of b.nodes.stick.listeners.touchstart || []) handler(e);
}
function liftContact(identifier, remaining) {
  b.windowEvents.touchend({
    target: b.nodes.stick,
    changedTouches: [{ identifier, target: b.nodes.stick }],
    touches: remaining.map(id => ({ identifier: id, target: b.nodes.stick })),
  });
}
beginStick(10);
startContact(0);
beginStick(11);
startContact(1);
liftContact(1, [0]);
assert(run(b, 'stickId===10&&joy.x>0'));
startContact(2);
liftContact(0, [2]);
assert(neutral());
beginStick(12);
startContact(3);
liftContact(2, [3]);
assert(run(b, 'stickId===12&&joy.x>0'));
b.c.onblur();
assert(neutral());
console.log('PASS: outside release and independent simultaneous touches');

// If a release is lost entirely, the next contact list must clear the stale owner.
beginStick(13);
startContact(4);
b.windowEvents.touchmove?.({ touches: [{ identifier: 9, target: b.nodes.world }] });
assert(neutral(), 'only the look finger is still down');
beginStick(14);
startContact(5);
b.nodes.stick.onpointerdown({ ...finger(15), pointerType: 'touch', isPrimary: true });
assert(run(b, 'stickId===15'));
endOutside('pointerup', 14);
assert(run(b, 'stickId===15'));
endOutside('pointerup', 15);
assert(neutral());
b.nodes.stick.setPointerCapture = () => { throw Object.assign(Error(), { name: 'NotFoundError' }) };
beginStick(16);
assert(neutral());
console.log('PASS: stale touch recovery and capture failure');
