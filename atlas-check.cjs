const fs=require('node:fs');
const setup=fs.readFileSync(__dirname+'/check.cjs','utf8').split('// ---- New GRAND')[0]
 .replace("pathname:'/jocraft/'","search:prefs.query||(prefs.wide?'?wide=1':''),pathname:'/jocraft/'");
const tests=String.raw`
const key='nisekura-wide-v1',a=boot(null,{},{wide:true,'nisekura-v1':'old'}),R=s=>run(a,s);
assert(R('!snapshot().atlas&&WIDE'));
R('Object.assign(player,{x:3300.5,y:185,z:2600.5});atlasVisit();atlasVisit();$("atlasName").value="東の丘";$("atlasAdd").onclick()');
assert(R('atlasAreas.size===1&&atlasPins.length===1&&atlasPins[0].name==="東の丘"'));
R('window.first=Atlas.area(player.x,player.z,W);player.x=200.5;atlasVisit();$("atlasName").value="東の丘";$("atlasAdd").onclick()');
assert(R('atlasAreas.size===2&&atlasPins.length===1'));
for(const mutation of ['s.areas.push(s.areas[0])','s.pins.push(s.pins[0])','s.pins[0].x=-1','s.pins[0].z=4096','s.areas[0].y=NaN','s.areas[1].x=.1','s.pins[0].name="  "','s.pins[0].name="a".repeat(17)','s.areas.shift()','s.pins=Array(9).fill(s.pins[0])']){
 assert.throws(()=>R('(()=>{const s=snapshot().atlas;'+mutation+';validateSave({...snapshot(),atlas:s})})()'));
}
assert(a.api.save());
assert.equal(a.storage['nisekura-v1'],'old');
const b=boot(null,{},{wide:true,[key]:a.storage[key]}),B=s=>run(b,s);
assert(B('!storageBlocked&&atlasAreas.size===2&&atlasPins[0].name==="東の丘"'));
B('window.first=Atlas.area(3300,2600,W);edit(3300,185,2600,7);atlasWarp(atlasPins[0])');
assert(B('player.x===200.5'));
B('edit(3300,185,2600,10);atlasWarp(atlasPins[0])');
assert(B('player.x===200.5'));
B('edit(3300,185,2600,0);setGameMode("survival");atlasWarp(atlasPins[0])');
assert(B('player.x===200.5'));
B('setGameMode("creative");atlasChoice=0;$("atlasGo").onclick()');
assert(B('player.x===200.5'));
B('atlasChoice=first;$("atlasGo").onclick()');
assert(B('player.x===3300.5&&player.y===185&&flying&&!collides(player)&&!paused'));
B('player.x=200.5;atlasWarp(atlasPins[0])');
assert(B('player.x===3300.5&&!snapshot().atlas.pins.some(p=>p.y!==185)'));
const sky=boot(null,{},{query:'?realm=star'});
assert(run(sky,'atlasVisit();!snapshot().atlas'));
console.log('PASS: discovery, pins, schema validation, reload, obstacles, water, creative warp and world isolation');
`;
new Function('require','__dirname',setup+'\n'+tests)(require,__dirname);
