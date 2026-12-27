'use strict';

// Only terrain 20 uses this channel. The surface and the distant mesh stay intact.
const Understream=(()=>{
 const start=900, end=1092, level=13;
 const center=z=>760+Math.round(6*Math.sin((z-start)/16)+3*Math.sin((z-start)/8));
 const bank=z=>center(z)+6;
 const milestones=[[8,'水脈の船着き場'],[56,'紫晶の橋'],[112,'光ゴケの泉'],[176,'水鏡の門']];
 const landmarkX=(i,z)=>i===2?center(z)-5:i===1?center(z):bank(z);
 function carve(data,cx,cz){
  const x0=cx*16,z0=cz*16;
  if(z0+15<start-3||z0>end+3||x0+15<736||x0>784)return false;
  let glow=false;
  for(let z=z0;z<z0+16;z++){
   const along=z-start,bridge=Math.abs(along-56)<=1||Math.abs(along-144)<=1;
   if(z<start-3||z>end+3)continue;
   const middle=center(z),radius=10+Math.round(1.8*Math.sin(along/12));
   for(let x=x0;x<x0+16;x++){
    const side=x-middle,d=Math.abs(side);
    if(d>radius+1)continue;
    const wall=d>radius||along<0||z>end;
    const roof=level+6+Math.floor(3*(1-d/radius)+1.6*Math.sin(along/7)+.6*Math.cos(x*2+z));
    const channel=d<=3,base=channel?level-3:level;
    for(let y=level-4;y<=roof+1;y++){
     let t=3;
     if(!wall&&y>base&&y<roof)t=y<=level?10:0;
     if(!wall&&y===base)t=channel?6:d===4?12:3;
     // The dock extends two blocks over the water. Both banks remain walkable.
     if(!wall&&Math.abs(along-8)<=2&&side>=2&&side<=7&&y===level)t=7;
     if(!wall&&Math.abs(along-8)===2&&side===2&&y>level&&y<=level+2)t=y===level+1?4:26;
     if(!wall&&Math.abs(along-112)<=3&&side>=-7&&side<=-4){
      if(y===level)t=10;
      if(y===level-1||y===level-2)t=29
     }
     if(!wall&&bridge&&d<=4&&y===level+1)t=7;
     if(!wall&&d===radius-1&&(along+side)%9===0&&y>level&&y<=level+2+(z%3))t=26+(z%3);
     if(!wall&&d===4&&along%9===0&&y===level+1)t=29;
     if(!wall&&along>=175&&along<=177&&side>=3&&side<=9&&y>level&&y<=level+5){
      if(y===level+5||side===3||side===9)t=y===level+4||side===6?38:36
     }
     if(t>=26)glow=true;
     data[y*256+(z&15)*16+(x&15)]=t
    }
   }
  }
  return glow
 }
 function flow(x,y,z){
  if(z<start||z>=end||y>level||y<level-2)return null;
  const dx=center(z+1)-center(z);
  return Math.abs(x-center(z))<=3?currents[dx+1]:null
 }
 const currents=[[-.45,.64],[0,.64],[.45,.64]];
 return {carve,flow,start,end,level,bank,center,milestones,landmarkX}
})();
