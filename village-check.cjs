// Focused game-level regression using the existing VM harness in check.cjs.
const fs=require('node:fs');
const suite=fs.readFileSync(__dirname+'/check.cjs','utf8');
const setup=suite.split('// ---- New GRAND')[0];
const checks=String.raw`
const d=boot(),R=c=>run(d,c);
R("setGameMode('creative');player.x=1180;player.z=740;player.y=161;yaw=0;flying=false");
R("paused=false;dayTime=.4");
assert.match(R('inviteResident(0)'),/空きベッド/);
assert.match(R('townCabin()'),/完成/);
assert.match(R('townCabin()'),/空間/);
assert.match(R('inviteResident(0)'),/引っ越し/);
assert.equal(R('residents.size'),1);
assert.match(R('inviteResident(1)'),/空きベッド/);
R('window.person=[...residents.values()][0];villageTick(.1);inventory[5]=4');
assert(R('person.target!=null'));
assert(R("player.x=person.px;player.y=person.y;player.z=person.pz-2;townAim([0,0,1],null)===person&&!townAim([0,0,1],{dist:1})"));
assert.match(R('townTrade(person)'),/交換した/);
assert(R('items.apple===2&&inventory[5]===0'));
assert.match(R('townTrade(person)'),/足りない/);
R('dayTime=.9;dyn.n=0;drawVillage(dyn)');
assert(R('dyn.n>0&&dyn.a.subarray(0,dyn.n).every(Number.isFinite)'));
assert.match(R('townTrade(person)'),/昼間/);
const re=boot(R('JSON.stringify(snapshot())'));
assert(run(re,'residents.size===1&&!!townRoom([...residents.values()][0])'));
R('edit(person.x,person.y+3,person.z,0)');
assert(R('!townRoom(person)'));
R('edit(person.x,person.y+3,person.z,8)');
assert(R('!!townRoom(person)'));
assert.throws(()=>R('validateSave({...snapshot(),village:[[person.bed,99,0]]})'));
R('breakPart({x:person.x,y:person.y,z:person.z,t:BED})');
assert(R('!residents.size&&!townBeds.size'));
console.log('PASS: house, invitation, trade, movement, sleep, repair, save/load and move-out');
{
const game=boot(),R=code=>run(game,code);
R([
 "setGameMode('creative');dayTime=.4;climate.weather=0;",
 "player.x=1180;player.z=740;player.y=161;yaw=0;",
 "for(let x=1164;x<=1196;x++)for(let z=722;z<=758;z++)set(x,160,z,1);",
 "for(let i=0;i<12;i++){",
 " player.x=1168+i%4*8;player.z=728+Math.floor(i/4)*10;",
 " townCabin();inviteResident(i%3)",
 "}",
 "player.x=1180;player.z=740;",
 "window.walk=n=>{for(let i=0;i<n;i++){doorTick(.05);villageTick(.05)}};",
 "window.people=[...residents.values()];window.insideHouse=v=>v.room.has(Math.floor(v.px)+W*Math.floor(v.pz))&&v.py===v.y;",
 "set(1168,161,729,3);set(1168,162,729,3);",
 "walk(1)"
].join(''));
assert.equal(R('people.length'),12);
assert.equal(R('people.filter(v=>v.target).length'),1);
R('walk(170)');
assert(R('insideHouse(people[0])'));
assert(R('people.some(v=>!insideHouse(v))'));
R('climate.weather=1;walk(220)');
assert(R('people.every(v=>insideHouse(v)&&v.activity==="雨宿り")'));
console.log('PASS: 12 homes, blocked doorway, staggered planning and rain');
}
`;
new Function('require','__dirname',setup+'\n'+checks)(require,__dirname);
