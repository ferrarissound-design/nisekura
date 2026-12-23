// Optional records are scoped to the active world. Only save populated pages.
function tripSnapshot(){
 return Object.keys(trip).length?{expedition:JSON.parse(JSON.stringify(trip))}:{}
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
 const render=installBlockFinder();
 $('craftBtn').addEventListener('click',()=>{
  if($('craft').classList.contains('hidden'))return;
  if($('blockFinder').open)render()
 })
}
