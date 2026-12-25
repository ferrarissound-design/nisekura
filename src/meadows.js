'use strict';

// The worker uses the same coordinates for height, tree cover and distant meshes.
const meadowPlots=[
 {name:'川辺の草原',x:1600,z:2352,yaw:0},
 {name:'火山のふもと',x:1820,z:1264,yaw:Math.PI},
 {name:'海を望む丘',x:3904,z:2720,yaw:Math.PI/2}
];
function meadowHeight(x,z){
 // Blend out relief around each 65×65 plot, including a margin for tree crowns.
 let blend=1;
 for(const p of meadowPlots){
  const d=Math.max(Math.abs(x-p.x),Math.abs(z-p.z));
  if(d<96)blend=Math.min(blend,smooth(48,96,d))
 }
 const edge=Math.min(x,z,W-1-x,W-1-z)-110+65*pn(x/240+3,z/240+1);
 const river=Math.min(Math.abs(x-2300+125*pn(z/390,1.5)),
  Math.abs(z-2440+115*pn(x/360,6.2)*smooth(45,220,Math.abs(x-1600))));
 const coast=smooth(-44,28,edge),bank=smooth(7,38,river);
 const ridge=smooth(.32,.62,pn(x/330+5.1,z/330+7.3))*smooth(32,125,edge)*smooth(36,100,river);
 const q=regions.zone(x,z);
 gLand=Math.min(2,edge/70);gMount=ridge*blend;gWL=SEA;gSheet=gSurf=gWF=0;
 const grove=smooth(.24,.41,pn(x/130+27,z/130+42));
 gOpen=1-blend*Math.max(grove,ridge,q?q.f:0);
 let h=SEA+6.5-24*(1-coast)-11*(1-bank);
 if(ridge)h+=ridge*(69+34*fbm(x/92,z/92,3));
 if(q)h=regions.height(q,h);
 const level=Math.floor(SEA+6.5+(h-SEA-6.5)*blend);
 return WON&&blend===1&&!(q&&q.d<90)?wonderH(x,z,level,gLand):level
}
