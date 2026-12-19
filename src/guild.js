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
 const ranks=['見習い','銅級','銀級','金級'];
 // Item ids are 1-based and permanent. A purchase also equips the charm.
 const charms=[
  ['若葉の護符',2,'迷路で最初のトゲを1回防ぐ','#88e994','.......ggg/....gggwwg/...ggwwwpg/..gwwwpppg/.gwwpgppg./.gwpgpppg./.gpgpppg../..gppgg.../.gggg...../g.........'],
  ['泉のしずく',4,'守護者の部屋に入ると♥2回復','#65dafe','....pp..../....wp..../...wwpp.../..wwpppp../..wppppp../.wwppppbb./.wpppppbb./.pppppbbb./..ppbbbb../...bbbb...'],
  ['雷光の牙',6,'各戦で最初の光の威力が＋1','#ffcf57','......www./.....wwp../....wwpp../...wwpp.../..wwppppp./.wpppppb../....ppb.../...ppb..../..ppb...../.pb.......'],
  ['不死鳥の羽',9,'挑戦中に1回だけ♥2で復活','#ff8f81','.......ppp/.....ppwwp/....ppwwpp/...ppwwpp./..ppww.pp./.ppwwppp../.pww.pp.../.wwppp..../.wpp....../w.........']
 ].map(([name,price,effect,color,art],i)=>({id:i+1,bit:1<<i,rank:i,name,price,effect,color,art}));
 function validCharms(d){
  const s=d.guildCharms;
  if(!s||!Number.isInteger(s.owned)||s.owned<1||s.owned>15||
     !Number.isInteger(s.active)||s.active<0||s.active>4||
     (s.active&&!(s.owned&charms[s.active-1].bit)))return false;
  const reports=jobs.filter(j=>d.guild?.paid&j.bit).length;
  return charms.every(c=>!(s.owned&c.bit)||reports>=c.rank*2)
 }
 return {jobs,empty,ready,pending,valid,ranks,charms,validCharms}
})();
