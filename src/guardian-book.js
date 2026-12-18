// The book reads world progress. Only the chosen title needs its own save field.
const GuardianBook=(()=>{
 const count=bits=>(bits||0).toString(2).split('1').length-1;
 function badges(state){
  const visits=count(state.regionStamps),wins=count(state.clearedVaults);
  const relics=count(state.relics?.mask);
  return [
   ['trail','旅の第一歩','地方を訪れる',visits,1],
   ['map','大陸の旅人','地方を訪れる',visits,12],
   ['light','光の使い手','地方の守護者を倒す',wins,1],
   ['six','六星の騎士','地方の守護者を倒す',wins,6],
   ['crystal','水晶の導き手','地方の守護者を倒す',wins,12],
   ['crown','星冠の勇者','星冠の王を倒す',state.skyCrowned?1:0,1],
   ['gate','連戦の覇者','4連戦の門を攻略する',relics,1],
   ['legend','伝説の継承者','伝説の装備を集める',relics,3]
  ].map(([id,title,task,n,goal])=>({id,title,task,n:Math.min(n,goal),goal,earned:n>=goal}))
 }
 function title(state,id){return badges(state).find(b=>b.id===id&&b.earned)?.title}
 function entries(state){
  return Array.from({length:13},(_,i)=>({
   known:i===12?state.clearedVaults===4095:!!(state.regionStamps&(1<<i)),
   won:i===12?!!state.skyCrowned:!!(state.clearedVaults&(1<<i))
  }))
 }
 // Demonstrate a real warning on an isolated arena, including its escape rule.
 function preview(i,turn=0){
  const g=Dungeons.start(i);
  g.runes.clear();Dungeons.enterArena(g);g.turn=turn*2;g.pos=[93,91,95,81,83,90,96,94,92,84,80,93][turn%12];
  Dungeons.advance(g,-11);
  return g
 }
 return {badges,title,entries,preview}
})();
