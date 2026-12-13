const fs = require('node:fs'),
  assert = require('node:assert/strict');
const { boot, run } = require('./tests/harness.cjs');
const key = 'nisekura-v1',
  backup = key + '-backup';
const raw = fs.readFileSync(__dirname + '/tests/fixtures/a099ab1.json', 'utf8').trimEnd();
const legacy = JSON.parse(raw);
const old = boot(raw);
assert.equal(old.storage[key], raw);
assert(old.api.save());
assert.equal(old.storage[backup], raw);
const reload = boot(old.storage[key]);
assert.equal(reload.api.get(9, 22, 17), 8);
assert.equal(reload.api.inventory[1], 23);
assert.equal(run(reload, 'seed'), legacy.seed);
assert.equal(run(reload, 'terrainVersion'), 1);
assert.deepEqual({ ...reload.api.player }, legacy.player);
const future = boot(JSON.stringify({ ...legacy, items: { futureGem: 13, apple: 2 } }));
run(future, 'items.apple++');
assert(future.api.save());
const data = JSON.parse(future.storage[key]);
assert.equal(data.items.futureGem, 13);
assert.equal(data.items.apple, 3);
assert.equal(run(future, 'items.futureGem'), undefined);
for (const patch of [
  { signalDoors: 'bad' },
  { signalDoors: [-1] },
  { restSpot: [0, 0, 999999] },
  {
    changes: [
      [1, 1],
      [1, 2],
    ],
  },
  { version: 2 },
  { integrity: 'bad' },
]) {
  const invalid = JSON.stringify({ ...legacy, ...patch });
  const b = boot(invalid, {}, { [backup]: raw });
  assert(run(b, 'storageBlocked'), JSON.stringify(patch));
  assert(!b.api.save());
  b.events.visibilitychange();
  b.windowEvents.pagehide();
  b.c.onblur();
  b.nodes.reset.onclick();
  assert.equal(b.storage[key], invalid);
  assert.equal(b.storage[backup], raw);
  assert(run(b, 'recoverWorld()'));
  assert.equal(b.storage[key], raw);
  assert.equal(b.storage[key + '-protected'], invalid);
}
console.log(
  'PASS: a099ab1 real save, stride conversion, unknown items, corrupt data lock and explicit recovery',
);

// Created with the unmodified 1a882e2 game in the Node harness.
const previous = fs.readFileSync(__dirname + '/tests/fixtures/1a882e2.json', 'utf8').trimEnd();
const world = boot(previous);
assert.equal(world.storage[key], previous);
assert(run(world, 'residents.size===1 && buddies.length===1 && plots.size===1 && changes.size===119'));
assert(world.api.save());
assert.equal(world.storage[backup], previous);
const before = JSON.parse(previous),
  after = JSON.parse(world.storage[key]);
assert(Math.abs(before.dayTime - after.dayTime) < 1e-12);
for (const d of [before, after]) {
  delete d.integrity;
  delete d.dayTime;
}
assert.deepEqual(after, before);
console.log('PASS: 1a882e2 combined cabin, crops, pet, villager, diner, coins, settings and terrain');
