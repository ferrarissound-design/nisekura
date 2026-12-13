// Focused game-level regression using the existing VM harness in check.cjs.
const fs=require('node:fs');
const suite=fs.readFileSync(__dirname+'/check.cjs','utf8');
const setup=suite.split('// ---- New GRAND')[0];
const checks=String.raw`
const d=boot(),R=c=>run(d,c);
R("setGameMode('creative');player.x=1180;player.z=740;player.y=161;yaw=0;flying=false");
for(const t of [160,164,168,172,184]){
 for(let i=0;i<4;i++){
  assert(R('PART_BOX['+(t+i)+'].length>=4'));
  R('opaqueW.n=0;emitPart('+(t+i)+',1188,160,740,500,1,false)');
  assert(R('opaqueW.n>0&&opaqueW.a.subarray(0,opaqueW.n).every(Number.isFinite)'));
 }
}
assert(R('placePart(BED,1188,160,740)'));
assert.equal(R('get(1188,160,741)'),180);
assert(R('partCells(BED,1188,160,739).why'));
R('rest({x:1188,y:160,z:741,t:PILLOW})');
assert.equal(R('dayTime'),.30);
R('edit(1190,160,740,STAINED+15);edit(1191,160,740,PAINT+15)');
const re=boot(R('JSON.stringify(snapshot())'));
assert(run(re,'wakeAtBed()&&player.x===1188.5&&get(1190,160,740)===159&&get(1191,160,740)===143'));
R('breakPart({x:1188,y:160,z:741,t:PILLOW})');
assert(R('!restSpot&&!get(1188,160,740)&&!get(1188,160,741)'));
R('showSlot(CHAIR);setGameMode("survival")');
assert(R('selected===0&&!slotShown(slots.indexOf(CHAIR))'));
console.log('PASS: furniture meshes, two-cell bed, respawn, palette saves, mode switch');
`;
new Function('require','__dirname',setup+'\n'+checks)(require,__dirname);
