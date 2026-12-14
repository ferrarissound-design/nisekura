'use strict';

// North is -Z. Save the first position in each square, independent of map resolution.
const Atlas=(()=>{
 const area=(x,z,w)=>Math.floor(x*8/w)+8*Math.floor(z*8/w);
 const label=i=>'ABCDEFGH'[i%8]+(1+Math.floor(i/8));
 const nameOK=s=>typeof s==='string'&&s.length>0&&s.length<=16&&s.trim()===s&&!/[\u0000-\u001f\u007f]/.test(s);
 function valid(data,w,h){
  if(!data||!Array.isArray(data.areas)||!Array.isArray(data.pins)||data.areas.length>64||data.pins.length>8)return false;
  const seen=new Set(),names=new Set();
  const point=p=>p&&[p.x,p.y,p.z].every(Number.isFinite)&&p.x>=.3&&p.x<=w-.3&&p.z>=.3&&p.z<=w-.3&&p.y>=1&&p.y+1.8<h;
  for(const p of data.areas){
   if(!point(p))return false;
   const i=area(p.x,p.z,w);
   if(seen.has(i))return false;
   seen.add(i)
  }
  for(const p of data.pins){
   if(!point(p)||!seen.has(area(p.x,p.z,w))||!nameOK(p.name)||names.has(p.name))return false;
   names.add(p.name)
  }
  return true
 }
 // Sample the original height field only. No voxel chunks are loaded by the map.
 function row(ctx,z,n,w,sea,height,regions){
  const step=w/n;
  for(let x=0;x<n;x++){
   const X=Math.floor((x+.5)*step),Z=Math.floor((z+.5)*step),h=height(X,Z)-sea;
   const q=regions&&regions.zone(X,Z);
   ctx.fillStyle=h<-17?'#19577b':h<-6?'#277ca0':h<0?'#42acb8':h<3?'#e2d69b':
    h<10?'#92bf70':h<22?'#60a267':h<36?'#398466':h<55?'#376957':h<74?'#98876a':h<89?'#c8bba1':'#f5f6e5';
   if(q&&q.f>=.5&&h>=0)ctx.fillStyle=regions.sites[q.i].color;
   ctx.fillRect(x,z,1,1)
  }
 }
 function paint(ctx,base,w,areas,pins,player,yaw,selected,home){
  ctx.imageSmoothingEnabled=false;ctx.clearRect(0,0,512,512);
  ctx.drawImage(base,0,0,512,512);
  ctx.textAlign='center';ctx.font='bold 16px sans-serif';
  for(let i=0;i<64;i++){
   const x=i%8*64,z=Math.floor(i/8)*64;
   if(!areas.has(i)){ctx.fillStyle='rgba(8,27,42,.61)';ctx.fillRect(x,z,64,64)}
   ctx.lineWidth=1;ctx.strokeStyle='#e3ffff40';ctx.strokeRect(x+.5,z+.5,63,63);
   ctx.fillStyle='#efffffaa';ctx.fillText(label(i),x+15,z+17)
  }
  ctx.strokeStyle='#ffe690';ctx.lineWidth=4;
  ctx.strokeRect(selected%8*64+2,Math.floor(selected/8)*64+2,60,60);
  const scale=512/w;
  ctx.font='bold 28px sans-serif';ctx.lineWidth=4;ctx.strokeStyle='#112a36';
  for(const p of [home,...pins]){
   const x=p.x*scale,z=p.z*scale+9,t=p===home?'⌂':'★';
   ctx.fillStyle=p===home?'white':'#ffd54c';ctx.strokeText(t,x,z);ctx.fillText(t,x,z)
  }
  ctx.save();ctx.translate(player.x*scale,player.z*scale);ctx.rotate(-yaw);
  ctx.beginPath();ctx.moveTo(0,15);ctx.lineTo(10,-10);ctx.lineTo(0,-6);ctx.lineTo(-10,-10);ctx.closePath();
  ctx.strokeStyle='white';ctx.lineWidth=4;ctx.stroke();ctx.fillStyle='#e13c38';ctx.fill();ctx.restore()
 }
 return {area,label,nameOK,valid,row,paint}
})();
