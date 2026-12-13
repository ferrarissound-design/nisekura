'use strict';

function createCollision({ W, H, get, PART, isRail, partBoxes }) {
  function collides(p) {
    if (p.x < 0.3 || p.z < 0.3 || p.x > W - 0.3 || p.z > W - 0.3 || p.y < 1 || p.y + 1.8 >= H)
      return true;
    for (let x = Math.floor(p.x - 0.29); x <= Math.floor(p.x + 0.29); x++)
      for (let y = Math.floor(p.y + 0.001); y <= Math.floor(p.y + 1.79); y++)
        for (let z = Math.floor(p.z - 0.29); z <= Math.floor(p.z + 0.29); z++) {
          const t = get(x, y, z);
          if (t && t !== 10 && (!PART[t] || (PART[t] !== 5 && !isRail(t) && partHit(t, x, y, z, p))))
            return true;
        }
    return false;
  }
  // v19: stairs, doors and windows collide with their real boxes (the player is 0.58 wide and 1.8 tall).
  function partHit(t, x, y, z, p) {
    for (const b of partBoxes(t, x, y, z))
      if (
        x + b[0] < p.x + 0.29 &&
        x + b[3] > p.x - 0.29 &&
        y + b[1] < p.y + 1.79 &&
        y + b[4] > p.y + 0.001 &&
        z + b[2] < p.z + 0.29 &&
        z + b[5] > p.z - 0.29
      )
        return true;
    return false;
  }
  // A ray only picks a part where it meets one of the boxes, so the floor beyond an open door or above a stair step stays reachable.
  function rayPartHit(t, c, o, d) {
    let best = null;
    for (const b of partBoxes(t, c[0], c[1], c[2])) {
      let t0 = 0,
        t1 = 1e9,
        axis = -1;
      for (let i = 0; i < 3 && t0 <= t1; i++) {
        const lo = c[i] + b[i],
          hi = c[i] + b[i + 3];
        if (Math.abs(d[i]) < 1e-9) {
          if (o[i] < lo || o[i] > hi) t0 = 2e9;
        } else {
          let a = (lo - o[i]) / d[i],
            e = (hi - o[i]) / d[i];
          if (a > e) {
            const s = a;
            a = e;
            e = s;
          }
          if (a > t0) {
            t0 = a;
            axis = i;
          }
          if (e < t1) t1 = e;
        }
      }
      if (t0 <= t1 && (!best || t0 < best.dist)) {
        const normal = [0, 0, 0];
        if (axis >= 0) normal[axis] = d[axis] > 0 ? -1 : 1;
        best = { dist: t0, normal, point: o.map((v, i) => v + d[i] * t0) };
      }
    }
    return best;
  }
  return { collides, partHit, rayPartHit };
}
