'use strict';

// Shared verbatim with the terrain worker. All distances are in world blocks.
function createRegions(pn,smooth){
 const sites=[
  {name:'桜の里',x:1320,z:2060,r:333,color:'#f9a3c1',view:31},
  {name:'大砂漠',x:820,z:3180,r:490,color:'#f7c679',view:64},
  {name:'極寒地帯',x:1080,z:790,r:460,color:'#d7f6ff',view:58}
 ];
 function zone(x,z){
  for(let i=0;i<3;i++){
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
  }else{
   const ridge=1-Math.abs(pn(u/109+14,v/93+4));
   const peaks=94+56*ridge*ridge+15*pn(u/38,v/38);
   target=81+(peaks-81)*smooth(23,145,d+15*pn(u/33,v/33))
  }
  return h+(target-h)*f
 }
 function surface(q,h){
  if(!q||q.f<.5)return 0;
  if(q.i===1)return h>63&&h<68&&q.d<42?1:6;
  if(q.i===2)return 12;
  return 0
 }
 function plants(q,e,h){
  if(!q||q.f<.5)return;
  if(q.i===0){
   e.dens=smooth(31,46,q.d)*(.51+.23*pn(q.u/28,q.v/28));
   e.shrub*=smooth(27,42,q.d);e.bare=0;e.fc*=.5;
  }else if(q.i===1&&h>63&&h<68&&q.d<42){
   e.dens=.38;e.lush=1;e.dry=0;e.bare=0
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
 function build(x0,z0,write){
  if(!sites.some(p=>Math.abs(x0-p.x)<56&&Math.abs(z0-p.z)<56))return;
  for(const [x,y,z,X,Y,Z,t] of boxes){
   if(x>x0+15||X<x0||z>z0+15||Z<z0)continue;
   for(let u=Math.max(x,x0);u<=Math.min(X,x0+15);u++)
    for(let v=Math.max(z,z0);v<=Math.min(Z,z0+15);v++)
     for(let j=y;j<=Y;j++)write(u,j,v,t)
  }
 }
 return {sites,zone,height,surface,plants,blossom,tint,boxes,build}
}
