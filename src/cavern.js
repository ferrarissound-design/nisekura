'use strict';

// Landmarks are visit records. Looking at the map never scans or generates terrain.
const Cavern=(()=>{
 const types={
  entrance:'洞窟の入口',hall:'巨大空洞',lake:'地底湖',crystal:'結晶洞窟',chest:'開けた宝箱',
  dock:'水脈の船着き場',bridge:'紫晶の橋',spring:'光ゴケの泉',gate:'水鏡の門'
 };
 const riverIds=['dock','bridge','spring','gate'];
 const limit=64;
 let selected=null;
 function validate(marks,tv,w,h){
  if(!(tv>=7)||!Array.isArray(marks)||marks.length>limit)return false;
  const keys=new Set();
  for(const m of marks){
   if(!Array.isArray(m)||m.length!==4)return false;
   const [type,x,y,z]=m;
   if(typeof type!=='string'||!Object.prototype.hasOwnProperty.call(types,type)||
      !Number.isInteger(x)||!Number.isInteger(y)||!Number.isInteger(z)||x<0||y<0||z<0||x>=w||y>=h||z>=w)return false;
   const i=riverIds.indexOf(type);
   if(i>=0&&(tv!==20||z!==Understream.start+Understream.milestones[i][0]||x!==Understream.landmarkX(i,z)||y!==14))return false;
   const key=m.join();
   if(keys.has(key))return false;
   keys.add(key)
  }
  return true
 }
 function record(type,x,y,z){
  if(!CAVES||!types[type]||!inside(x,y,z)||storageBlocked||dead||benchLock)return;
  const marks=trip.caveMarks??=[];
  const min=type==='chest'?1:type==='entrance'?12:32;
  if(marks.some(m=>m[0]===type&&Math.hypot(x-m[1],y-m[2],z-m[3])<min))return;
  if(marks.length===limit)marks.shift();
  marks.push([type,x,y,z]);dirty=true;
  if(type!=='chest')toast('地図に記録　'+types[type])
 }
 function visit(x,y,z,surface){
  if(surface<0||!inside(x,y,z))return;
  if(RIVER&&y>=10&&y<=21){
   for(let i=0;i<riverIds.length;i++){
    const mz=Understream.start+Understream.milestones[i][0],mx=Understream.landmarkX(i,mz);
    // The lit pool is also visible from the path on the opposite bank.
    const overlooksPool=i===2&&Math.hypot(x-Understream.bank(mz),z-mz)<5;
    if(overlooksPool||Math.hypot(x-mx,z-mz)<8){record(riverIds[i],mx,14,mz);return}
   }
  }
  if(y>surface-2)return;
  const cell=caveCells.get((x>>8)*64+(z>>8));
  if(!cell)return;
  for(const room of cell.chambers){
   const kind=room.kind==='cavern'?'hall':room.kind;
   if(!['lake','crystal','hall'].includes(kind))continue;
   for(const l of room.lobes){
    if(((x-l.x)/l.rx)**2+((y-l.y)/l.ry)**2+((z-l.z)/l.rz)**2>1.15)continue;
    record(kind,Math.floor(room.x),kind==='lake'?CAVE_LAKE_Y+1:Math.floor(room.y),Math.floor(room.z));return
   }
  }
 }
 function riverAim(){
  if(!RIVER||player.y>22||player.y<10||player.z<Understream.start||player.z>Understream.end+1||
     Math.abs(player.x-Understream.center(Math.floor(player.z)))>13)return null;
  const marks=trip.caveMarks;
  let i=1;
  while(i<3&&marks?.some(m=>m[0]===riverIds[i]))i++;
  const z=Understream.start+Understream.milestones[i][0];
  return {x:Understream.landmarkX(i,z)+.5,z:z+.5,label:['','紫晶の橋','泉','水鏡の門'][i]}
 }
 function markers(ctx,nearby,point,x,y,z){
  const marks=trip.caveMarks||[],list=$('caveMarks'),box=$('markBook');
  box.classList.toggle('hidden',!marks.length&&!RIVER);
  list.replaceChildren();
  const distance=m=>Math.hypot(m[1]-x,m[2]-y,m[3]-z);
  const sorted=marks.slice().sort((a,b)=>distance(a)-distance(b));
  if(!marks.includes(selected))selected=null;
  $('markTitle').textContent='発見地点　'+marks.length;
  $('riverHint').classList.toggle('hidden',!RIVER);
  const gateFound=marks.some(m=>m[0]==='gate');
  if(RIVER)$('riverHint').textContent=(!gateFound?'南へ川沿いに進もう。':'')+'水脈の名所 '+marks.filter(m=>riverIds.includes(m[0])).length+' / 4';
  $('gateTrial').classList.toggle('hidden',!gateFound);
  if(RIVER)$('gateTrial').textContent=templeCleared()?'水鏡の門から再挑戦':'水鏡の門から地下神殿へ';
  ctx.save();ctx.textAlign='center';ctx.textBaseline='middle';ctx.font='bold 18px sans-serif';
  for(let i=0;i<sorted.length;i++){
   const m=sorted[i],[type,a,h,b]=m,button=document.createElement('button');
   const [u,v]=point(a,b);
   if(nearby&&u>=12&&u<=540&&v>=12&&v<=300){
    ctx.fillStyle=selected===m?'#ffe492':'#f3c3ff';
    ctx.strokeStyle='#342946';ctx.lineWidth=3;
    ctx.beginPath();ctx.arc(u,v,13,0,Math.PI*2);ctx.fill();ctx.stroke();
    ctx.fillStyle='#261c39';ctx.fillText(String(i+1),u,v+1)
   }
   button.textContent=(i+1)+'　'+types[type]+'　'+Math.round(distance(m))+'m';
   button.setAttribute('aria-pressed',String(selected===m));
   button.onclick=()=>{selected=selected===m?null:m;caveChart(true);$('caveMarks').children[i]?.focus({preventScroll:true})};
   list.append(button)
  }
  ctx.restore();
  const hint=$('markHint');
  hint.textContent=marks.length?'地点を選ぶと周辺図に方向を表示します。':'';
  if(nearby&&selected){
   const [type,a,h,b]=selected,dx=a-x,dz=b-z;
   const direction=['北','北東','東','南東','南','南西','西','北西'][Math.round(compassBearing(dx,dz)/45)%8];
   hint.textContent=types[type]+'　'+(dx||dz?direction+'へ約'+Math.round(Math.hypot(dx,dz))+'マス':'この位置')+'　高さ '+h+'（直線方向）';
   if(Math.abs(dx)>11||Math.abs(dz)>6){
    const t=Math.min(254/Math.abs(dx),132/Math.abs(dz));
    ctx.save();ctx.translate(276+t*dx,156+t*dz);ctx.rotate(Math.atan2(dz,dx));
    ctx.beginPath();ctx.moveTo(14,0);ctx.lineTo(-10,-12);ctx.lineTo(-10,12);ctx.closePath();
    ctx.lineWidth=4;ctx.strokeStyle='#352244';ctx.stroke();ctx.fillStyle='#ffbfff';ctx.fill();ctx.restore()
   }
  }
 }
 return {validate,record,visit,markers,riverAim}
})();
