'use strict';

function createTerrainNoise({ seed }) {
  function rand(x, z) {
    let n = Math.imul(x + seed, 374761393) ^ Math.imul(z, 668265263);
    n = Math.imul(n ^ (n >>> 13), 1274126177);
    return ((n ^ (n >>> 16)) >>> 0) / 4294967295;
  }
  function noise(x, z, s) {
    const a = Math.floor(x / s),
      b = Math.floor(z / s);
    let u = x / s - a,
      v = z / s - b;
    u = u * u * (3 - 2 * u);
    v = v * v * (3 - 2 * v);
    return (
      (rand(a, b) * (1 - u) + rand(a + 1, b) * u) * (1 - v) +
      (rand(a, b + 1) * (1 - u) + rand(a + 1, b + 1) * u) * v
    );
  }
  const smooth = (a, b, v) => {
    v = (v - a) / (b - a);
    v = v < 0 ? 0 : v > 1 ? 1 : v;
    return v * v * (3 - 2 * v);
  };
  const perm = new Uint8Array(512);
  {
    const p = new Uint8Array(256);
    for (let i = 0; i < 256; i++) p[i] = i;
    let s = (Math.imul(seed | 0, 2654435761) ^ 0x9e3779b9) >>> 0 || 1;
    for (let i = 255; i > 0; i--) {
      s ^= s << 13;
      s ^= s >>> 17;
      s ^= s << 5;
      s >>>= 0;
      const j = s % (i + 1),
        t = p[i];
      p[i] = p[j];
      p[j] = t;
    }
    for (let i = 0; i < 512; i++) perm[i] = p[i & 255];
  }
  function grad(h, x, z) {
    switch (h & 7) {
      case 0:
        return x + z;
      case 1:
        return z - x;
      case 2:
        return x - z;
      case 3:
        return -x - z;
      case 4:
        return x;
      case 5:
        return -x;
      case 6:
        return z;
      default:
        return -z;
    }
  }
  function pn(x, z) {
    const X = Math.floor(x),
      Z = Math.floor(z),
      xf = x - X,
      zf = z - Z,
      xi = X & 255,
      zi = Z & 255,
      u = xf * xf * xf * (xf * (xf * 6 - 15) + 10),
      v = zf * zf * zf * (zf * (zf * 6 - 15) + 10),
      a = perm[xi] + zi,
      b = perm[xi + 1] + zi;
    const n00 = grad(perm[a], xf, zf),
      n10 = grad(perm[b], xf - 1, zf),
      n01 = grad(perm[a + 1], xf, zf - 1),
      n11 = grad(perm[b + 1], xf - 1, zf - 1),
      n0 = n00 + u * (n10 - n00);
    return n0 + v * (n01 + u * (n11 - n01) - n0);
  }
  function fbm(x, z, oct) {
    let s = 0,
      a = 1,
      n = 0;
    for (let o = 0; o < oct; o++) {
      s += pn(x, z) * a;
      n += a;
      a *= 0.5;
      x = x * 2.03 + 17.1;
      z = z * 2.03 + 9.7;
    }
    return s / n;
  }
  return { rand, noise, smooth, pn, fbm };
}
