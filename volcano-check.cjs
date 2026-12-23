const fs=require('node:fs');
const setup=fs.readFileSync(__dirname+'/check.cjs','utf8').split('// ---- New GRAND')[0]
 .replace("pathname:'/jocraft/'","search:prefs.flat?'?flat=1':'',pathname:'/jocraft/'");
const tests=String.raw`
const game=boot(null,{},{flat:true}),R=c=>run(game,c);
R('window.g=Caldera.start();items.coin=0');
function walk(to){
 const from=R('g.pos'),steps=R('Caldera.steps'),queue=[from],prev=new Map([[from,0]]);
 for(const p of queue){
  if(to===p)break;
  for(const step of steps){
   const n=p+step;
   if((n!==37||to===37)&&!prev.has(n)&&R('g.floor.has('+n+')&&!g.lava.has('+n+')')){
    queue.push(n);prev.set(n,step)
   }
  }
 }
 assert(prev.has(to),'reachable ore or exit');
 const path=[];
 for(let p=to;p!==from;p-=prev.get(p))path.unshift(prev.get(p));
 for(const step of path)R('Caldera.move(g,'+step+')')
}
for(const p of R('[...g.ore]'))walk(p);
walk(37);
assert(R('g.phase==="fight"&&g.hp===8'));
for(let n=0;n<6;n++){
 R('Caldera.move(g,0)');
 if(n<5)R('Caldera.move(g,Caldera.steps.find(s=>g.floor.has(g.pos+s)&&!g.danger.has(g.pos+s)))')
}
assert(R('g.phase==="won"'));
R('window.storeItem=localStorage.setItem;localStorage.setItem=()=>{throw Error("full")};volcanoPrize(g)');
assert(R('!g.claimed&&!trip.crystals&&!items.coin'));
R('localStorage.setItem=storeItem;volcanoPrize(g);volcanoPrize(g)');
assert(R('g.claimed&&trip.crystals===3&&items.coin===5'));
assert(run(boot(null,{},game.storage),'trip.crystals===3&&items.coin===5'));
R('g=Caldera.start();g.hp=1;g.pos=51;Caldera.move(g,1);g.pos=52;Caldera.move(g,1)');
assert(R('g.phase==="lost"'));
console.log('PASS: reachable volcano, hazards, dodge, clear, prize rollback and reload');
`;
new Function('require','__dirname',setup+'\n'+tests)(require,__dirname);
