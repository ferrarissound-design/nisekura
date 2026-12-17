const fs=require('node:fs');
const setup=fs.readFileSync(__dirname+'/check.cjs','utf8').split('// ---- New GRAND')[0]
 .replace("pathname:'/jocraft/'","search:prefs.query||(prefs.wide?'?wide=1':''),pathname:'/jocraft/'");
const tests=String.raw`
const key='nisekura-quest-v1',prefs={query:'?regions=5','nisekura-twelve-v1':'old'},f=boot(null,{},prefs),R=c=>run(f,c);
const solve=require(__dirname+'/tests/solve-vault.cjs'),engine=R('Dungeons');
assert(R('!Object.hasOwn(snapshot(),"clearedVaults")'));
for(const v of [-1,1,1.5,4096,null,'3'])assert.throws(()=>R('validateSave({...snapshot(),clearedVaults:'+JSON.stringify(v)+'})'));
assert(R('paused=true;enterVault(0);!vaultRun'));
const coins=R('items.coin');
function clear(i){
 R('regionStamps|=1<<'+i+';enterVault('+i+')');
 for(const step of solve(engine,i).route)R('vaultMove('+step+')');
 assert(R('vaultRun.phase==="won"'))
}
for(let i=0;i<12;i++){
 const g=engine.start(i);g.pos=15;
 assert(!engine.advance(g,1));
 engine.enterArena(g);
 for(const k of g.floor){
  const directions=[11,-11,1,-1],s=directions.find(s=>g.floor.has(k-s));
  g.pos=k-s;g.turn=0;g.danger.clear();
  assert(engine.advance(g,s)&&g.danger.has(k));
  assert(directions.some(d=>g.floor.has(k+d)&&!g.danger.has(k+d)))
 }
 clear(i);
 assert.equal(R('items.coin'),coins+3*(i+1))
}
clear(0);
assert.equal(R('items.coin'),coins+36);
const re=boot(null,{},{query:'?regions=5',[key]:f.storage[key]});
assert(run(re,'!storageBlocked&&snapshot().clearedVaults===4095&&items.coin==='+ (coins+36)));
assert(re.api.save());
const g=engine.start(11);engine.enterArena(g);engine.advance(g,-11);
for(let i=0;i<5;i++)engine.advance(g,0);
assert.equal(g.phase,'lost');
assert(!engine.advance(g,1));
R('clearedVaults=0;localStorage.setItem=()=>{throw Error("quota")}');
clear(0);
assert(R('!clearedVaults&&items.coin==='+ (coins+36)));
console.log('PASS: twelve guardians, safe dodges, rewards, reload and failed writes');
`;
new Function('require','__dirname',setup+'\n'+tests)(require,__dirname);
