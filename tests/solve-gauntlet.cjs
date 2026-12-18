module.exports=function solve(engine,trial,gear=0){
 const g=engine.gauntlet(trial,gear),route=[];
 while(g.phase==='boss'&&route.length<150){
  const moves=[-11,1,-1,11].filter(s=>g.floor.has(g.pos+s)&&!g.danger.has(g.pos+s));
  const distance=s=>Math.hypot((g.pos+s)%11-5,Math.floor((g.pos+s)/11)-4);
  const step=g.danger.size||!engine.inRange(g)?moves.sort((a,b)=>distance(a)-distance(b))[0]:0;
  if(!engine.advance(g,step))throw Error('blocked');
  route.push(step)
 }
 if(g.phase!=='won'||g.wave!==3||g.hp!==5)throw Error('unsafe route');
 return route
}
