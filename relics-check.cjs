const fs=require('node:fs');
const setup=fs.readFileSync(__dirname+'/check.cjs','utf8').split('// ---- New GRAND')[0]
 .replace("pathname:'/jocraft/'","search:prefs.query||(prefs.wide?'?wide=1':''),pathname:'/jocraft/'");
const tests=String.raw`
const key='nisekura-quest-v1',prefs={query:'?regions=5','nisekura-twelve-v1':'old'},f=boot(null,{},prefs),R=c=>run(f,c);
const engine=R('Dungeons');
const route=require(__dirname+'/tests/solve-gauntlet.cjs');
assert(R('paused=true;regionStamps=clearedVaults=4095;enterTrial(1);!vaultRun'));
assert.throws(()=>R('validateSave({...snapshot(),relics:{mask:1,gear:1}})'));
R('skyCrowned=true');
assert(R('!snapshot().relics&&save()'));
const old=f.storage[key],coins=R('items.coin');
for(const relics of [null,1,{},[],{mask:0,gear:0},{mask:8,gear:0},{mask:1,gear:2},{mask:7,gear:4},{mask:1,gear:0.1},{mask:'1',gear:1}]){
 assert.throws(()=>R('validateSave({...snapshot(),relics:'+JSON.stringify(relics)+'})'))
}
for(let trial=1;trial<=3;trial++){
 for(let gear=0;gear<=3;gear++)assert(route(engine,trial,gear).length);
 R('enterTrial('+trial+')');
 for(const step of route(engine,trial))R('vaultMove('+step+')');
 assert(R('vaultRun.phase==="won"&&vaultRun.wave===3&&hasRelic('+trial+')'))
}
assert.equal(R('items.coin'),coins);
const re=boot(null,{},{query:'?regions=5',[key]:f.storage[key]});
assert(run(re,'relicMask===7&&!relicGear&&save()'));
const shield=engine.gauntlet(1,1);
engine.advance(shield,-11);engine.advance(shield,0);assert.equal(shield.hp,4);
assert(engine.inRange(engine.gauntlet(1,2))&&!engine.inRange(engine.gauntlet(1)));
const sword=engine.gauntlet(3,3);
engine.advance(sword,-11);engine.advance(sword,0);assert.equal(sword.boss,4);
const king=engine.start(12);engine.enterArena(king);king.gear=3;king.pos=82;
engine.advance(king,0);engine.advance(king,0);assert.equal(king.boss,6);
const failed=boot(null,{},{query:'?regions=5',[key]:old});
run(failed,'paused=true;enterTrial(1);localStorage.setItem=()=>{throw Error("quota")}');
for(const step of route(engine,1))run(failed,'vaultMove('+step+')');
assert(run(failed,'!relicMask&&!relicGear&&vaultRun.phase==="won"'));
assert.equal(failed.storage[key],old);
console.log('PASS: postgame progression, gear effects, crown gating, save and rollback');
`;
new Function('require','__dirname',setup+'\n'+tests)(require,__dirname);
