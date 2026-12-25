'use strict';

// Shared verbatim with the terrain worker. All distances are in world blocks.
function createRegions(pn,smooth,six=false,nine=false,twelve=false,quest=false,trail=false,meadow=false){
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
 if(nine)sites.push(
  {name:'巨木の森',x:2750,z:850,r:390,color:'#327352',view:48,eye:108,pitch:-.23},
  {name:'湿地帯',x:3350,z:1630,r:365,color:'#52aca1',view:38,eye:77,pitch:-.29},
  {name:'サバンナ',x:2770,z:2260,r:364,color:'#e8b452',view:55,eye:91,pitch:-.24}
 );
 if(twelve)sites.push(
  {name:'巨大キノコの森',x:615,z:1910,r:293,color:'#e46778',view:44,eye:93,pitch:-.18},
  {name:'水晶の洞窟',x:2020,z:1480,r:248,color:'#9c8afa',view:24,eye:77,pitch:-.07},
  {name:'天空の浮遊島',x:3480,z:730,r:250,color:'#89d9f5',view:64,eye:147,pitch:-.22}
 );
 // In the grassland world, keep the populated cores and shorten the outer slopes.
 if(meadow)for(const p of sites)p.r=Math.max(280,p.r*.8);
 // Settlement floors sit west of the landmarks. The sky village has a floating foundation.
 const villages=trail?[
  ['花見村',74,143,7,'桜ウサギ'],['砂丘村',76,134,6,'砂ラクダ'],['白銀村',100,139,12,'雪ペンギン'],
  ['火口村',111,133,3,'火山ヤギ'],['密林村',76,137,4,'森オウム'],['真珠村',65,138,128,'浜ガメ'],
  ['木霊村',76,132,7,'大角ジカ'],['水郷村',65,138,7,'沼カモ'],['夕陽村',71,135,132,'夕焼けキリン'],
  ['胞子村',73,133,128,'キノコリス'],['瑠璃村',89,142,36,'水晶ギツネ'],['雲上村',134,140,128,'空ヒツジ']
 ].map(([name,y,roof,wall,animal],i)=>({name,y,roof,wall,animal,i,x:sites[i].x-63,z:sites[i].z+28})):[];
 function square(q){return Math.max(Math.abs(q.u+63),Math.abs(q.v-28))}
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
  }else if(i===5){
   let shore=-100;
   for(const [x,z,r] of islands)shore=Math.max(shore,r-Math.hypot(u-x,v-z));
   shore+=3*pn(u/11,v/11);
   const lagoon=62.8+Math.max(-8,Math.min(6,shore*.36));
   const reef=54+24*pn(u/67,v/67)+4*pn(u/22,v/22);
   target=lagoon+(reef-lagoon)*smooth(108,161,d)
  }else if(i===6){
   target=76+smooth(48,123,d)*(18*pn(u/65,v/65)+5*pn(u/17,v/17))
  }else if(i===7){
   const channel=Math.abs(u+12*Math.sin(v/13));
   target=59+smooth(5,18,channel)*(4+6*pn(u/27,v/27)+2*pn(u/9,v/9))
  }else if(i===8){
   const rim=Math.hypot(u*.82,v+37)+5*pn(u/11,v/11);
   target=71+smooth(38,90,d)*10*pn(u/72,v/72)+
    7*(1-smooth(18,26,rim))+14*(1-smooth(13,17,rim))
   if(quest)target+=(71-target)*(1-smooth(23,38,Math.max(Math.abs(u-62),Math.abs(v-14)-23)))
  }else if(i===9){
   target=73+smooth(50,105,d)*(13*pn(u/42,v/42)+4*pn(u/13,v/13))
  }else if(i===10){
   const ridge=1-Math.abs(pn(u/68,v/66));
   target=70+smooth(35,76,d)*(8+35*ridge*ridge)*smooth(8,34,Math.abs(u)+Math.max(0,-v))
  }else{
   target=48+smooth(76,134,d)*(21+14*pn(u/47,v/47))
  }
  if(trail&&i!==11)target+=(villages[i].y-target)*(1-smooth(16,29,square(q)));
  return h+(target-h)*f
 }
 function lava(q){
  if(q.d<15+2*pn(q.u/5,q.v/5))return true;
  const vein=Math.sin(Math.atan2(q.v,q.u)*5+.6*pn(q.u/11,q.v/11)+q.d*.03);
  return q.d<108&&Math.abs(vein)<.34*(1-q.d/124)
 }
 function surface(q,h){
  if(!q||q.f<.5)return 0;
  if(trail&&square(q)<=16)return q.i===2?12:q.i===1||q.i===5?6:q.i===3||q.i===10?3:1;
  if(q.i===1)return h>63&&h<68&&q.d<42?1:6;
  if(q.i===2)return 12;
  if(q.i===3)return lava(q)?8:3;
  if(q.i===4)return h<64?6:1;
  if(q.i===5)return h<67?6:1;
  if(q.i===10)return 3;
  if(q.i===8&&h>75&&q.d<68)return h>=91?1:3;
  if(q.i>=6)return h<62?2:1;
  return 0
 }
 function plants(q,e,h){
  if(!q||q.f<.5)return;
  if(trail&&square(q)<=17){e.dens=e.shrub=e.gd=e.tl=e.fc=e.bare=0;return}
  if(quest&&q.i===8&&Math.abs(q.u-62)<26&&Math.abs(q.v-14)<50){
   e.dens=e.shrub=e.gd=e.tl=e.fc=e.bare=0;e.dry=1;e.lush=0
  }else if(q.i===0){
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
  }else if(q.i>=9){
   e.dens=q.i===9?.4*smooth(45,68,q.d):0;
   e.bare=e.shrub=e.gd=e.tl=e.fc=0
  }else if(q.i>=6){
   const edge=smooth(46,78,q.d);
   e.dens=edge*(q.i===6?.77:q.i===7?.22:.028);
   e.shrub=edge*.18;e.bare=e.fc=0;e.gd=.55;
   e.dry=q.i===8?1:0;e.lush=q.i===8?0:1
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
  if(q.i===8){
   if(t===1)return [.89,.66+.13*pn(x/17,z/17),.26];
   if(t===3)return [.72,.36,.19]
  }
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
 if(nine){
  const grove=sites[6],marsh=sites[7],plain=sites[8];
  // Tall, tapered crowns frame a walkable bridge with decks around both trunks.
  for(const [u,v,h] of [[-15,0,48],[15,0,46],[0,-29,59],[-32,-22,54],[32,-23,52],[-31,24,42],[32,23,49]]){
   const x=grove.x+u,z=grove.z+v;
   box(x-2,77,z-2,5,h,5,4);
   for(let k=0;k<4;k++){
    box(x-6+k,77+k,z-1,13-2*k,1,3,4);
    box(x-1,77+k,z-6+k,3,1,13-2*k,4)
   }
   for(let k=0;k<6;k++){
    const r=10-k,y=77+h-15+4*k;
    box(x-r,y,z-r+3,2*r+1,4,2*r-5,5);
    box(x-r+3,y,z-r,2*r-5,4,2*r+1,5)
   }
   box(x-2,86+h,z-2,5,3,5,5)
  }
  const X=grove.x,Z=grove.z;
  for(const x of [X-15,X+15]){
   for(const a of [-1,1]){
    box(x-6,97,Z+a*5-2,13,1,5,7);
    box(x+a*5-2,97,Z-2,5,1,5,7)
   }
  }
  box(X-8,97,Z-2,17,1,5,7);
  for(const a of [-1,1])box(X-8,98,Z+2*a,17,1,1,4);
  // A stilt pavilion, causeway and steps down into the shallows.
  const m=marsh.x,n=marsh.z;
  box(m-6,64,n-6,13,1,13,7);
  box(m-1,64,n+7,3,1,26,7);
  for(let i=1;i<=5;i++)box(m-1,64-i,n+32+i,3,1,1,7);
  for(const a of [-1,1]){
   for(let v=8;v<=32;v+=4)box(m+2*a,54,n+v,1,12,1,4);
   for(const b of [-1,1])box(m+5*a,54,n+5*b,1,16,1,4)
  }
  for(let i=0;i<5;i++)box(m-7+i,70+i,n-7+i,15-2*i,1,15-2*i,8);
  for(const [u,v] of [[-17,5],[18,-5],[-24,-15],[11,20],[-15,26],[0,-28],[30,20],[-34,14]]){
   const x=m+u,z=n+v;
   box(x,54,z,1,16,1,4);
   box(x-4,69,z-4,9,3,9,5);box(x-2,72,z-2,5,2,5,5);
   for(const a of [-1,1])for(const b of [-1,1])box(x+a*4,65,z+b*3,1,5,1,5)
  }
  // Forked branches supporting the broad, flat crowns of the grassland.
  for(const [u,v] of [[-12,11],[16,4],[-29,-9],[29,-18],[-26,23],[21,26],[2,-9],[-3,31]]){
   const x=plain.x+u,z=plain.z+v,h=5+Math.abs(u)%4;
   box(x,72,z,1,h,1,4);
   for(const a of [-1,1]){
    const y=72+h+a;
    for(let k=0;k<4;k++)box(x+k*a,y-2+k,z,1,2,1,4);
    box(x+3*a-4,y+3,z-3,9,1,7,5);box(x+3*a-3,y+4,z-2,7,1,5,5)
   }
  }
 }
 if(twelve){
  // Stepped octagons use three boxes per layer, shared with the far mesh.
  function disk(x,y,z,r,h,t){
   if(!r)return box(x,y,z,1,h,1,t);
   const cut=Math.ceil(r*.32);
   box(x-r,y,z-r+cut,2*r+1,h,2*(r-cut)+1,t);
   for(const dz of [-r,r-cut+1])box(x-r+cut,y,z+dz,2*(r-cut)+1,h,cut,t)
  }
  const grove=sites[9],cave=sites[10],sky=sites[11];
  const white=128,red=133,amber=134,blue=139,violet=142;
  for(const [u,v,h,r,t] of [[0,-8,22,11,red],[-18,6,14,8,amber],[17,9,13,7,red],[-29,-17,24,10,violet],[25,-22,18,9,amber],[-7,-34,16,7,red],[6,21,6,4,violet],[-11,26,5,4,red],[32,19,11,6,amber],[-32,23,10,6,red]]){
   const x=grove.x+u,z=grove.z+v,y=74+h,w=r>=8?2:1;
   box(x-w,74,z-w,2*w+1,h,2*w+1,white);
   disk(x,y-1,z,r-2,1,white);
   disk(x,y,z,r,2,t);disk(x,y+2,z,r-2,2,t);disk(x,y+4,z,r-4,1,t);
   for(const a of [-1,1]){
    box(x-1,y,z+r*a,2,2,1,white);
    box(x+r*a,y,z,1,2,2,white);
    if(r>=6)for(const b of [-1,1])box(x+a*(r-4),y+2,z+b*(r-3),2,2,2,white)
   }
  }
  // A walk-through rock vault with a skylight and two open ends.
  const cx=cave.x,cz=cave.z;
  for(let k=-5;k<=5;k++){
   const z=cz+k*4,span=13+Math.round(2*Math.cos(k*1.5)),top=90+Math.round(2*Math.sin(k*2));
   for(const a of [-1,1]){
    box(cx+(a>0?span:-26),71,z,27-span,top-70,4,3);
    for(let j=1;j<=3;j++)box(cx+(a>0?span-3*j:-span+3*j-2),top-8+2*j,z,3,10,4,3);
    box(cx+(a>0?18:-29),71,z,12,10-k%3,4,3)
   }
   if(Math.abs(k)>1)box(cx-9,top,z,19,9,4,3)
  }
  for(const a of [-1,1])for(let j=0;j<5;j++){
   const x=cx+a*(7+j%3),z=cz+16-j*8,h=5+(j*5+a+2)%9,t=(j+a+1)%2?blue:violet;
   box(x-1,71,z-1,3,h,3,t);box(x,71+h,z,1,2,1,white);
   box(x-2*a,71,z,1,h-2,1,t===blue?violet:blue);
   box(x-a,71,z+1,1,Math.ceil(h/2),1,blue);
   if(j!==2)box(x,85-j%3,z,1,9,1,t)
  }
  // Floating turf on tapered stone cores. The middle pair share a footbridge.
  for(const [u,v,y,r] of [[-15,0,132,12],[15,0,132,10],[1,-39,149,9],[-42,-22,144,7],[41,-28,122,11],[-7,27,117,6],[37,19,141,5]]){
   const x=sky.x+u,z=sky.z+v;
   disk(x,y,z,r,1,1);disk(x,y-3,z,r,3,2);
   for(let i=1;i<r;i+=2)disk(x,y-6-3*((i-1)/2),z,r-i,3,3);
   box(x,y+1,z,1,6,1,4);disk(x,y+5,z,3,2,5);disk(x,y+7,z,2,2,5)
  }
  box(sky.x-2,132,sky.z-1,7,1,3,7)
 }
 const castle=quest?{x:sites[8].x+64,z:sites[8].z-6}:null,treasures=[];
 if(quest){
  const {x:X,z:Z}=castle,stone=36,moss=37,roof=140,gold=135;
  function put(u,y,v,w,h,l,t){box(X+u,y,Z+v,w,h,l,t)}
  function treasure(u,v){put(u,72,v,1,1,1,34);treasures.push([X+u,72,Z+v])}
  // Gate opens south. Four hollow, inward-facing towers flank the courtyard.
  put(-16,71,-14,33,1,30,stone);
  put(-2,71,15,5,1,24,6);
  for(const a of [-1,1]){
   put(15*a,72,-12,1,8,25,stone);
   put(a<0?-15:3,72,12,13,8,1,stone);
   put(a*3,72,13,1,10,1,moss);
   for(let i=5;i<=11;i+=2)put(a*i,80,12,1,1,1,stone);
   for(const b of [-1,1]){
    const u=a*15,v=b*12;
    for(const c of [-1,1]){
     put(u-3,72,v+3*c,7,14,1,stone);
     put(u+3*c,72,v-2,1,14,5,stone)
    }
    put(u-2,72,v-2,5,12,5,0);
    put(u-3*a,72,v-1,1,4,3,0);
    put(u,80,v+3*b,1,3,1,9);
    for(let i=0;i<5;i++)put(u-4+i,86+2*i,v-4+i,9-2*i,2,9-2*i,roof);
    put(u,96,v,1,4,1,4);put(u+1,98,v,3,2,1,133)
   }
  }
  put(-3,78,12,7,4,1,stone);put(-1,79,13,3,2,1,133);put(0,80,14,1,1,1,gold);
  put(-15,72,-12,31,8,1,stone);
  // Great hall, throne and a concealed passage behind its back.
  put(-8,72,-11,17,16,1,stone);
  for(const a of [-1,1]){
   put(a*8,72,-10,1,16,12,stone);
   put(a<0?-8:3,72,1,6,16,1,stone);
   put(a*5,79,1,2,5,1,9)
  }
  put(-2,78,1,5,10,1,stone);
  for(let k=0;k<7;k++)put(-9+k,88+k,-12+k,19-2*k,1,15-2*k,roof);
  put(0,95,-5,1,6,1,4);put(1,98,-5,5,3,1,133);
  put(-1,72,-6,3,4,1,gold);put(-1,72,-5,3,1,2,133);
  put(-1,71,-3,3,1,19,133);
  // Fallen colonnade and broken arch on the approach.
  for(const a of [-1,1]){
   for(let j=0;j<4;j++){
    const u=a*9-1,v=30+5*j,h=[8,3,6,2][j]+a;
    put(u-1,71,v-1,4,1,4,stone);put(u,72,v,2,h,2,moss);
    if(h>4)put(u-1,72+h,v-1,4,1,4,stone)
   }
  }
  put(-9,79,30,7,1,2,stone);put(4,81,30,6,1,2,moss);
  put(-14,72,43,5,2,2,moss);put(5,72,38,3,1,2,stone);
  treasure(-16,13);treasure(0,-9);treasure(-11,42)
 }
 for(const {x,y,z,roof,wall,i} of villages){
  const put=(u,h,v,w,l,d,t)=>box(x+u,y+h,z+v,w,l,d,t);
  if(i===11)for(let k=0;k<6;k++)put(-16+k*2,-2-3*k,-16+k*2,33-4*k,3,33-4*k,k?3:1);
  put(-2,0,-10,5,1,25,7);put(-11,0,-1,23,1,3,7);
  for(const [u,v] of [[-10,-6],[10,-6],[0,-11]]){
   put(u-3,0,v-3,7,1,7,7);
   for(const a of [-1,1]){
    put(u+3*a,1,v-3,1,5,7,wall);
    put(u-3,1,v+3*a,7,5,1,wall);
    for(const b of [-1,1])put(u+3*a,1,v+3*b,1,5,1,4);
    put(u+2*a,2,v+3,1,2,1,9)
   }
   put(u,1,v+3,1,3,1,0);
   if(i===1||i===3||i===10){
    put(u-4,6,v-4,9,1,9,roof);
    for(const a of [-1,1])for(const b of [-1,1])put(u+a*3,7,v+b*3,1,2,1,135)
   }else if(i===9||i===2){
    put(u-4,6,v-4,9,2,9,roof);put(u-3,8,v-3,7,1,7,roof);put(u-1,9,v-1,3,1,3,128);
    for(const a of [-1,1])put(u+a*2,6,v+4,1,1,1,128)
   }else for(let k=0;k<5;k++)put(u-4+k,6+k,v-4,9-2*k,1,9,roof)
  }
  // The stall faces the arrival path. Its counter anchors the merchant.
  for(const a of [-1,1])for(const b of [-1,1])put(3*a,1,b*2,1,4,1,4);
  put(-2,1,1,5,1,1,7);
  for(let k=-3;k<=3;k++)put(k,5,-2,1,1,6,k%2?128:roof);
  for(const a of [-1,1]){
   put(a*7,1,9,1,4,1,4);
   put(a*7-1,5,8,3,1,3,roof);put(a*7,4,10,1,1,1,135)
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
 return {sites,zone,height,surface,plants,blossom,tint,boxes,build,castle,treasures,villages}
}
