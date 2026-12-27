const assert=require('node:assert/strict');
const {boot,run}=require('./tests/harness.cjs');
const w=boot(),R=c=>run(w,c);
R(`let draws=0,steps=0,streams=0,farJobs=0;
render=()=>draws++;update=()=>steps++;animateWorld=()=>{};streamChunks=()=>streams++;
lodWork=()=>farJobs++;last=0;play();
function span(start){
 draws=steps=streams=farJobs=0;
 for(let i=1;i<=120;i++)frame((start+i)*1000/60);
 return [draws,steps,streams,farJobs]
}`);
const normal=Array.from(R('span(0)'));
const saver=Array.from(R('if($("powerSave").onclick)$("powerSave").onclick();span(120)'));
const menu=Array.from(R('paused=true;span(240)'));
console.log('60 Hz, 120 callbacks: [world draws, physics, streams, far work]',{normal,saver,menu});
assert.deepEqual(normal,[120,120,120,120]);
assert.deepEqual(saver,[60,120,60,60]);
assert(menu[0]<=20&&menu[0]>=10&&menu[1]===0);
assert.equal(w.storage['jocraft.power.v1'],'1');
assert(run(boot(null,{},w.storage),'powerSave'));
R('paused=false;$("powerSave").onclick();caveT=100;caveF=caveRaw=1;');
assert.deepEqual(Array.from(R('span(360)')),[120,120,120,0]);
console.log('PASS: power preference, fixed physics rate, idle menus and no distant work deep underground');
