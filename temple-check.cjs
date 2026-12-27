const assert=require('node:assert/strict');
const {boot,run}=require('./tests/harness.cjs');
const game=boot(),R=c=>run(game,c);
const maze='LLLUUUURUULUUDRRRDUUUULLLLL',boss='XRURXDLLLLUXURRUXDDRRDDX';
function act(path){
 for(const c of path)R('RiverTemple.move(g,RiverTemple.steps['+'URDLX'.indexOf(c)+']??0)')
}
assert(R('!templeCleared()&&!snapshot().expedition'));
for(const bad of [0,1,'false',null,[],{}]){
 assert.throws(()=>R('validateSave({...snapshot(),expedition:{templeGear:'+JSON.stringify(bad)+'}})'))
}
R('window.g=RiverTemple.start();window.initial={...player}');
act('U');assert(R('g.pos===149&&!g.river'),'wall');
act('LLLUUU');assert(R('g.river&&g.pos===2+8*13'),'first current moves left');
act('URUULU');assert(R('g.pos===3+4*13'),'second current moves right');
act('UDRUUU');assert(R('g.phase==="maze"&&g.pos===6+2*13&&g.bells.size===1'),'locked gate');
act('U');assert(R('g.phase==="maze"&&g.pos===6+2*13'));
R('g=RiverTemple.start()');act(maze);
assert(R('g.phase==="fight"&&!g.bells.size'));
act('LX');assert(R('g.boss===5&&!g.danger.size'),'light requires a mirror');
act('RXXRURXXLLLLXX');
assert(R('g.phase==="lost"&&g.hp===0&&!templeCleared()'));
R('templePrize(g);g=RiverTemple.start()');act(maze+boss);
assert(R('g.phase==="won"&&g.hp===3&&JSON.stringify(player)===JSON.stringify(initial)'));
R('window.store=localStorage.setItem;localStorage.setItem=()=>{throw Error("full")};templePrize(g)');
assert(R('!templeCleared()&&!g.claimed'),'failed save leaves shield retryable');
R('localStorage.setItem=store;templePrize(g);templePrize(g)');
assert(R('templeCleared()&&g.claimed&&trip.templeGear===true'));
const re=boot(game.storage['nisekura-v1']);
assert(run(re,'trip.templeGear===true&&templeCleared()'));
R('g=RiverTemple.start(trip.templeGear)');act(maze+'XX');
assert(R('!g.shield&&g.hp===3'));act('RURXX');assert(R('g.hp===2'),'one block per run');
R('g=Caldera.start(trip.templeGear);g.pos=52;Caldera.move(g,1)');
assert(R('!g.shield&&g.hp===8'));R('Caldera.move(g,1)');assert(R('g.hp===7'));
R('g=Caldera.start(trip.templeGear);g.phase="fight";g.danger.add(g.pos);Caldera.move(g,0)');
assert(R('!g.shield&&g.hp===8'),'also blocks a volcanic eruption');
R('localStorage.setItem=()=>{throw Error("full")}');
assert(R('!claimTrip("templeGear",false)&&trip.templeGear'));
R('localStorage.setItem=store');assert(R('claimTrip("templeGear",false)'));
R('g=RiverTemple.start(trip.templeGear)');act(maze+boss);
assert(R('g.phase==="won"'));R('templePrize(g)');
assert(R('g.claimed&&templeCleared()&&trip.templeGear===false&&save()'),'replays preserve equipment choice');
assert(run(boot(game.storage['nisekura-v1']),'templeCleared()&&trip.templeGear===false&&snapshot().expedition.templeGear===false'));
console.log('PASS: underground currents, bells, boss, mirror shield, save rollback and reload');
