// Focused game-level regression using the existing VM harness in check.cjs.
const fs=require('node:fs');
const suite=fs.readFileSync(__dirname+'/check.cjs','utf8');
const setup=suite.split('// ---- New GRAND')[0];
const checks=String.raw`
const d=boot(),R=c=>run(d,c);
R("setGameMode('creative');player.x=1180;player.z=740;player.y=161;yaw=0;flying=false");
const A=R('Angling');
for(const w of [null,{kind:2,D:30},{kind:3,D:1}])assert.equal(A.pick(w,()=>0)[0],4);
assert.equal(A.pick({kind:1,D:15},()=>0)[0],5);
assert.equal(A.pick({kind:1,D:16},()=>0)[0],11);
for(const [i,f] of A.fish.entries()){
 const b=A.empty();
 const bonus=f.rare?20:0;
 assert.equal(A.points([i,f.min]),10+bonus);
 assert.equal(A.points([i,f.max]),100+bonus);
 A.record(b,[i,f.max]);A.record(b,[i,f.min]);
 assert.equal(b.sizes[i],f.max);assert(A.valid(b));
 b.sizes[i]++;assert(!A.valid(b))
}
for(const bad of [null,[],{...A.empty(),best:1},{...A.empty(),round:[[0,3]]},
 {...A.empty(),round:[[12,0]]},{...A.empty(),round:Array(6).fill([0,4])}]){
 assert.throws(()=>R('validateSave({...snapshot(),angling:'+JSON.stringify(bad)+'})'))
}
assert(R('paused=true;startCup()&&!startCup()'));
R('edit(1181,159,742,10);player.x=1181.5;player.z=742.5;selected=slots.indexOf(ROD);paused=false');
const cast='castLine([0,-1,0]);';
assert(R(cast+cast+'catchBook.round.length===0&&!items.catchFish'));
assert(R(cast+'farmTick(4.1);farmTick(2);!floatHook&&catchBook.round.length===0'));
const catchOne=cast+'farmTick(4.1);'+cast;
R(catchOne);
assert(R('items.catchFish===1&&catchBook.round.length===1&&save()'));
const re=boot(d.storage['nisekura-v1']),T=c=>run(re,c);
assert(T('!storageBlocked&&catchBook.round.length===1'));
T('selected=slots.indexOf(ROD);paused=false');
for(let i=0;i<4;i++)T(catchOne);
assert(T('catchBook.round.length===5&&catchBook.best===Angling.score(catchBook.round)&&items.catchFish===5'));
const score=T('catchBook.best');
T(catchOne);
assert(T('items.catchFish===6&&catchBook.round.length===5&&save()'));
assert.equal(T('catchBook.best'),score);
assert(T('paused=true;startCup()&&catchBook.round.length===0&&catchBook.best>0'));
assert(R('paused=true;catchBook.round=null;localStorage.setItem=()=>{throw Error("quota")};!startCup()&&catchBook.round===null'));
console.log('PASS: habitats, rare fish, records, early and missed casts, cup resume, replay and rollback');
`;
new Function('require','__dirname',setup+'\n'+checks)(require,__dirname);
