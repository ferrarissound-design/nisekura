// Optional records are scoped to the active world. Only save populated pages.
function tripSnapshot(){
 const copy={...trip};
 if(!activeCaveRoute())delete copy.route;
 if(!copy.railStops?.length)delete copy.railStops;
 return Object.keys(copy).length?{expedition:JSON.parse(JSON.stringify(copy))}:{}
}
function validTrip(t,d,slots,w,h,trail,blocks){
 const object=x=>!!x&&typeof x==='object'&&!Array.isArray(x);
 const int=(v,max)=>Number.isSafeInteger(v)&&v>=0&&v<=max;
 const ids=(a,max,ok)=>Array.isArray(a)&&a.length<=max&&new Set(a).size===a.length&&a.every(ok);
 if(!object(t))return false;
 for(const key of Object.keys(t)){
  const v=t[key];
  switch(key){
   case 'stars':case 'recent':
    if(!ids(v,key==='recent'?12:slots.length,id=>id!==STAR_TILE&&slots.includes(id)))return false;
    break;
   case 'parcel':
    if(!trail||!object(v)||!int(v.done,4095)||!(v.from===-1||int(v.from,11)&&!(v.done&(1<<v.from))))return false;
    break;
   case 'caveMarks':
    if(!Cavern.validate(v,d.terrainVersion,w,h))return false;
    break;
   case 'railStops':
    if(!validStations(v,w,h,blocks))return false;
    break;
   case 'route':
    if(!(d.terrainVersion>=7)||!Array.isArray(v)||!v.length||v.length>512||!v.every((q,i)=>
     Array.isArray(q)&&q.length===3&&int(q[0],w-1)&&int(q[1],h-1)&&int(q[2],w-1)&&
     (!i||Math.hypot(...q.map((n,j)=>n-v[i-1][j]))<=9)))return false;
    break;
   case 'museum':case 'hive':case 'pad':{
    if(!object(v)||!int(v.dir,3))return false;
    const [a,b,j]=siteExtent(key,v);
    if(!int(v.x,w-1-a)||v.x<a||!int(v.z,w-1-b)||v.z<b||!int(v.y,h-j)||v.y<2)return false;
    if(Object.keys(siteSpecs).some(k=>k!==key&&t[k]&&siteOverlap(v,[a,b,j],t[k],siteExtent(k,t[k]))))return false;
    break
   }
   case 'rare':if(!int(v,255)||d.star)return false;break;
   case 'display':
    if(!t.museum||!ids(v,30,i=>int(i,29)&&discovered(i,d.insects,d.angling,d.items?.found)))return false;
    break;
   case 'honey':case 'nectar':
    if(!t.hive||!(d.insects?.found&4)||!int(v,key==='nectar'?60:Number.MAX_SAFE_INTEGER))return false;
    break;
   case 'templeGear':if(typeof v!=='boolean')return false;break;
   case 'crystals':if(!int(v,Number.MAX_SAFE_INTEGER)||!v||v%3)return false;break;
   default:return false
  }
 }
 return true
}
function rememberBlock(t){
 if(t===STAR_TILE||trip.recent?.[0]===t)return;
 trip.recent=[t,...(trip.recent||[]).filter(n=>n!==t)].slice(0,12);
 dirty=true
}
function toggleStar(t){
 const a=trip.stars||[];
 if(t===STAR_TILE||!slots.includes(t))return;
 trip.stars=a.includes(t)?a.filter(n=>n!==t):[...a,t];dirty=true
}
function installBlockFinder(){
 const input=$('blockQuery'),list=$('blockResults'),filters=$('blockFilters');
 const norm=s=>s.normalize('NFKC').toLowerCase().replace(/[ァ-ヶ]/g,c=>String.fromCharCode(c.charCodeAt(0)-96)).trim();
 let mode='all';
 function render(){
  const q=norm(input.value),available=shownSlots().map(i=>slots[i]);
  const ids=mode==='all'?available:(trip[mode]||[]).filter(t=>available.includes(t));
  list.replaceChildren();
  for(const b of filters.children)b.setAttribute('aria-pressed',String(b.dataset.filter===mode));
  for(const t of ids){
   const [name,color]=defs[t];
   if(!norm(name).includes(q))continue;
   const row=document.createElement('div'),pick=document.createElement('button'),star=document.createElement('button');
   pick.textContent=name+(creative?'':' ×'+(inventory[t]||0));
   pick.style.borderLeft='8px solid '+color;
   pick.onclick=()=>{showSlot(t);play()};
   const on=!!trip.stars?.includes(t);
   star.textContent=on?'★':'☆';star.disabled=t===STAR_TILE;
   star.setAttribute('aria-label',name+'のお気に入り');star.setAttribute('aria-pressed',String(on));
   star.onclick=()=>{toggleStar(t);render()};
   row.append(pick,star);list.append(row)
  }
  if(!list.children.length)list.textContent='該当する持ち物がありません'
 }
 for(const b of filters.children)b.onclick=()=>{mode=b.dataset.filter;render()};
 input.oninput=render;
 $('blockFinder').ontoggle=()=>{if($('blockFinder').open)render()};
 return render
}
function installExpedition(){
 if(!document.querySelector)return;
 installNature();installVolcano();installTemple();
 $('lavaStock').textContent='火晶石 ×'+(trip.crystals||0);
 const render=installBlockFinder();
 $('parcel').classList.toggle('hidden',!TRAIL);
 $('route').classList.toggle('hidden',!CAVES);
 $('parcelGo').onclick=()=>parcelUI(parcelAction()?trip.parcel.from<0?'お届け完了！ ＋3コイン　':'受け取りました。':'保存できませんでした。');
 $('gateTrial').onclick=()=>openTemple();
 $('routeNearby').onclick=()=>caveChart(true);
 $('routeFull').onclick=()=>caveChart(false);
 $('route').ontoggle=()=>{if($('route').open)caveChart()};
 // Shortcuts also open the guide directly, without dispatching a click.
 return ()=>{
  natureUI();parcelUI();
  if($('route').open)caveChart();
  if($('blockFinder').open)render()
 }
}

// Save a reward together with its claim flag. Failed writes leave both retryable.
function claimTrip(key,next,coins=0){
 if(storageBlocked||benchLock||dead||!Number.isSafeInteger(items.coin+coins))return false;
 const prev=trip[key],found=items.found;
 trip[key]=next;items.coin+=coins;
 if(coins)items.found|=FOUND_BIT.coin;
 dirty=true;
 if(save())return true;
 if(prev===undefined)delete trip[key];else trip[key]=prev;
 items.coin-=coins;items.found=found;return false
}
function parcelInfo(){
 const local=localTrader(),{from,done}=trip.parcel||{from:-1,done:0};
 const sending=from<0,source=sending?local?.i:from;
 const dest=source===undefined?null:regions.villages[(source+1)%12];
 const can=sending?local&&!(done&(1<<source)):local===dest;
 return {local,from,done,sending,source,dest,can}
}
function parcelAction(){
 if(!TRAIL||!paused)return;
 const {sending,source,done,can}=parcelInfo();
 if(!can)return;
 const next=sending?{from:source,done}:{from:-1,done:done|(1<<source)};
 return claimTrip('parcel',next,sending?0:3)
}
function parcelUI(note=''){
 if(!TRAIL)return;
 const {sending,source,done,can,dest}=parcelInfo();
 const count=regions.villages.filter(v=>done&(1<<v.i)).length;
 $('parcelTitle').textContent='📦 村の宅配　'+count+' / 12';
 $('parcelNote').textContent=note+(count===12?'全村へのお届け完了！':source===undefined?'村の露店に近づいてね。':
  sending&&!can?'この村の依頼は完了。次の村の露店へ！':
  regions.villages[source].name+'の'+regions.villages[source].animal+'の置物 → '+dest.name+'の露店　報酬 3コイン');
 $('parcelGo').disabled=!can;$('parcelGo').textContent=sending?'荷物を受け取る':'届ける'
}

// Sample only loaded columns. A warp must never create a route through rock.
// A teleport may be saved or displayed before the next 0.2 s sample.
function activeCaveRoute(){
 const route=trip.route;
 if(!route?.length)return null;
 const [x,y,z]=route.at(-1);
 return Math.hypot(x-Math.floor(player.x),y-Math.floor(player.y),z-Math.floor(player.z))<=9?route:null
}
// Integer coordinates: b lies strictly between a and c when its projection
// is inside the segment and its entire length is along that segment.
function onCaveSegment(a,b,c){
 const dx=c[0]-a[0],dy=c[1]-a[1],dz=c[2]-a[2],len=dx*dx+dy*dy+dz*dz;
 if(len<=1||len>81)return false;
 const u=b[0]-a[0],v=b[1]-a[1],w=b[2]-a[2],dot=u*dx+v*dy+w*dz;
 return dot>0&&dot<len&&dot*dot===len*(u*u+v*v+w*w)
}
function shortenCorridor(route){
 for(let i=1;i<route.length-1;i++){
  if(onCaveSegment(route[i-1],route[i],route[i+1])){
   route.splice(i,1);return true
  }
 }
 return false
}
let lastSurface=null;
function traceCave(surface){
 if(surface<0)return;
 const p=[Math.floor(player.x),Math.floor(player.y),Math.floor(player.z)];
 if(!inside(...p))return;
 const dist=q=>Math.hypot(q[0]-p[0],q[1]-p[1],q[2]-p[2]);
 const route=trip.route;
 if(p[1]>=surface-1){
  lastSurface=p;
  if(route){delete trip.route;dirty=true}
  return
 }
 if(!route||dist(route.at(-1))>9){
  if(lastSurface&&dist(lastSurface)<=9){trip.route=[lastSurface,p];dirty=true;Cavern.record('entrance',...lastSurface)}
  else if(route){delete trip.route;dirty=true}
  lastSurface=null;return
 }
 if(!dist(route.at(-1)))return;
 // Match the actual turn first. A nearby point can be on the previous leg.
 const i=route.findIndex(q=>q[0]===p[0]&&q[1]===p[1]&&q[2]===p[2]);
 if(i>=0)route.length=i+1;
 else{
  // A point omitted on the way in still belongs to the same corridor on the way out.
  const segment=route.findIndex((q,j)=>j+1<route.length&&onCaveSegment(q,p,route[j+1]));
  const back=segment>=0?segment:route.findIndex(q=>dist(q)<=1);
  if(back>=0)route.length=back+1;
  if(route.length===512&&!shortenCorridor(route))return;
  route.push(p)
 }
 dirty=true
}
function caveWaypoint(){
 const route=activeCaveRoute();
 if(!route)return null;
 const [x,y,z]=route[Math.max(0,route.length-2)];
 return {x:x+.5,y,z:z+.5}
}
// A north-up slice at foot height. Only inspect resident voxels, never generate terrain.
const caveTiles={
 floor:['床','#83b69e'],wall:['壁','#40535c'],water:['水','#278ad2'],
 up:['＋1段','#c3d995'],down:['−1段','#478679'],drop:['深い段差','#251b34'],unknown:['範囲外・未読込','#101d22']
};
function caveTile(x,y,z,read){
 if(!inside(x,y,z)||y<1||y+1>=H)return 'unknown';
 const foot=read(x,y,z);
 if(foot<0)return 'unknown';
 const clear=t=>!t||isTorch(t)||isRail(t);
 const head=read(x,y+1,z);
 if(foot===10||head===10)return 'water';
 if(!clear(head))return 'wall';
 if(!clear(foot))return !PART[foot]&&y+2<H&&clear(read(x,y+2,z))?'up':'wall';
 const below=read(x,y-1,z);
 if(below===10)return 'water';
 if(!clear(below))return 'floor';
 const lower=read(x,y-2,z);
 return lower===10?'water':clear(lower)?'drop':'down'
}
function drawCaveTiles(ctx,x,y,z){
 pkX=1e9;
 const used=new Set();
 for(let j=-6;j<=6;j++)for(let i=-11;i<=11;i++){
  const type=caveTile(x+i,y,z+j,peek),u=(11+i)*24,v=(6+j)*24;
  used.add(type);
  ctx.fillStyle=caveTiles[type][1];ctx.fillRect(u,v,24,24);
  ctx.fillStyle='#0002';ctx.fillRect(u,v+22,24,2);
  if(type==='up'||type==='down'){
   ctx.fillStyle=type==='up'?'#334d34':'#d3f3d7';
   ctx.fillRect(u+6,v+10,12,3);
   if(type==='up')ctx.fillRect(u+10,v+6,3,12)
  }else if(type==='water'&&(i+j)%2===0){
   ctx.fillStyle='#b4ebff99';ctx.fillRect(u+3,v+7,12,2);ctx.fillRect(u+13,v+14,8,2)
  }else if(type==='drop'){
   ctx.fillStyle='#b99fc288';ctx.fillRect(u+6,v+6,3,3);ctx.fillRect(u+15,v+15,3,3)
  }
 }
 const key=$('routeKey');
 for(const [type,[name,color]] of Object.entries(caveTiles))if(used.has(type)){
  const item=document.createElement('span');item.textContent=name;item.style.setProperty('--key',color);key.append(item)
 }
}
function caveChart(nearby=$('routeNearby').getAttribute('aria-pressed')==='true'){
 const route=activeCaveRoute(),p=caveWaypoint(),map=$('routeMap'),ctx=map.getContext('2d');
 const x=Math.floor(player.x),y=Math.floor(player.y),z=Math.floor(player.z);
 if(!route)nearby=true;
 $('routeFull').disabled=!route;
 $('routeNearby').setAttribute('aria-pressed',String(nearby));
 $('routeFull').setAttribute('aria-pressed',String(!nearby));
 $('routeKey').replaceChildren();
 ctx.fillStyle='#0b2426';ctx.fillRect(0,0,map.width,map.height);
 let cx=x,cz=z,scale=24;
 if(nearby)drawCaveTiles(ctx,x,y,z);
 else{
  const xs=[x,...route.map(q=>q[0])],zs=[z,...route.map(q=>q[2])];
  const l=Math.min(...xs),r=Math.max(...xs),t=Math.min(...zs),b=Math.max(...zs);
  cx=(l+r)/2;cz=(t+b)/2;
  scale=Math.min((map.width-84)/(r-l||1),(map.height-112)/(b-t||1),36)
 }
 const point=(a,b)=>[map.width/2+scale*(a-cx),map.height/2+scale*(b-cz)];
 const levels=nearby&&route?.some(q=>q[1]!==y);
 if(route){
  // The local slice is a single height. Dashes show where the path leaves it.
  const points=[...route,[x,y,z]];
  ctx.lineJoin='round';
  for(const dashed of levels?[true,false]:[false]){
   ctx.beginPath();
   ctx.moveTo(...point(points[0][0],points[0][2]));
   for(let i=1;i<points.length;i++){
    const [a,h,b]=points[i];
    const otherHeight=nearby&&(points[i-1][1]!==y||h!==y);
    if(otherHeight===dashed)ctx.lineTo(...point(a,b));
    else ctx.moveTo(...point(a,b))
   }
   ctx.setLineDash(dashed?[14,9]:[]);
   ctx.strokeStyle='#142b32';ctx.lineWidth=11;ctx.stroke();
   ctx.strokeStyle='#ffda76';ctx.lineWidth=6;ctx.stroke()
  }
  const [a,,b]=route[0];
  ctx.beginPath();ctx.arc(...point(a,b),a===x&&b===z?24:12,0,Math.PI*2);ctx.fillStyle='#ffda76';ctx.fill();
  ctx.strokeStyle='#142b32';ctx.lineWidth=4;ctx.stroke()
 }
 Cavern.markers(ctx,nearby,point,x,y,z);
 ctx.save();ctx.translate(...point(x,z));ctx.rotate(Math.PI-yaw);
 ctx.beginPath();ctx.moveTo(0,-20);ctx.lineTo(14,14);ctx.lineTo(0,9);ctx.lineTo(-14,14);ctx.closePath();
 ctx.strokeStyle='#09242d';ctx.lineWidth=7;ctx.stroke();ctx.fillStyle='#66f2ff';ctx.fill();ctx.restore();
 ctx.fillStyle='#091f26e6';ctx.fillRect(0,0,72,42);
 ctx.fillStyle='#e3f5e9';ctx.font='bold 24px sans-serif';ctx.fillText('↑ 北',10,30);
 const direction=degrees=>['北','北東','東','南東','南','南西','西','北西'][Math.round(compassNormalize(degrees)/45)%8];
 const position='高さ '+y+' ・ '+direction(180-yaw*180/Math.PI)+'向き';
 const river=Cavern.riverAim();
 let hint=river?'コンパスの「'+river.label+'」を目指そう。':'地上から歩いて入ると帰り道を記録します。';
 if(river&&Math.hypot(river.x-player.x,river.z-player.z)<2)hint=river.label+'に到着しました。';
 if(p){
  const dx=Math.floor(p.x)-x,dz=Math.floor(p.z)-z,dy=p.y-y;
  const way=dx||dz?direction(compassBearing(dx,dz))+'へ約'+Math.round(Math.hypot(dx,dz))+'マス':'';
  const step=dy?Math.abs(dy)+'段'+(dy>0?'上':'下'):'';
  hint='戻る　'+([way,step].filter(Boolean).join('・')||'入口付近');
  if(levels)hint+='\n点線は高さが違う道です。';
  if(!nearby)hint+='\n金色の丸は入口（高さ '+route[0][1]+'）'
 }
 $('routeNote').textContent=position+'\n'+hint
}
