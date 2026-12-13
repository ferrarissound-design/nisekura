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
