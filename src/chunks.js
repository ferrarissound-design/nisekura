'use strict';

// Complete Chebyshev rings only. A missing in-world cell leaves that ring to LOD.
function createChunkGrid(size) {
  const inside = (x, z) => x >= 0 && z >= 0 && x < size && z < size;
  function readyRadius(chunks, cx, cz, limit) {
    const loaded = (x, z) => !inside(x, z) || chunks.has(x + ',' + z);
    if (!loaded(cx, cz)) return -1;
    for (let r = 1; r <= limit; r++) {
      for (let i = -r; i <= r; i++) {
        if (!loaded(cx + i, cz - r) || !loaded(cx + i, cz + r)) return r - 1;
        if (Math.abs(i) < r && (!loaded(cx - r, cz + i) || !loaded(cx + r, cz + i))) return r - 1;
      }
    }
    return limit;
  }
  function missing(chunks, cx, cz, radius) {
    const queue = [];
    for (let x = cx - radius; x <= cx + radius; x++)
      for (let z = cz - radius; z <= cz + radius; z++)
        if (inside(x, z) && !chunks.has(x + ',' + z)) queue.push([x, z]);
    const ring = ([x, z]) => Math.max(Math.abs(x - cx), Math.abs(z - cz));
    const distance = ([x, z]) => (x - cx) ** 2 + (z - cz) ** 2;
    return queue.sort((a, b) => ring(a) - ring(b) || distance(a) - distance(b));
  }
  return { missing, readyRadius };
}
