// Contract order and region indices are stable save identifiers.
const Guild=(()=>{
 const jobs=[
  ['桜と巨木を見に行って','庭師のサクラ','🌸',[0,6],null,2],
  ['砂漠の交易路を調べて','隊商のラキ','🧭',[1,8],null,2],
  ['南の海の航路を守って','船長のナギ','⚓',[4,5],5,4],
  ['火山の噴火を止めて','鍛冶師のエン','🔥',[2,3],3,4],
  ['霧の森に光を取り戻して','薬師のキノ','🍄',[7,9],9,4],
  ['天空の竜に挑んで','星読みのソラ','💎',[10,11],11,5]
 ].map(([name,client,icon,places,boss,reward],i)=>({
  name,client,icon,places,boss,reward,bit:1<<i,route:places.reduce((n,k)=>n|(1<<k),0)
 }));
 const empty=()=>({taken:0,paid:0,visits:0,hunts:0});
 const ready=(s,j)=>(s.visits&j.route)===j.route&&(j.boss===null||!!(s.hunts&j.bit));
 function pending(s){
  return jobs.reduce((mask,j)=>s.taken&j.bit?mask|j.route:mask,0)&~s.visits
 }
 function valid(d){
  const s=d.guild;
  if(!s||Array.isArray(s))return false;
  for(const key of ['taken','paid','visits','hunts']){
   const v=s[key];
   if(!Number.isInteger(v)||v<0||v>(key==='visits'?4095:63))return false
  }
  if(!s.taken||(s.paid&~s.taken)||(s.visits&~(d.regionStamps||0)))return false;
  for(const j of jobs){
   if(!(s.taken&j.bit)&&((s.visits&j.route)||(s.hunts&j.bit)))return false;
   if((s.hunts&j.bit)&&(j.boss===null||!(d.clearedVaults&(1<<j.boss))))return false;
   if((s.paid&j.bit)&&!ready(s,j))return false
  }
  return true
 }
 return {jobs,empty,ready,pending,valid}
})();
