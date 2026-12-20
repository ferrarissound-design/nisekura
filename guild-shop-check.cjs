const fs=require('node:fs');
const setup=fs.readFileSync(__dirname+'/check.cjs','utf8').split('// ---- New GRAND')[0]
 .replace("pathname:'/jocraft/'","search:prefs.query||(prefs.wide?'?wide=1':''),pathname:'/jocraft/'");
const tests=String.raw`
const key='nisekura-quest-v1',prefs={query:'?regions=5','nisekura-twelve-v1':'old'},f=boot(null,{},prefs),R=c=>run(f,c);
const e=R('Dungeons');
assert(R('paused=true;items.coin=1;!changeCharm(1,true)&&!snapshot().guildCharms'));
for(const v of [null,{},[],{owned:16,active:0},{owned:1,active:2},{owned:2,active:2},{owned:1,active:0.5}]){
 assert.throws(()=>R('validateSave({...snapshot(),guildCharms:'+JSON.stringify(v)+'})'))
}
R('items.coin=21;regionStamps=clearedVaults=4095;Object.assign(guild,{taken:63,visits:4095,hunts:60})');
for(let i=1;i<=4;i++){
 if(i>1)assert(!R('changeCharm('+i+',true)'));
 R('guild.paid='+((1<<(2*i-2))-1));
 assert(R('changeCharm('+i+',true)'));
 assert(!R('changeCharm('+i+',true)'));
 assert.equal(R('guildCharms.active'),i)
}
assert(R('items.coin===0&&guildCharms.owned===15&&changeCharm(4,false)&&!guildCharms.active'));
assert(R('changeCharm(3,false);enterVault(1);vaultRun.charm===3&&items.coin===0'));
const re=boot(null,{},{query:'?regions=5',[key]:f.storage[key]});
assert(run(re,'!storageBlocked&&guildCharms.owned===15&&guildCharms.active===3&&save()'));
const failed=boot(null,{},{query:'?regions=5'});
assert(run(failed,'paused=true;items.coin=2;localStorage.setItem=()=>{throw Error("quota")};changeCharm(1,true);items.coin===2&&!guildCharms.active&&!guildCharms.owned'));
const g=e.start(0);
g.charm=1;g.floor.add(103);g.traps=new Set([103,104]);
e.advance(g,-1);assert.equal(g.hp,5);e.advance(g,1);assert.equal(g.hp,4);
g.runes.clear();g.pos=27;g.charm=2;e.advance(g,-11);assert.equal(g.hp,5);
const wave=e.gauntlet(1,3);
wave.charm=3;e.advance(wave,-11);e.advance(wave,0);assert.equal(wave.boss,3);
e.advance(wave,0);assert.equal(wave.boss,1);
e.advance(wave,0);assert.equal(wave.wave,1);assert(!wave.charmUsed);
const heal=e.gauntlet(1);heal.hp=1;heal.boss=1;heal.charm=2;heal.pos=82;
e.advance(heal,0);assert.equal(heal.hp,3);
const bird=e.gauntlet(1);bird.charm=4;bird.hp=1;
e.advance(bird,-11);e.advance(bird,0);assert.equal(bird.hp,2);assert(bird.charmUsed);
bird.boss=1;e.advance(bird,0);assert.equal(bird.wave,1);
e.advance(bird,-11);e.advance(bird,0);assert.equal(bird.phase,'lost');
console.log('PASS: guild shop pricing, rank gates, rollback, charm effects and gauntlet resets');
`;
new Function('require','__dirname',setup+'\n'+tests)(require,__dirname);
