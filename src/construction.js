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
 return {...plan,size:mirror?[w,h,d]:[d,h,w],cells:plan.cells.map(([x,y,z,t,...note])=>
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
function buildingPlan(kind){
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
function buildAhead(plan){
 const dir=facing4(),[dx,dz]=DIR4[dir];
 for(let i=0;i<dir;i++)plan=transformPlan(plan);
 const [w,h,d]=plan.size;
 const start=[Math.floor(player.x)-(w>>1)+dx*((w>>1)+3),Math.floor(player.y+.05),Math.floor(player.z)-(d>>1)+dz*((d>>1)+3)];
 const why=areaWhy({start,size:plan.size});
 if(why)return why;
 const [x,y,z]=start;
 const center={x:x+(w>>1),y,z:z+(d>>1)},size=[w>>1,d>>1,h];
 if(touchesSite(center,size)||park.some(q=>siteOverlap(center,size,q,[...parkExtent(q),parkSizes[q.type][2]])))return '施設と重ならない場所を選んでね';
 for(let i=x;i<x+w;i++)for(let k=z;k<z+d;k++){
  if(!roadFloor(i,y-1,k)||roadTiles.length&&Roads.at(roadTiles,i+.5,y,k+.5))return '平らな空き地で試してね';
  for(let j=y;j<y+h;j++)if(get(i,j,k))return '正面に '+w+'×'+d+' マスの空き地が必要です'
 }
 return runBulk('paste',7,start,plan)
}
