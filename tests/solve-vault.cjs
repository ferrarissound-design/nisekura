function solveVault(engine,i){
 const g=engine.start(i),route=[];
 function move(step){
  if(!engine.advance(g,step))throw Error('invalid move '+i);
  route.push(step)
 }
 for(const target of [...g.runes,16]){
  const todo=[[g.pos,[]]],seen=new Set();
  let path;
  for(const [p,steps] of todo){
   if(p===target){path=steps;break}
   if(seen.has(p))continue;
   seen.add(p);
   for(const s of [1,-1,11,-11])if(g.floor.has(p+s)&&(p+s!==16||!g.runes.size))todo.push([p+s,[...steps,s]])
  }
  if(!path)throw Error('unreachable key or gate '+i);
  path.forEach(move)
 }
 const split=route.length;
 for(let j=0;g.phase==='boss'&&j<90;j++){
  const moves=[-11,1,-1,11].filter(s=>g.floor.has(g.pos+s)&&!g.danger.has(g.pos+s));
  const distance=s=>Math.hypot((g.pos+s)%11-5,Math.floor((g.pos+s)/11)-4);
  if(g.danger.size||!engine.inRange(g))move(moves.sort((a,b)=>distance(a)-distance(b))[0]);
  else move(0)
 }
 if(g.phase!=='won')throw Error('cannot win '+i);
 return {route,split}
}
module.exports=solveVault;
