// Exhibit ids follow Angling.fish. Motion and food are local to an open tank.
const Aquarium=(()=>{
 const empty=()=>({ids:[],care:Angling.fish.map(()=>0),night:false});
 const copy=s=>({ids:s.ids.slice(),care:Angling.expand(s.care),night:s.night});
 function valid(s,book){
  if(!s||!book||typeof s.night!=='boolean'||!Array.isArray(s.ids)||s.ids.length>6||
     new Set(s.ids).size!==s.ids.length||!Array.isArray(s.care)||s.care.length!==book.sizes.length)return false;
  return s.ids.every(i=>Number.isInteger(i)&&i>=0&&i<book.sizes.length&&book.sizes[i]>0)&&
   s.care.every((n,i)=>Number.isInteger(n)&&n>=0&&n<=5&&(!n||book.sizes[i]>0))
 }
 function change(state,book,action,id){
  if(!book.sizes.some(Boolean))return null;
  const s=copy(state);
  if(action==='light')s.night=!s.night;
  else if(action==='feed'){
   if(!s.ids.length)return null;
   for(const i of s.ids)s.care[i]=Math.min(5,s.care[i]+1)
  }else if(action==='toggle'){
   if(s.ids.includes(id))s.ids.splice(s.ids.indexOf(id),1);
   else s.ids.push(id)
  }else return null;
  return valid(s,book)?s:null
 }
 return {empty,copy,valid,change}
})();

function createTank(canvas){
 const ctx=canvas.getContext('2d'),W=canvas.width,H=canvas.height;
 const sprites=Angling.fish.map(f=>{
  const c=document.createElement('canvas');c.width=19;c.height=13;drawCatch(c,f,true);return c
 });
 // Paint the soft halo once per cave species, not once per animated pixel column.
 const halos=Angling.fish.map(f=>{
  if(!f.cave)return null;
  const c=document.createElement('canvas');c.width=c.height=64;
  const pen=c.getContext('2d'),a=pen.createRadialGradient(32,32,0,32,32,32);
  a.addColorStop(0,f.fin+'a0');a.addColorStop(1,f.fin+'00');pen.fillStyle=a;pen.fillRect(0,0,64,64);
  return c
 });
 const residents=new Map();
 let clock=0,food=null;
 const clamp=(n,lo,hi)=>Math.min(hi,Math.max(lo,n));
 function feed(x,y){food={x:clamp(x,52,W-52),y:clamp(y,38,H-73),start:clock}}
 function paint(s,dt){
  clock+=dt;
  const night=s.night,t=clock;
  const rect=(x,y,w,h,c)=>{ctx.fillStyle=c;ctx.fillRect(Math.round(x),Math.round(y),w,h)};
  const water=ctx.createLinearGradient(0,0,0,H);
  water.addColorStop(0,night?'#463888':'#38c5ca');
  water.addColorStop(.48,night?'#192959':'#126895');
  water.addColorStop(1,night?'#090f32':'#082e52');
  rect(0,0,W,H,water);
  // Shafts break into moving ripples below the surface.
  for(let j=0;j<7;j++){
   const x=j*92+Math.sin(t*.55+j)*10;
   ctx.fillStyle='#caffff12';ctx.beginPath();ctx.moveTo(x,0);ctx.lineTo(x+23,0);
   ctx.lineTo(x-44,H);ctx.lineTo(x-104,H);ctx.fill()
  }
  for(let j=0;j<45;j++)rect((j*89+t*7)%W,1+j%5*3,4+j%21,2,'#d6ffff66');
  for(let j=0;j<35;j++){
   const x=j*18,h=22+Math.sin(j*.65)*15+Math.cos(j*.21)*19;
   rect(x,H-h-22,19,h+24,'#081e414d')
  }
  for(let x=0;x<W;x+=4){
   const y=H-24+Math.round(Math.sin(x/43)*5+Math.cos(x/18)*3);
   rect(x,y,4,40,night?'#5c5189':'#c79873');rect(x,y,4,6,night?'#9085b0':'#f1d19b');
   if(x%3===0)rect(x,y+7+(x*7)%16,4,3,'#41254b55')
  }
  for(const x of [18,47,132,W-122,W-58,W-21]){
   for(let k=0;k<5;k++)for(let j=0;j<8+(x+k*11)%15;j++){
    const sway=Math.sin(t*1.5+j*.26+x)*j*.36;
    rect(x+(k-2)*j*.33+sway,H-27-j*4,5,6,
     night?['#5267bb','#908be2','#2a4886'][k%3]:['#208483','#65dbac','#115d71'][k%3])
   }
  }
  for(const x of [64,101,W-95,W-44]){
   const y=H-23,h=18+x%31,c=night?'#ff7fb4':'#ff856f';
   rect(x,y-h,7,h,c);rect(x-11,y-h+9,28,5,c);rect(x-12,y-h-2,5,16,c);rect(x+14,y-h+2,5,11,c);
   rect(x,y-h-4,7,5,'#ffe0b1');rect(x-12,y-h-5,5,4,'#ffe0b1')
  }
  for(let j=0;j<25;j++){
   const y=H-28-(t*(12+j%5*3)+j*47)%(H-24);
   ctx.strokeStyle='#bcfbff66';ctx.beginPath();ctx.arc((j*137)%W+5*Math.sin(j+y*.08),y,1+j%4,0,Math.PI*2);ctx.stroke()
  }
  if(food&&t-food.start>4)food=null;
  if(food)for(let j=0;j<8;j++)rect(food.x+j*5-18,food.y+(t-food.start)*9+j%3*6,4,4,'#ffd384');
  for(const i of residents.keys())if(!s.ids.includes(i))residents.delete(i);
  s.ids.forEach((i,k)=>{
   const size=(i===0?2.1:i===11?5:3.1)+s.care[i]*.16;
   const speed=25+(i*7)%13;
   if(!residents.has(i))residents.set(i,{x:110+(k%3)*193,y:65+Math.floor(k/3)*93+(k%2)*24,vx:k%2?-speed:speed,vy:0});
   const b=residents.get(i);
   let vx=b.vx<0?-speed:speed,vy=10*Math.sin(t*.8+i*7)+(85+k%3*45-b.y)*.3;
   if(b.x<75)vx=speed;
   if(b.x>W-75)vx=-speed;
   if(food){
    vx=(food.x+Math.cos(k*2.4)*48-b.x)*1.8;
    vy=(food.y+Math.sin(k*2.4)*32+18-b.y)*1.8
   }
   for(const other of residents.values()){
    const dx=b.x-other.x,dy=b.y-other.y;
    if(other!==b&&Math.abs(dx)<72&&Math.abs(dy)<33)vy+=(dy>=0?1:-1)*(33-Math.abs(dy))*1.6
   }
   const ease=1-Math.exp(-dt*5);
   b.vx+=(clamp(vx,-150,150)-b.vx)*ease;b.vy+=(clamp(vy,-80,80)-b.vy)*ease;
   b.x=clamp(b.x+b.vx*dt,56,W-56);b.y=clamp(b.y+b.vy*dt,32,H-49);
   ctx.save();ctx.translate(b.x,b.y);ctx.scale(b.vx>0?-1:1,1);
   ctx.rotate(-b.vy*.003);ctx.imageSmoothingEnabled=false;
   const scale=size*(.9+.1*Math.min(1,Math.abs(b.vx)/12));
   if(night&&halos[i])ctx.drawImage(halos[i],-14*size,-9*size,28*size,18*size);
   // Adjacent pixel columns follow a wave that grows towards the tail.
   for(let col=0;col<19;col++){
    const bend=Math.sin(t*7+i-col*.46)*Math.max(0,col-6)*.33;
    ctx.drawImage(sprites[i],col,0,1,13,(col-8)*scale,-6*size+bend,scale+.3,13*size)
   }
   ctx.restore();
   if(food&&t-food.start<2){
    rect(b.x-6,b.y-26,5,4,'#ff8ba7');rect(b.x+1,b.y-26,5,4,'#ff8ba7');
    rect(b.x-5,b.y-23,10,4,'#ff8ba7');rect(b.x-2,b.y-19,4,3,'#ff8ba7')
   }
  })
 }
 return {paint,feed}
}
