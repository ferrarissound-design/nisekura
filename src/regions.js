'use strict';

// Shared verbatim with the terrain worker. All distances are in world blocks.
function createRegions(pn,smooth,six=false){
 const sites=[
  {name:'桜の里',x:1320,z:2060,r:333,color:'#f9a3c1',view:31},
  {name:'大砂漠',x:820,z:3180,r:490,color:'#f7c679',view:64},
  {name:'極寒地帯',x:1080,z:790,r:460,color:'#d7f6ff',view:58}
 ];
 if(six)sites.push(
  {name:'火山',x:1820,z:860,r:305,color:'#e06339',view:82,eye:177,pitch:-.57},
  {name:'熱帯雨林',x:1810,z:3190,r:350,color:'#168560',view:42,eye:96,pitch:-.32},
  {name:'南国諸島',x:3220,z:3110,r:428,color:'#f8e2a1',view:51,eye:86,pitch:-.39}
 );
 // Relative centres and radii of the islands surrounding the lagoon.
 const islands=[[0,0,19],[-49,12,21],[42,-24,26],[-34,-59,30],[9,-101,29],[76,36,18],[-92,-21,25]];
 function zone(x,z){
  for(let i=0;i<sites.length;i++){
   const p=sites[i],u=x-p.x,v=z-p.z;
   if(Math.abs(u)>p.r+68||Math.abs(v)>p.r+68)continue;
   const d=Math.hypot(u,v),edge=p.r+60*pn(x/150+27,z/150+7);
   if(d<edge)return {i,u,v,d,f:1-smooth(edge-132,edge,d)}
  }
  return null
 }
 function height(q,h){
  const {i,u,v,d,f}=q;
  let target;
  if(i===0){
   const hills=9*pn(u/73+9,v/73+5)+3*pn(u/26,v/26);
   target=74+smooth(43,95,d)*hills
  }else if(i===1){
   // Asymmetric wind ripples around a spring, blending out into long dunes.
   const wind=u*.065+v*.043+3*pn(u/95,v/80);
   const ridge=Math.pow(.5+.5*Math.sin(wind),1.8);
   const dunes=72+19*ridge+6*pn(u/75,v/75)+2*Math.sin(wind*2.8);
   const shore=Math.hypot(u*.85,v*1.24)+4*pn(u/14,v/14);
   target=57+smooth(13,31,shore)*9;
   target+=(dunes-target)*smooth(32,73,shore)
  }else if(i===2){
   const ridge=1-Math.abs(pn(u/109+14,v/93+4));
   const peaks=94+56*ridge*ridge+15*pn(u/38,v/38);
   target=81+(peaks-81)*smooth(23,145,d+15*pn(u/33,v/33))
  }else if(i===3){
   const radius=d+5*pn(u/14,v/14)*smooth(11,38,d);
   const cone=137-64*smooth(22,147,radius)+6*pn(u/19,v/19);
   target=119+(cone-119)*smooth(14,25,radius)
  }else if(i===4){
   const bank=Math.abs(u-30-9*Math.sin(v/26)-5*pn(u/32,v/32));
   const hills=17*pn(u/71,v/71)+6*pn(u/22,v/22);
   target=57+smooth(4,14,bank)*(16+hills*smooth(38,106,d));
   if(d<24)target=73+(target-73)*smooth(18,24,d)
  }else{
   let shore=-100;
   for(const [x,z,r] of islands)shore=Math.max(shore,r-Math.hypot(u-x,v-z));
   shore+=3*pn(u/11,v/11);
   const lagoon=62.8+Math.max(-8,Math.min(6,shore*.36));
   const reef=54+24*pn(u/67,v/67)+4*pn(u/22,v/22);
   target=lagoon+(reef-lagoon)*smooth(108,161,d)
  }
  return h+(target-h)*f
 }
 function lava(q){
  if(q.d<15+2*pn(q.u/5,q.v/5))return true;
  const vein=Math.sin(Math.atan2(q.v,q.u)*5+.6*pn(q.u/11,q.v/11)+q.d*.03);
  return q.d<108&&Math.abs(vein)<.34*(1-q.d/124)
 }
 function surface(q,h){
  if(!q||q.f<.5)return 0;
  if(q.i===1)return h>63&&h<68&&q.d<42?1:6;
  if(q.i===2)return 12;
  if(q.i===3)return lava(q)?8:3;
  if(q.i===4)return h<64?6:1;
  if(q.i===5)return h<67?6:1;
  return 0
 }
 function plants(q,e,h){
  if(!q||q.f<.5)return;
  if(q.i===0){
   e.dens=smooth(31,46,q.d)*(.51+.23*pn(q.u/28,q.v/28));
   e.shrub*=smooth(27,42,q.d);e.bare=0;e.fc*=.5;
  }else if(q.i===1&&h>63&&h<68&&q.d<42){
   e.dens=.38;e.lush=1;e.dry=0;e.bare=0
  }else if(q.i===4&&h>=64){
   const opening=Math.abs(q.u)<11&&q.v>0&&q.v<53;
   e.dens=opening?0:.94*smooth(16,25,q.d);e.lush=1;e.dry=e.bare=0;
   e.shrub=opening||q.d<17?0:.32;e.tl=.9;e.gd=.9
  }else if(q.i===5&&h>=67){
   e.dens=.1;e.shrub=.18;e.lush=1;e.bare=e.dry=0
  }else e.dens=e.gd=e.shrub=e.tl=e.fc=0
 }
 function blossom(x,z){
  const q=zone(x,z);
  if(!q||q.i!==0||q.f<.5)return null;
  const v=pn(x/6,z/6);
  return [1,.41+.25*v,.76+.21*v]
 }
 // The frozen pool is solid snow with a blue surface, not a liquid or a new block ID.
 function tint(x,z,t,base){
  const q=zone(x,z);
  if(!q||q.f<.5)return base;
  if(q.i===3){
   if(t===8)return [1,.32+.27*pn(x/4,z/4),.025];
   if(t===3)return [.24,.21,.23]
  }
  if(q.i===5&&t===6)return [1,.96,.8];
  if(t===6&&q.i===1)return [.98,.73+.06*pn(x/24,z/24),.38];
  if(t===12&&q.i===2&&q.d<36){
   const v=pn(x/6,z/6);
   if(q.d<15+v*3)return [.26+.13*v,.75+.1*v,.96];
   if(q.d<32)return [.65+.16*v,.86+.06*v,1]
  }
  return base
 }
 // Inclusive boxes shared by the solid voxel pass and distant silhouettes.
 const boxes=[];
 function box(x,y,z,w,h,l,t){boxes.push([x,y,z,x+w-1,y+h-1,z+l-1,t])}
 const {x:X,z:Z}=sites[0];
 box(X-1,74,Z-16,3,1,47,6);
 box(X-19,74,Z-1,39,1,3,6);
 for(const [dx,dz] of [[-14,-9],[14,-9],[-14,10],[14,10],[0,-19]]){
  const x=X+dx,z=Z+dz;
  box(x-4,74,z-3,9,1,7,7);
  for(const k of [-1,1]){
   box(x+4*k,75,z-3,1,4,7,7);
   box(x+4*k,76,z-1,1,2,3,9);
   box(x-4,75,z+3*k,9,4,1,7);
   for(const j of [-1,1]){
    box(x+4*j,75,z+3*k,1,4,1,4);
    box(x+(j===1?2:-3),76,z+3*k,2,2,1,9)
   }
   box(x,75,z+3*k,1,3,1,0)
  }
  for(let i=0;i<5;i++)box(x-5,79+i,z-4+i,11,1,9-i*2,8);
  box(x-6,84,z,13,1,1,4)
 }
 for(const u of [-6,6])for(const v of [-10,1,12,22]){
  const x=X+u,z=Z+v;
  box(x,75,z,1,6,1,4);
  box(x-3,79,z-2,7,2,5,5);box(x-2,79,z-3,5,2,7,5);
  box(x-2,81,z-2,5,1,5,5);box(x-1,82,z-1,3,1,3,5)
 }
 // Blue-white snow pinnacles along the glacial valley.
 const ice=sites[2];
 for(let i=0;i<22;i++){
  const a=i*2.4,r=18+13*Math.abs(Math.sin(i*5)),x=ice.x+Math.round(Math.sin(a)*r),z=ice.z+Math.round(Math.cos(a)*r);
  if(z>ice.z&&Math.abs(x-ice.x)<10)continue;
  const h=4+Math.floor(12*Math.abs(Math.cos(i*7)));
  const base=82;
  box(x-2,base,z-2,5,Math.ceil(h*.35),5,12);
  box(x-1,base,z-1,3,h,3,12);
  box(x,base+h,z,1,3,1,12);
  box(x-3,base,z,2,Math.ceil(h*.6),2,12);
  box(x-3,base+Math.ceil(h*.6),z,1,2,1,12)
 }
 if(six){
  const forest=sites[4],sea=sites[5];
  const ground=(p,u,v)=>Math.floor(height({i:p===forest?4:5,u,v,d:Math.hypot(u,v),f:1},0));
  // Stepped stone shrine and gate in a clearing.
  for(let k=0;k<8;k++)box(forest.x-12+k,74+k,forest.z-12+k,25-2*k,1,25-2*k,36);
  for(let k=0;k<8;k++)box(forest.x-2,74+k,forest.z+13-k,5,1,1,37);
  for(const x of [-4,3])for(const z of [-4,3])box(forest.x+x,82,forest.z+z,2,5,2,37);
  box(forest.x-5,87,forest.z-5,11,1,11,36);
  box(forest.x-4,88,forest.z-4,9,1,9,37);
  // Giant emergent trees with hanging strands of leaves.
  for(const [u,v,h] of [[-19,8,26],[17,3,25],[-9,-23,31],[-23,28,24],[-35,-7,27],[29,-32,32]]){
   const x=forest.x+u,z=forest.z+v,y=ground(forest,u,v)+1;
   box(x-1,y,z-1,3,h,3,4);
   box(x-7,y+h-3,z-5,15,4,11,5);box(x-5,y+h-3,z-7,11,4,15,5);
   box(x-5,y+h+1,z-4,11,2,9,5);
   for(let k=0;k<6;k++){
    const len=4+(h+k*3)%10;
    box(x+(k%2?6:-6),y+h-3-len,z-4+Math.floor(k/2)*4,1,len,1,5)
   }
  }
  for(const [u,v] of [[-9,6],[6,9],[10,-6],[-47,20],[-40,11],[43,-9],[54,-20],[-29,-43],[1,-87],[73,29],[-81,-18]]){
   const x=sea.x+u,z=sea.z+v,y=ground(sea,u,v)+1,h=7+Math.abs(u)%5;
   box(x,y,z,1,h-3,1,4);box(x+1,y+h-3,z,1,4,1,4);
   for(const [a,b] of [[1,0],[-1,0],[0,1],[0,-1],[1,1],[-1,1],[1,-1],[-1,-1]]){
    for(let k=1;k<=(a*b?3:5);k++)box(x+1+a*k,y+h+1-Math.floor(k*k/10),z+b*k,1,1,1,5)
   }
   box(x+1,y+h+1,z,1,2,1,5)
  }
 }
 function build(x0,z0,write){
  if(!sites.some(p=>Math.abs(x0-p.x)<128&&Math.abs(z0-p.z)<128))return;
  for(const [x,y,z,X,Y,Z,t] of boxes){
   if(x>x0+15||X<x0||z>z0+15||Z<z0)continue;
   for(let u=Math.max(x,x0);u<=Math.min(X,x0+15);u++)
    for(let v=Math.max(z,z0);v<=Math.min(Z,z0+15);v++)
     for(let j=y;j<=Y;j++)write(u,j,v,t)
  }
 }
 return {sites,zone,height,surface,plants,blossom,tint,boxes,build}
}
