const assert=require('node:assert/strict');
const {boot,run}=require('./tests/harness.cjs');
const d=boot(),R=c=>run(d,c);
const A=R('Angling');
for(const w of [null,{kind:1,D:22},{kind:2},{kind:3}]){
 for(const roll of [0,.13,.38,.63,.88,.999])assert(A.pick(w,()=>roll)[0]<12);
}
const species=[.13,.38,.63,.88,0].map(roll=>A.pick({cave:true},()=>roll)[0]);
assert.deepEqual(species,[12,13,14,15,16]);
// Migrate the 12-species format, including ongoing tournaments and previous care.
const legacy=R('snapshot()');
legacy.angling={sizes:[3,...Array(11).fill(0)],round:[[0,3]],best:0};
legacy.aquarium={ids:[0],care:[4,...Array(11).fill(0)],night:true};
assert(!A.valid({...legacy.angling,round:[[12,A.fish[12].min]]}));
const old=boot(JSON.stringify(legacy)),T=c=>run(old,c);
assert(T('!storageBlocked&&catchBook.sizes.length===17&&catchBook.sizes[0]===3&&catchBook.sizes[12]===0'));
assert(T('aquarium.care.length===17&&aquarium.care[0]===4&&aquarium.care[12]===0&&aquarium.night'));
assert(T('catchBook.round.length===1&&save()'));
assert.throws(()=>T('validateSave({...snapshot(),angling:{...catchBook,sizes:catchBook.sizes.slice(0,16)}})'));
assert.throws(()=>T('validateSave({...snapshot(),aquarium:{...aquarium,ids:[12]}})'));
// Default seed, actual unmodified cave lake. An artificial water column is not a lake.
assert(R('!isCaveLake(422,439)&&get(422,SEA,439)===10&&isCaveLake(422,439)'));
assert(R('edit(64,SEA,64,10);!isCaveLake(64,64)'));
R('setGameMode("creative");Object.assign(player,{x:422.5,y:SEA+2,z:439.5});selected=slots.indexOf(ROD);paused=false');
R('castLine([0,-1,0]);farmTick(4.1);castLine([0,-1,0]);paused=true');
const caught=R('catchBook.sizes.findIndex(Boolean)');
assert(caught>=12&&caught<17);
assert(R('changeAquarium("toggle",'+caught+')&&changeAquarium("feed")&&save()'));
const re=boot(d.storage['nisekura-v1']);
assert(run(re,'!storageBlocked&&aquarium.ids[0]==='+caught+'&&aquarium.care[aquarium.ids[0]]===1&&save()'));
console.log('PASS: five cave catches, lake-only angling, legacy book, contest and aquarium migration');
// Load just the lake area first. Swimming and discovery must never generate new terrain.
R('for(let x=398;x<=447;x+=8)for(let z=414;z<465;z+=8)get(x,SEA,z);readyR=2;fishT=0;caveUnder=true;lifeMode="all";paused=false');
const chunks=R('blocks.size');
R('qualityName="high";updateFish(.1,player)');
assert.equal(R('fishSchools.length'),1,'at most one new school per tick');
for(const [quality,expected] of [['high',5],['standard',4],['low',2]]){
 R('qualityName="'+quality+'";for(let i=0;i<160;i++)updateFish(.1,player)');
 assert.equal(R('fishSchools.length'),expected);
 assert(R('new Set(fishSchools.map(s=>s.sp.id)).size===fishSchools.length'));
 assert(R('fishSchools.every(s=>s.sp.cave&&s.sp.parts.some(p=>p[8]==="glow")&&s.m.slice(0,s.n).every(m=>peek(m.x,m.y,m.z)===10))'));
 assert(R('fishCount===fishSchools.reduce((n,s)=>n+s.n,0)&&fishCount<=FISH_Q[qualityName].fish'));
 assert.equal(R('blocks.size'),chunks);
 assert(R('!lifeSave().eggs.length'));
}
assert(R('fishModel.n/36<=MAXQ&&fishModel.a.subarray(0,fishModel.n).every(Number.isFinite)'));
// Compare otherwise identical schools, in open water and far from the player.
R(`function testSwim(sp,night,flee){
 const base=fishSchools[0];
 const s={...base,sp,n:0,x:422.5,y:61.5,z:439.5,tx:422.5,ty:61.5,tz:444.5,yaw:0,pitch:0,speed:0,t:0,timer:5,flee};
 fishSchoolStep(s,.1,{x:0,y:60,z:0},night);
 return s.speed
}`);
assert(R('testSwim(FISH_BY_ID.medaka,true,0)<testSwim(FISH_BY_ID.medaka,false,0)'));
assert(R('testSwim(FISH_BY_ID.lacy,true,0)>testSwim(FISH_BY_ID.lacy,false,0)'));
assert(R('testSwim(FISH_BY_ID.medaka,true,1)===testSwim(FISH_BY_ID.medaka,false,1)'));
R('player.y=130;fishT=0;updateFish(.1,player)');
assert.equal(R('fishCount'),0,'no lake schools above ground');
R('player.y=64;fishT=0;updateFish(.1,player);lifeMode="off";updateFish(.1,player)');
assert.equal(R('fishCount'),0,'creatures off');
console.log('PASS: five luminous fish models, bounded lake schools, day/night activity and escape behavior');
// New eggs reuse all wild fish models but remain separate from both the catch
// records and the school cap. World edits are not necessary to place them.
assert(R('FishEggs.first===35&&FishEggs.ids.length===19&&LIFE_BY_ID.dragonNest.i===34&&LIFE_BY_ID.ayu.i===17'));
assert(R('FishEggs.ids.every((id,i)=>LIFE_SPECIES[i+FishEggs.first]===LIFE_BY_ID[id])'));
for(const i of [30,31,32,33,34,54,100]){
 assert.throws(()=>R('validateSave({...snapshot(),settings:{...snapshot().settings,eggSp:'+i+'}})'))
}
assert.throws(()=>R('validateSave({...snapshot(),life:{mode:"all",eggs:[["fish-unknown",10,10,10,0,1]]}})'));
R('eggSp=35;placeEgg([0,1,0])');
assert.equal(R('lifeSave().eggs.length'),0,'cannot spawn swimming fish on land');
R('for(const id of FishEggs.ids){eggSp=LIFE_BY_ID[id].i;placeEgg([0,-1,0])}');
assert(R('lifeSave().eggs.length===19&&save()'));
const again=boot(d.storage['nisekura-v1']),G=c=>run(again,c);
assert(G('!storageBlocked&&eggSp===53&&lifeSave().eggs.map(e=>e[0]).join()===FishEggs.ids.join()'));
assert(G('get(422,SEA,439);for(let i=0;i<100;i++)updateLife(.016,player);life.filter(c=>c.manual).every(c=>peek(c.x,c.y,c.z)===10)'));
assert(G('catchBook.sizes.filter(Boolean).length===1&&save()'));
console.log('PASS: all 19 fish eggs, placement, swimming, reserved IDs, selection and reload');
