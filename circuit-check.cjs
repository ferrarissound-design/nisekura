// Focused game-level regression using the existing VM harness in check.cjs.
const fs=require('node:fs');
const suite=fs.readFileSync(__dirname+'/check.cjs','utf8');
const setup=suite.split('// ---- New GRAND')[0];
const checks=String.raw`
const d=boot(),R=c=>run(d,c);
R("setGameMode('creative');player.x=1188.5;player.z=740.5;player.y=161.13;flying=false;ground=true;editMany([[1188,160,740,SENSOR],[1189,160,740,WIRE],[1190,160,740,LAMP],[1189,161,740,B_DOOR],[1189,162,740,B_DOOR+1]])");
function tick(expected){
 R('circuitTick(.05)');
 assert.equal(R('get(1190,160,740)'),120+expected);
 assert.equal(R('get(1189,161,740)'),51+2*expected);
}
tick(1);
R('player.x-=2');tick(1);R('circuitTick(1)');tick(0);
R('edit(1188,160,740,SWITCH);flipSwitch({x:1188,y:160,z:740,t:SWITCH})');tick(1);
const re=boot(R('JSON.stringify(snapshot())'));
assert.equal(run(re,'circuitTick(.1);get(1190,160,740)'),121);
R('edit(1189,160,740,0)');tick(0);
assert.equal(R('edit(1186,160,740,SPRING);circuitTick(.05);vy'),16);
console.log('PASS: creative circuits');
`;
new Function('require','__dirname',setup+'\n'+checks)(require,__dirname);
