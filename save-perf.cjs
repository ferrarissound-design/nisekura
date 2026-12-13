const assert = require('node:assert/strict');
const { boot, run } = require('./tests/harness.cjs');
const b = boot(JSON.stringify({ version: 1, seed: 1, changes: [], inventory: {} }));
run(b, 'for(let i=0;i<50000;i++)changes.set(i,8)');
const samples = [];
for (let i = 0; i < 13; i++) {
  run(b, 'dayTime+=.001');
  const start = performance.now();
  assert(b.api.save());
  if (i >= 2) samples.push(performance.now() - start);
}
console.log('50000 edits median ms', samples.sort((a, b) => a - b)[5], b.storage['nisekura-v1'].length);
// Verify the v1 wire format independently, outside the timed section.
const raw = b.storage['nisekura-v1'];
const { integrity, ...payload } = JSON.parse(raw);
assert.equal(payload.changes.length, 50000);
let hash = 2166136261;
const body = JSON.stringify(payload);
for (let i = 0; i < body.length; i++) hash = Math.imul(hash ^ body.charCodeAt(i), 16777619);
assert.equal(raw, JSON.stringify({ ...payload, integrity: (hash >>> 0).toString(16) }));
