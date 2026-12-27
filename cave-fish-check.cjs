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
