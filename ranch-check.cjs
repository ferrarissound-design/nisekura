const fs=require('node:fs');
const setup=fs.readFileSync(__dirname+'/check.cjs','utf8').split('// ---- New GRAND')[0]
 .replace("pathname:'/jocraft/'","search:prefs.query||(prefs.wide?'?wide=1':''),pathname:'/jocraft/'");
const tests=String.raw`
const key='nisekura-trail-v1',prefs={query:'?regions=6','nisekura-quest-v1':'old'},f=boot(null,{},prefs),R=c=>run(f,c);
assert(R('!snapshot().ranches&&ranches.size===0'));
R('visitVillage(1);ranchAction(1,"village")');assert.equal(R('ranches.size'),0);
for(let i=0;i<12;i++){
 R('visitVillage('+i+');for(let k=0;k<3;k++)feedFriend('+i+');ranchAction('+i+',"village")');
 assert(R('ranches.has('+i+')'),i+' '+R('$("ranchMsg").textContent'))
 assert(R("player.x===ranches.get("+i+").x+.5"),"view from the paddock entrance");
}
R('window.p=ranches.get(11);ranchAction(11,"breed");ranchTick(20)');
assert(R('p.young===-1&&p.stock===0&&!canBuildRoad(p)'));
R('ranchAction(11,"fill");ranchAction(11,"breed");ranchAction(11,"breed");ranchTick(14)');
assert(R('p.feed===4&&p.young===0&&p.elapsed===14&&!p.stock'));
R('ranchTick(31);dyn.n=0;drawRanches(dyn)');
assert(R('p.young===3&&p.stock===3&&p.feed===1&&dyn.n>0&&dyn.a.subarray(0,dyn.n).every(Number.isFinite)'));
R('ranchTick(30);ranchAction(11,"fill");ranchTick(180)');
assert(R('p.feed===2&&p.stock===12&&!p.elapsed'));
R('ranchAction(11,"collect");ranchAction(11,"collect");ranchTick(5);ranchAction(11,"pack");ranchTick(15)');
assert(R('p.collected===12&&!p.stock&&p.x===undefined&&p.elapsed===5'));
R('player.y-=2;player.z-=2;yaw=Math.PI;ranchAction(11,"build");ranchTick(10)');
assert(R('p.x===regions.villages[11].x+11&&p.z===regions.villages[11].z+4'));
assert(R('p.stock===2&&p.young===3&&p.feed===1&&p.collected===12'));
R('ranchAction(1,"fill");ranchAction(1,"pack")');
assert(R('ranches.get(1).feed===0&&ranches.get(1).x!==undefined'));
for(const patch of [{i:12},{feed:7},{young:4},{young:.1},{stock:-1},{elapsed:15},{collected:1.5},{x:0},{z:null}]){
 assert.throws(()=>R('validateSave({...snapshot(),ranches:[{...p,...'+JSON.stringify(patch)+'}]})'))
}
assert.throws(()=>R('validateSave({...snapshot(),ranches:[p,p]})'));
assert.throws(()=>R('validateSave({...snapshot(),ranches:[p,{...p,i:1}]})'));
assert.throws(()=>R('validateSave({...snapshot(),trailFriends:undefined})'));
assert(f.api.save());
const re=boot(null,{},{query:'?regions=6',[key]:f.storage[key]});
assert(run(re,'!storageBlocked&&ranches.size===12&&ranches.get(11).young===3&&snapshot().ranches[11].collected===12'));
console.log('PASS: twelve village paddocks, feeding, growth, inventory, packing, reload, invalid saves');
`;
new Function('require','__dirname',setup+'\n'+tests)(require,__dirname);
