const fs = require('node:fs'),
  vm = require('node:vm'),
  assert = require('node:assert/strict');
const grid = vm.runInNewContext(
  fs.readFileSync(__dirname + '/src/chunks.js', 'utf8') + ';createChunkGrid(12)',
);
for (const [x, z] of [
  [0, 0],
  [6, 6],
  [11, 4],
  [4, 11],
  [11, 11],
]) {
  const loaded = new Set();
  const queue = grid.missing(loaded, x, z, 4);
  const expected = [];
  for (let a = 0; a < 12; a++)
    for (let b = 0; b < 12; b++) {
      const ring = Math.max(Math.abs(a - x), Math.abs(b - z));
      if (ring <= 4) expected.push({ key: a + ',' + b, ring, dist: (a - x) ** 2 + (b - z) ** 2 });
    }
  expected.sort((a, b) => a.ring - b.ring || a.dist - b.dist);
  assert.deepEqual(
    Array.from(queue, String),
    expected.map((t) => t.key),
  );
  for (const t of expected) {
    assert.equal(grid.readyRadius(loaded, x, z, 4), t.ring - 1);
    loaded.add(t.key);
  }
  let reads = 0;
  assert.equal(
    grid.readyRadius(
      {
        has(k) {
          reads++;
          return loaded.has(k);
        },
      },
      x,
      z,
      4,
    ),
    4,
  );
  assert.equal(reads, expected.length, 'each in-world chunk checked once');
  for (const t of expected) {
    loaded.delete(t.key);
    assert.equal(grid.readyRadius(loaded, x, z, 4), t.ring - 1);
    loaded.add(t.key);
  }
}
console.log('PASS: stable streaming order and complete rings at corners, edges and interior');
