// Turn +Z toward +X, or reflect across the local YZ plane.
function transformPlan(plan, mirror=false){
 const [w,h,d]=plan.size;
 const dir=a=>mirror?(4-a)&3:(a+1)&3;
 function orient(t){
  if(isDoor(t)){
   const n=t-B_DOOR;
   return B_DOOR+((n&19)^(mirror?16:0))+4*dir((n>>2)&3)
  }
  if(PART[t]===1)return t-stairDir(t)+dir(stairDir(t));
  if(PART[t]===2)return mirror?t:2*B_WINDOW+1-t;
  if(isTorch(t)&&t!==TORCH)return TORCH+1+dir(t-TORCH-1);
  if(t>=CHAIR&&t<RAIL||t>=SIGN&&t<RUG||isPiston(t))return (t&~3)+dir(t&3);
  return t
 }
 const stops=plan.stops?.map(([x,y,z,line])=>[mirror?w-1-x:z,y,mirror?z:w-1-x,line]);
 return {...plan,...(stops?{stops}:{}),size:mirror?[w,h,d]:[d,h,w],cells:plan.cells.map(([x,y,z,t,...note])=>
  [mirror?w-1-x:z,y,mirror?z:w-1-x,orient(t),...note])}
}
function repeatPlan(plan,n,preview=false){
 if(n===1)return plan;
 const [w,h,d]=plan.size;
 if(w*n>32||w*h*d*n>bulkLimit)return null;
 if(preview)return {size:[w*n,h,d]};
 const cells=[];
 for(let i=0;i<n;i++)for(const [x,y,z,t,note] of plan.cells)cells.push([x+w*i,y,z,t,note]);
 return {size:[w*n,h,d],cells}
}
// A glasshouse and a walk-through stable share a framed, pitched roof.
function farmBuilding(stable){
 const w=stable?11:7,d=stable?13:11,mid=w>>1;
 const cells=[],put=(...cell)=>cells.push(cell);
 for(let x=0;x<w;x++)for(let z=0;z<d;z++){
  const side=x===0||x===w-1,end=z===0||z===d-1;
  const span=Math.abs(mid-x),peak=4+mid-span;
  const rib=end||z%(stable?4:5)===0;
  put(x,0,z,stable?7:span===mid?8:13);
  if(side||end)for(let y=1;y<peak;y++){
   if(end&&span<=(stable?1:0)&&y<=(stable?3:2)){
    if(!stable)put(x,y,z,B_DOOR+y-1+(z?8:0));
    continue
   }
   const frame=side&&rib||end&&(span===(stable?2:1)&&y<=4||y===4);
   const panel=stable?(y===2&&!end||end&&span===0&&y===6?9:PAINT+5):9;
   put(x,y,z,frame?stable?PAINT:4:panel)
  }
  put(x,peak,z,stable?PAINT+2:rib||!span?PAINT+10:9)
 }
 if(stable){
  for(const x of [3,7])for(const z of [2,3,6,9,10])put(x,1,z,FENCE+1);
  for(const x of [1,2,8,9])put(x,1,6,FENCE);
  for(const x of [1,9])for(const z of [2,10])put(x,1,z,PAINT+7)
 }else{
  for(const x of [1,5])for(let z=2;z<=8;z++){
   put(x,1,z,8);put(x,2,z,z%2?16:POT)
  }
 }
 return {size:[w,5+mid,d],cells}
}
// The rail runs straight through both ends of the platform at ground level.
function stationPlan(){
 const cells=[],put=(...cell)=>cells.push(cell);
 for(let x=0;x<15;x++)for(let z=0;z<9;z++){
  put(x,0,z,z===5?RAIL:z===4||z===6?PAINT+7:PAINT+1);
  if((x===1||x===13)&&(z===1||z===7))for(let y=1;y<=3;y++)put(x,y,z,PAINT+3);
  put(x,4,z,!z||z===8?PAINT+10:z===5?9:PAINT)
 }
 for(const x of [2,3,4,10,11,12])put(x,1,2,SOFA);
 for(const x of [2,12])put(x,1,7,POT);
 for(let x=5;x<=9;x++)put(x,5,0,PAINT+12);
 put(7,6,0,PAINT+7);
 put(7,3,0,SIGN,'駅 ・ のりば');
 return {size:[15,7,9],cells,stops:[[7,0,5,0]]}
}
function cityBuilding(kind){
 const tower=kind==='tower',mall=kind==='mall';
 const w=tower?11:mall?15:13,d=11,mid=w>>1,floors=tower?7:2,roof=floors*4;
 const cells=new Map(),put=(x,y,z,t,note)=>cells.set(x+32*z+1024*y,note?[x,y,z,t,note]:[x,y,z,t]);
 const trim=PAINT+(tower?3:mall?6:10);
 for(let f=0;f<floors;f++){
  const y=4*f;
  for(let x=0;x<w;x++)for(let z=0;z<d;z++){
   const side=x===0||x===w-1,end=z===0||z===d-1;
   if(!(f&&x===w-2&&z>=3&&z<=5))put(x,y,z,side||end?trim:tower?7:PAINT+1);
   if(side||end)for(let j=1;j<=3;j++){
    const pillar=side&&end||(side?z:x)%4===0;
    put(x,y+j,z,pillar||j===3&&!tower?PAINT:tower?STAINED+11:mall?9:j===2?STAINED+10:PAINT)
   }
   if(f===0)put(x,roof,z,side||end?trim:PAINT)
  }
  if(f+1<floors)for(let i=0;i<4;i++)put(w-2,y+1+i,2+i,B_STAIR_S);
  if(tower){
   put(2,y+1,7,BED);put(2,y+1,8,PILLOW);
   put(1,y+1,2,SHELF+1);put(3,y+1,3,SOFA);put(3,y+1,4,TABLE);
   put(7,y+1,8,POT);put(8,y+2,1,SIGN,(f+1)+'階');
   for(let x=4;x<=6;x++)put(x,y+1,9,RUG+(f%2?10:11))
  }else if(mall){
   for(const x of [2,5,9]){
    if(!f){put(x,1,3,MARKET);put(x,1,8,SHELF)}
    else{put(x,5,3,CHAIR);put(x,5,4,TABLE);put(x,5,5,CHAIR+2)}
   }
   if(f){put(2,5,8,STOVE);put(4,5,8,COUNTER);put(6,5,8,COUNTER)}
   for(let x=1;x<w-1;x++)put(x,y+3,0,x%2?PAINT:trim)
  }else if(!f){
   for(let x=2;x<=4;x++)put(x,1,4,TABLE);
   put(3,2,4,SIGN,'受付');put(9,1,8,POT);
   for(const x of [2,3,4,5])put(x,1,7,SOFA+2)
  }else{
   for(const x of [2,4,6,8]){
    put(x,5,6,BED);put(x,5,7,PILLOW);put(x,5,8,SHELF)
   }
   put(2,5,2,POT)
  }
 }
 put(mid,1,0,B_DOOR);put(mid,2,0,B_DOOR+1);
 if(tower){
  for(let x=3;x<=7;x++)for(let z=3;z<=7;z++)put(x,roof+1,z,PAINT+2);
  put(mid,roof+2,5,PAINT+7)
 }else if(mall){
  for(let x=mid-3;x<=mid+3;x++)put(x,roof+1,0,x%2?PAINT+6:PAINT+7);
  put(mid,3,0,SIGN,'ショップ ・ 2階 食堂')
 }else{
  // A turquoise cross on the hospital roof.
  for(let x=mid-1;x<=mid+1;x++)for(let j=1;j<=3;j++)put(x,roof+j,0,j===2||x===mid?trim:PAINT);
  put(mid,3,0,SIGN,'病院 ・ 2階 病室')
 }
 return {size:[w,roof+(tower?3:mall?2:4),d],cells:[...cells.values()]}
}
function buildingPlan(kind){
 if(kind==='station')return stationPlan();
 if(kind==='hospital'||kind==='mall'||kind==='tower')return cityBuilding(kind);
 if(kind==='stable'||kind==='glasshouse')return farmBuilding(kind==='stable');
 const hotel=kind==='hotel',school=kind==='school',castle=kind==='castle';
 const w=castle?15:school?13:hotel?11:9,d=castle?13:9,mid=w>>1;
 const floors=hotel?3:school||castle?2:1,roof=4*floors;
 const cells=new Map();
 const put=(x,y,z,t)=>cells.set(x+32*z+1024*y,[x,y,z,t]);
 for(let f=0;f<floors;f++){
  const y=f*4;
  for(let x=0;x<w;x++)for(let z=0;z<d;z++){
   const edgeX=!x||x===w-1,edgeZ=!z||z===d-1;
   if(!(f&&x===w-2&&z>=3&&z<=5))put(x,y,z,castle?36:7);
   if(edgeX||edgeZ)for(let i=1;i<=3;i++){
    const frame=edgeX&&edgeZ||i===3;
    const window=i===2&&(edgeX?z:x)%3!==0;
    put(x,y+i,z,frame?(castle?3:school?8:4):window?9:castle?36:hotel?PAINT:school?13:7)
   }
   if(f===floors-1)put(x,roof,z,castle?3:school?PAINT+12:hotel?PAINT+10:8)
  }
  if(f+1<floors)for(let i=0;i<4;i++)put(w-2,y+1+i,2+i,B_STAIR_W);
  if(school){
   for(const x of [2,4,6,8])for(const z of [2,5]){
    put(x,y+1,z,CHAIR+2);put(x,y+1,z+1,TABLE)
   }
   for(let x=4;x<=8;x++)put(x,y+2,d-1,PAINT+9)
  }else if(castle){
   for(const x of [3,w-4])for(const z of [3,d-4])for(let j=1;j<=3;j++)put(x,y+j,z,13);
   put(mid,y+1,d-3,SOFA)
  }else{
   for(const x of hotel?[1,3]:[1]){put(x,y+1,4,BED);put(x,y+1,5,PILLOW)}
   put(mid,y+1,d-3,TABLE);put(mid+1,y+1,d-3,CHAIR+1);put(1,y+1,1,SHELF+2)
  }
 }
 put(mid,1,0,B_DOOR);put(mid,2,0,B_DOOR+1);
 if(castle){
  for(let x=0;x<w;x+=2)for(const z of [0,d-1])put(x,roof+1,z,36);
  for(let z=2;z<d-1;z+=2)for(const x of [0,w-1])put(x,roof+1,z,36);
  for(const x of [1,w-2])for(const z of [1,d-2]){
   for(let a=-1;a<=1;a++)for(let b=-1;b<=1;b++)put(x+a,roof+1,z+b,36);
   put(x,roof+2,z,PAINT+12);put(x,roof+3,z,PAINT+5)
  }
 }else if(school){
  for(let x=mid-1;x<=mid+1;x++)put(x,roof+1,0,x===mid?PAINT+7:8);
  put(mid,roof+2,0,8)
 }else if(hotel){
  for(let x=1;x<w-1;x++)put(x,roof+1,0,STAINED+11)
 }else{
  for(let j=1;j<=mid;j++)for(let z=0;z<d;z++)for(let x=j;x<w-j;x++)put(x,roof+j,z,8)
 }
 return {size:[w,roof+(castle?4:school?3:hotel?2:mid+1),d],cells:[...cells.values()]}
}
// Preserve the clipboard and reject obstructions even inside rooms.
function buildingSite(plan){
 const dir=facing4(),[dx,dz]=DIR4[dir];
 for(let i=0;i<dir;i++)plan=transformPlan(plan);
 const [w,h,d]=plan.size;
 const start=[Math.floor(player.x)-(w>>1)+dx*((w>>1)+3),Math.floor(player.y+.05),Math.floor(player.z)-(d>>1)+dz*((d>>1)+3)];
 const why=areaWhy({start,size:plan.size});
 if(why)return {error:why};
 const [x,y,z]=start;
 const center={x:x+(w>>1),y,z:z+(d>>1)},size=[w>>1,d>>1,h];
 if(touchesFacility(center,size))return {error:'施設と重ならない場所を選んでね'};
 for(let i=x;i<x+w;i++)for(let k=z;k<z+d;k++){
  if(!roadFloor(i,y-1,k)||roadTiles.length&&Roads.at(roadTiles,i+.5,y,k+.5))return {error:'平らな空き地で試してね'};
  for(let j=y;j<y+h;j++)if(get(i,j,k))return {error:'正面に '+w+'×'+d+' マスの空き地が必要です'}
 }
 return {start,plan}
}
function buildAhead(plan){
 const site=buildingSite(plan);
 return site.error||runBulk('paste',7,site.start,site.plan)
}
const buildingNames={house:'家',hotel:'ホテル',school:'学校',castle:'お城',glasshouse:'花の温室',stable:'馬小屋',hospital:'病院',station:'駅',mall:'商業施設',tower:'タワーマンション'};
function surveyBuildings(){
 if(!creative||cart||riding)return 'クリエイティブで乗り物を降りて使ってね';
 const fits=[];
 for(const [kind,name] of Object.entries(buildingNames)){
  if(!buildingSite(buildingPlan(kind)).error)fits.push(name)
 }
 return fits.length?'空き地に収まる建物　'+fits.join('・'):'正面の地面と障害物を確認してね'
}
