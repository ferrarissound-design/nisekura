const fs=require('node:fs');
const setup=fs.readFileSync(__dirname+'/check.cjs','utf8').split('// ---- New GRAND')[0]
 .replace("pathname:'/jocraft/'","search:prefs.query||(prefs.wide?'?wide=1':''),pathname:'/jocraft/'");
const tests=String.raw`
const key='nisekura-quest-v1',prefs={query:'?regions=5','nisekura-twelve-v1':'old'},f=boot(null,{},prefs),R=c=>run(f,c);
const solve=require(__dirname+'/tests/solve-vault.cjs'),engine=R('Dungeons');
const {route,split}=solve(engine,12),g=engine.start(12);
assert.equal(g.runes.size,4);
assert(R('paused=true;regionStamps=4095;clearedVaults=4094;enterVault(12);!vaultRun'));
assert.throws(()=>R('validateSave({...snapshot(),skyCrowned:true})'));
R('clearedVaults=4095');
for(const v of [false,1,null,'true'])assert.throws(()=>R('validateSave({...snapshot(),skyCrowned:'+JSON.stringify(v)+'})'));
assert(R('save()&&!Object.hasOwn(snapshot(),"skyCrowned")'));
const coins=R('items.coin'),old=f.storage[key];
const phases=new Set();
for(const [j,s] of route.entries()){
 if(j===split)assert.equal(g.runes.size,0);
 if(g.phase==='boss'){
  phases.add(Math.ceil(g.boss/3));
  if(g.danger.size)assert([1,-1,11,-11].some(d=>g.floor.has(g.pos+d)&&!g.danger.has(g.pos+d)))
 }
 assert(engine.advance(g,s))
}
assert.equal(phases.size,3);
assert.equal(g.phase,'won');
function finish(world){
 run(world,'paused=true;enterVault(12)');
 for(const s of route)run(world,'vaultMove('+s+')');
 assert(run(world,'vaultRun.phase==="won"'))
}
finish(f);finish(f);
assert.equal(R('items.coin'),coins+12);
const re=boot(null,{},{query:'?regions=5',[key]:f.storage[key]});
assert(run(re,'!storageBlocked&&skyCrowned&&snapshot().skyCrowned&&clearedVaults===4095'));
assert(re.api.save());
const failed=boot(null,{},{query:'?regions=5',[key]:old});
assert(run(failed,'!skyCrowned&&vaultUnlocked(12)'));
run(failed,'localStorage.setItem=()=>{throw Error("quota")}');
finish(failed);
assert(run(failed,'!skyCrowned&&items.coin==='+coins));
assert.equal(failed.storage[key],old);
console.log('PASS: citadel unlock, three phases, crown, replay, old saves and rollback');
`;
new Function('require','__dirname',setup+'\n'+tests)(require,__dirname);
