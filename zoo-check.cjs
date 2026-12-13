const fs=require('node:fs');
const setup=fs.readFileSync(__dirname+'/check.cjs','utf8').split('// ---- New GRAND')[0]
 .replace("pathname:'/jocraft/'","search:prefs.flat?'?flat=1':'',pathname:'/jocraft/'");
const tests=String.raw`
const f=boot(null,{},{flat:true,'nisekura-v1':'untouched'}),R=c=>run(f,c);
R("paused=false;player.y=69;yaw=0;window.wild=life.length;parkBuild(5);parkBuild(6);yaw=Math.PI;parkBuild(6)");
assert(R("park.length===2&&park.every(parkClear)&&!changes.size&&!zooStamps"));
for(let theme=0;theme<3;theme++){
 R('for(const p of park){time+=9;feedExhibit(p)};time+=3;dyn.n=doorGlass.n=0;drawPark(dyn)');
 assert(R("zooActors.length===6&&life.length===wild&&doorGlass.n>0&&dyn.n>0&&dyn.a.subarray(0,dyn.n).every(Number.isFinite)"));
 assert(R("zooActors.every(c=>{lifePose(c);lifeMatrices(c,player);return c.Mv.every(Number.isFinite)})"));
 assert(R('zooActors.slice(3).every(c=>Math.abs(c.z-park[1].z-.5-1.86)<.01)'));
 if(theme<2)R('park.forEach(changeExhibit)')
}
assert(R("zooStamps===63&&park.every(p=>p.theme===2)"));
assert.throws(()=>R("validateSave({...snapshot(),park:[{...park[1],theme:3}]})"));
assert.throws(()=>R("validateSave({...snapshot(),park:[{...park[1],type:0}]})"));
assert(f.api.save());
const re=boot(null,{},{flat:true,'nisekura-flat-v1':f.storage['nisekura-flat-v1']});
assert(run(re,'!storageBlocked&&park.length===2&&park[1].theme===2&&zooStamps===63'));
R("player.x+=80;park.forEach(changeExhibit);drawPark(dyn)");
assert(R("!zooActors.length&&park.every(p=>p.theme===2)"));
R("player.x-=80;parkRemove(park[0]);parkRemove(park[0]);drawPark(dyn)");
assert(R("!zooActors.length&&!park.length&&!changes.size&&life.length===wild&&zooStamps===63"));
R('setGameMode("survival");parkBuild(5)');
assert(R('!park.length'));
console.log('PASS: exhibits, feeding, models, stamps, validation, reload, distance, isolation and removal');
`;
new Function('require','__dirname',setup+'\n'+tests)(require,__dirname);
