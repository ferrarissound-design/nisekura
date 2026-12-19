const fs=require('node:fs');
const setup=fs.readFileSync(__dirname+'/check.cjs','utf8').split('// ---- New GRAND')[0]
 .replace("pathname:'/jocraft/'","search:prefs.query||(prefs.wide?'?wide=1':''),pathname:'/jocraft/'");
const tests=String.raw`
const key='nisekura-quest-v1',prefs={query:'?regions=5','nisekura-twelve-v1':'old'},f=boot(null,{},prefs),R=c=>run(f,c);
const engine=R('Dungeons'),solve=require(__dirname+'/tests/solve-vault.cjs');
assert(R('!snapshot().guild&&save()'));
const previous=f.storage[key];
for(const guild of [null,{},[],{taken:1,paid:0,visits:4,hunts:0},{taken:1,paid:1,visits:0,hunts:0},
 {taken:64,paid:0,visits:0,hunts:0},{taken:4,paid:0,visits:0,hunts:4},{taken:1,paid:0,visits:0,hunts:1}]){
 assert.throws(()=>R('validateSave({...snapshot(),guild:'+JSON.stringify(guild)+'})'))
}
R('regionStamps=4095;clearedVaults=4095;paused=true');
const coins=R('items.coin');
for(let i=0;i<6;i++){
 assert(!R('guildAction('+i+',true)'));
 assert(R('guildAction('+i+',false)'));
 assert(!R('guildAction('+i+',false)'));
}
assert(R('guildTargets===4095&&!guild.visits&&!guild.hunts'));
const active=f.storage[key];
for(let i=0;i<12;i++)R('visitRegion('+i+');paused=true');
assert.equal(R('guild.visits'),4095);
function win(world,i){
 run(world,'paused=true;enterVault('+i+')');
 for(const s of solve(engine,i).route)run(world,'vaultMove('+s+')');
 assert(run(world,'vaultRun.phase==="won"'))
}
for(const i of [3,5,9,11])win(f,i);
assert(R('guild.hunts===60&&guildCount()===0'));
const pending=f.storage[key];
for(let i=0;i<6;i++){
 assert(R('guildAction('+i+',true)'));
 assert(!R('guildAction('+i+',true)'));
}
assert.equal(R('items.coin'),coins+21);
const re=boot(null,{},{query:'?regions=5',[key]:f.storage[key]});
assert(run(re,'!storageBlocked&&guildCount()===6&&!guildTargets&&save()'));
const fail=boot(null,{},{query:'?regions=5',[key]:pending});
assert(run(fail,'paused=true;localStorage.setItem=()=>{throw Error("quota")};guildAction(2,true);!guild.paid&&items.coin==='+coins));
assert.equal(fail.storage[key],pending);
const fresh=boot(null,{},{query:'?regions=5',[key]:previous});
assert(run(fresh,'!guild.taken&& !storageBlocked'));
run(fresh,'regionStamps=8;paused=true;guildAction(3,false)');
win(fresh,3);
assert(run(fresh,'guild.hunts===8&&clearedVaults===8'));
const replay=boot(null,{},{query:'?regions=5',[key]:active});
run(replay,'localStorage.setItem=()=>{throw Error("quota")}');
win(replay,3);
assert(run(replay,'!guild.hunts&&guildTargets===4095'));
const trail=boot(null,{},{query:'?regions=6',[key]:f.storage[key]});
assert(run(trail,'!guild.taken'));
run(trail,'paused=true;for(let i=0;i<6;i++)guildAction(i,false)');
for(let i=0;i<12;i++)run(trail,'visitVillage('+i+');paused=true');
assert(run(trail,'guild.visits===4095&&save()'));
assert.equal(trail.storage[key],f.storage[key]);
console.log('PASS: all contracts, revisits, first kills, rematches, payouts, old saves and failed writes');
`;
new Function('require','__dirname',setup+'\n'+tests)(require,__dirname);
