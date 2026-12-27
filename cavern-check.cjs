const fs=require('node:fs');
const setup=fs.readFileSync(__dirname+'/check.cjs','utf8').split('// ---- New GRAND')[0]
 .replace("pathname:'/jocraft/'","search:prefs.query||'',pathname:'/jocraft/'");
const tests=String.raw`
const game=boot(null,{},{query:'?river=1'}),R=c=>run(game,c);
R('play();caveF=caveRaw=1;qualityName="low";var heard=[];sfx=(kind)=>heard.push(kind);var prevSize=blocks.size');
R('for(let i=0;i<360;i++)Seepage.tick(1/60)');
assert(R('heard.includes("caveDrip")&&heard.includes("undergroundWater")&&Seepage.drops.some(d=>d.live&&!d.bubble)'));
R('drawWorldDetails();$("caveAudio").onclick();heard=[];player.x=Understream.center(908)+.5;player.y=11.1;for(let i=0;i<240;i++)Seepage.tick(1/60)');
assert(R('Seepage.drops.some(d=>d.bubble&&d.live)&&Seepage.drops.filter(d=>d.live).length<=6&&heard.length===0&&blocks.size===prevSize'));
assert.equal(game.storage['jocraft.caveAudio'],'off');
R('Cavern.visit(Understream.center(1012)-5,14,1012,80)');
assert(R('trip.caveMarks?.some(m=>m[0]==="spring"&&get(m[1],13,m[3])===10&&get(m[1],12,m[3])===29)'),'spring marker must point into the glowing pool');
R('trip.caveMarks=[]');
R('for(const [s] of Understream.milestones){const z=900+s,x=Understream.bank(z);Cavern.visit(x,14,z,80);Cavern.visit(x,14,z,80)}');
assert(R('trip.caveMarks.length===4&&save()'));
R('caveUnder=true;updateCompass()');
assert.match(game.nodes.compassCaveText.textContent,/門/);
assert(run(boot(null,{},game.storage),'trip.caveMarks[3][0]==="gate"&&save()'));
for(const bad of [null,[[1,1,2,3]],[['gate',1,2,3]],[['lake',-1,2,3]],[['lake',1,2,3],['lake',1,2,3]],[['hall',1,2,2048]]]){
 assert.throws(()=>R('validateSave({...snapshot(),expedition:{caveMarks:'+JSON.stringify(bad)+'}})'))
}
const n=boot(),N=c=>run(n,c);
N('window.found={};for(const i of scanCaveSpots(found)){};caveList=found.spots.filter(c=>c.kind==="lake");nextCave();for(let k=0;k<8;k++)updateCave(.21,false)');
assert(N('trip.caveMarks.some(m=>m[0]==="lake")&&save()'));
N('caveCell(0,5);Cavern.visit(128,23,1342,52)');
assert(N('trip.caveMarks.some(m=>m[0]==="hall")'),'cavern rooms share the giant hall label in the tour');
assert(!N('Cavern.validate(trip.caveMarks,4,W,H)'));
console.log('PASS: loaded cave visits, isolated landmarks, drip echoes, mute, bounded underwater bubbles');
`;
new Function('require','__dirname',setup+'\n'+tests)(require,__dirname);
