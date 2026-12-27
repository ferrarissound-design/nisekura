'use strict';

// Fixed pools. The water and rock checks must never generate new chunks.
const Seepage=(()=>{
 const drops=Array.from({length:20},()=>({live:false,x:0,y:0,z:0,vy:0,bubble:false}));
 const pearl=[.78,1,.99],blue=[.36,.83,1],foam=[.62,.92,.92];
 let spawn=0,echo=0,drone=0,serial=0,enabled=true;
 function install(){
  const button=$('caveAudio');
  try{enabled=localStorage.getItem('jocraft.caveAudio')!=='off'}catch{}
  function label(){
   button.textContent='洞窟の環境音：'+(enabled?'ON':'OFF');
   button.setAttribute?.('aria-pressed',String(enabled))
  }
  label();
  button.onclick=()=>{
   enabled=!enabled;label();
   try{localStorage.setItem('jocraft.caveAudio',enabled?'on':'off')}catch{}
  }
 }
 function emit(p,wet){
  const a=serial++*2.39996,r=wet?1.2+serial%4:2+serial%7;
  const x=Math.floor(player.x+Math.sin(a)*r),z=Math.floor(player.z+Math.cos(a)*r);
  let y=Math.floor(player.y+1.5);
  if(wet){
   y-=serial%3;
   if(y<0||peek(x,y,z)!==10)return
  }else{
   // Pick a real exposed underside, not a point in open air or inside a wall.
   if(peek(x,y,z)!==0)return;
   const top=Math.min(y+20,H-1);
   do{y++}while(y<top&&peek(x,y,z)===0);
   const ceiling=peek(x,y,z);
   if(ceiling<=0||ceiling===10||PART[ceiling])return
  }
  p.x=x+.5;p.y=wet?y+.2:y-.18;p.z=z+.5;p.vy=wet?.85+(serial%5)*.12:0;p.live=true;p.bubble=wet
 }
 function tick(dt){
  if(photoMode||bench||SKYLAND)return;
  const underground=CAVES&&caveF>.4;
  pkX=1e9;
  const wet=peek(player.x,player.y+1.6,player.z)===10;
  const cap=qualityName==='low'?6:qualityName==='standard'?12:20;
  spawn-=dt;echo-=dt;drone-=dt;
  if(underground&&enabled&&drone<=0){
   sfx(RIVER&&player.y<22?'undergroundWater':'cavernAir');drone=3.5
  }
  for(let i=0;i<drops.length;i++){
   const p=drops[i];
   if(i>=cap||(!wet&&!underground)){p.live=false;continue}
   if(!p.live){
    if(spawn<=0){emit(p,wet);spawn=wet?.1:.21}
    continue
   }
   if(Math.abs(p.x-player.x)>11||Math.abs(p.z-player.z)>11||Math.abs(p.y-player.y)>24){p.live=false;continue}
   if(!p.bubble)p.vy=Math.max(-15,p.vy-dt*9.8);
   p.y+=p.vy*dt;
   const tile=peek(p.x,p.y,p.z);
   if(p.bubble?tile!==10:tile!==0){
    p.live=false;
    if(!p.bubble&&underground&&enabled&&tile>0&&echo<=0){
     sfx('caveDrip',p);echo=1.1+(serial%5)*.23
    }
   }
  }
 }
 function draw(a){
  if(isTitleOpen())return;
  for(let i=0;i<drops.length;i++){
   const p=drops[i];
   if(!p.live)continue;
   if(p.bubble){
    const x=p.x+.09*Math.sin(4*time+i);
    cuboid(a,x,p.y,p.z,.066,.068,.066,blue);
    cuboid(a,x+.012,p.y+.05,p.z-.008,.034,.025,.034,pearl)
   }else cuboid(a,p.x,p.y,p.z,.045,.075-p.vy*.006,.045,blue)
  }
  if(!RIVER||player.y>24)return;
  const stride=qualityName==='low'?4:2;
  for(let i=-12;i<=12;i+=stride){
   const z=Math.floor(player.z)+i+(time*1.05%stride),cell=Math.floor(z);
   if(cell<Understream.start||cell>=Understream.end)continue;
   const x=Understream.center(cell)+.5+Math.sin(cell*.27)*2;
   if(peek(x,13,z)===10&&peek(x,14,z)===0)cuboid(a,x,13.93,z,.09,.024,.38,foam)
  }
 }
 return {install,tick,draw,drops}
})();
