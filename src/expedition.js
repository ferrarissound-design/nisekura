// Optional records are scoped to the active world. Only save populated pages.
function tripSnapshot(){
 const copy={...trip};
 if(!activeCaveRoute())delete copy.route;
 return Object.keys(copy).length?{expedition:JSON.parse(JSON.stringify(copy))}:{}
}
function validTrip(t,d,slots,w,h,trail){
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
 installNature();installVolcano();
 $('lavaStock').textContent='火晶石 ×'+(trip.crystals||0);
 const render=installBlockFinder();
 $('parcel').classList.toggle('hidden',!TRAIL);
 $('route').classList.toggle('hidden',!CAVES);
 $('parcelGo').onclick=()=>parcelUI(parcelAction()?trip.parcel.from<0?'お届け完了！ ＋3コイン　':'受け取りました。':'保存できませんでした。');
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
// Remove only a point strictly inside a straight segment that is safe to save.
function shortenCorridor(route){
 for(let i=1;i<route.length-1;i++){
  const a=route[i-1],b=route[i],c=route[i+1];
  const dx=c[0]-a[0],dy=c[1]-a[1],dz=c[2]-a[2],len=dx*dx+dy*dy+dz*dz;
  if(!len||len>81)continue;
  const u=b[0]-a[0],v=b[1]-a[1],w=b[2]-a[2],dot=u*dx+v*dy+w*dz;
  if(dot>0&&dot<len&&dot*dot===len*(u*u+v*v+w*w)){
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
  if(lastSurface&&dist(lastSurface)<=9){trip.route=[lastSurface,p];dirty=true}
  else if(route){delete trip.route;dirty=true}
  lastSurface=null;return
 }
 if(!dist(route.at(-1)))return;
 // Match the actual turn first. A nearby point can be on the previous leg.
 const i=route.findIndex(q=>q[0]===p[0]&&q[1]===p[1]&&q[2]===p[2]);
 if(i>=0)route.length=i+1;
 else{
  const near=route.findIndex(q=>dist(q)<=1);
  if(near>=0)route.length=near+1;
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
function caveChart(){
 const route=trip.route||[],p=caveWaypoint(),ctx=$('routeMap').getContext('2d');
 ctx.fillStyle='#0b2426';ctx.fillRect(0,0,480,220);
 ctx.fillStyle='#bddad0';ctx.font='16px sans-serif';ctx.fillText('↑ 北',10,22);
 $('routeNote').textContent=p?'金色が入口、水色が現在地。コンパスの「戻る」をたどろう。次の高さ '+p.y+'　現在 '+Math.floor(player.y):
  '地上から洞窟へ入ると足取りを記録します。道の記録がない時はコンパスで近くの洞窟を探そう。';
 if(!p)return;
 const xs=route.map(q=>q[0]),zs=route.map(q=>q[2]);
 const l=Math.min(...xs),r=Math.max(...xs),t=Math.min(...zs),b=Math.max(...zs);
 const scale=Math.min(410/(r-l||1),160/(b-t||1),20);
 const point=([x,,z])=>[240+scale*(x-(l+r)/2),110+scale*(z-(t+b)/2)];
 ctx.strokeStyle='#c8edce';ctx.lineWidth=4;ctx.lineJoin='round';ctx.beginPath();
 for(const q of route)ctx.lineTo(...point(q));
 ctx.stroke();
 for(const [q,c] of [[route[0],'#ffd268'],[route.at(-1),'#56ddff']]){
  ctx.beginPath();ctx.arc(...point(q),7,0,Math.PI*2);ctx.fillStyle=c;ctx.fill()
 }
}
