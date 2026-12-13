// Accelerated simulation. No real-time, GPU or browser heap claim.
const assert = require('node:assert/strict');
const { boot, run } = require('./tests/harness.cjs');
const b = boot(JSON.stringify(require('./tests/fixtures/a099ab1.json')));
const R = (code) => run(b, code);
R(`paused=false;setQuality('low');flying=true;player.y=70;
  streamChunks(true);lifeMode='animals';var soakSeed=7;
  const soakRand=()=>((soakSeed=Math.imul(soakSeed,1664525)+1013904223>>>0)/4294967296)`);
const math = Object.create(Math);
math.random = R('soakRand');
b.c.Math = math;
let peak = 0;
for (let i = 0; i < 120; i++) {
  R(`player.x=32.5+16*${i % 6};
    burst(player.x,player.y,player.z,'#ffffff');
    for(let step=0;step<450;step++){
      time+=1/30;update(1/30);raceTick(1/30);animateWorld(1/30);advanceDay(1/30);
      if(step%15===0)streamChunks();
    }`);
  assert(R('particles.length===0 && Number.isFinite(player.y) && !collides(player)'));
  assert(R('chunks.size<=(2*(nearN()+2)+1)**2 && life.length<=LIFE_Q.low.cap'));
  assert(R('originalChunks.size<=4 && blocks.size<=(2*(nearN()+4)+1)**2'));
  peak = Math.max(peak, R('chunks.size'));
  assert(b.api.save());
}
const reload = boot(b.storage['nisekura-v1']);
assert.equal(reload.api.get(9, 22, 17), 8);
assert.equal(run(reload, 'climate.elapsed'), R('climate.elapsed'));
assert(Math.abs(R('climate.elapsed') - 1800) < 1e-5);
console.log(
  'PASS: 30 simulated minutes, 54,000 steps, 120 saves, particle expiry, AI and cache limits, peak meshes',
  peak,
);
