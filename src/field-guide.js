// Presentation only. All progress comes from the current world's own records.
function installFieldGuide(){
 if(!document.querySelector)return;
 const panel=document.querySelector('.craft-panel'),top=panel.querySelector('.craft-top');
 const groups=[
  ['all','','すべて',''],
  ['bag','🎒','持ち物','blockFinder gearRow matRow craftReadyBox craftSurvival'],
  ['build','🔨','建築','autoBuild builder interiors circuits craftParts'],
  ['quest','⚔','冒険','parcel volcanoPanel templePanel huntPanel racePanel starPanel dragonFold recordFold'],
  ['life','🐟','生き物','farm exhibitPanel museumPanel hivePanel seasonPanel'],
  ['town','🏡','街づくり','market village parkPanel festival diner'],
  ['ride','🚗','乗り物','padPanel busPanel roadPanel travel railway'],
  ['map','🗺','地図','route atlasPanel climatePanel worldPick albumPanel']
 ];
 const sections=Array.from(panel.children).filter(el=>el!==top);
 function groupOf(el){
  if(!el.id)return el.nextElementSibling?.id==='craftParts'?'build':'bag';
  return groups.find(g=>g[3].split(' ').includes(el.id))?.[0]||'bag'
 }
 const nav=document.createElement('nav');
 nav.className='field-nav';nav.setAttribute('aria-label','クラフトの分類');
 const buttons=new Map();
 for(const [key,icon,label] of groups){
  const b=document.createElement('button');
  b.type='button';b.textContent=key==='all'?label:icon+' '+label;
  b.onclick=()=>select(key);buttons.set(key,b);nav.appendChild(b)
 }
 const guide=document.createElement('details');
 guide.className='field-tasks';
 guide.innerHTML='<summary></summary><div></div>';
 top.after(nav,guide);
 function centerCategory(button){
  nav.scrollLeft=button===buttons.get('all')?0:button.offsetLeft-(nav.clientWidth-button.offsetWidth)/2
 }
 // Portrait shows a two-row grid. Rotation can move the selected category out of view.
 window.addEventListener('resize',()=>{
  if(nav.clientWidth)centerCategory(nav.querySelector('[aria-pressed=true]'))
 });
 function select(key){
  for(const el of sections)el.classList.toggle('field-away',key!=='all'&&groupOf(el)!==key);
  for(const [k,b] of buttons)b.setAttribute('aria-pressed',String(k===key));
  guide.hidden=key!=='all';
  panel.scrollTop=0;
  centerCategory(buttons.get(key))
 }
 function missions(){
  const steps=creative?[
   ['最初の家に住民を招く','街づくりで「小さな家を建てる」を選び、ベッドの近くで住民を招こう。',residents.size>0,'village'],
   ['初めての一匹','釣り竿で水面を狙って「置く」。ヒットの合図でもう一度！',catchBook.sizes.some(Boolean),'farm'],
   ['自分の水族館','水族館を開き、釣った魚を水槽に入れよう。',aquarium.ids.length>0,'farm'],
   ['旅の記念写真','カメラを開いて、好きな景色を撮影しよう。',photos.size>0,'albumPanel']
  ]:[
   ['原木を手に入れる','木の幹を狙い「壊す」。原木を1個持ってみよう。',inventory[4]>0,'bag'],
   ['木材を準備する','ブロックのレシピで原木を木材にしよう。',inventory[7]>0,'bag']
  ];
  const list=guide.lastElementChild;list.replaceChildren();
  guide.firstElementChild.textContent='初めての旅　'+steps.filter(s=>s[2]).length+' / '+steps.length+'　任意';
  for(const [label,hint,done,target] of steps){
   const b=document.createElement('button');
   b.textContent=(done?'✓ ':'○ ')+label;
   const note=document.createElement('small');note.textContent=hint;b.appendChild(note);
   b.onclick=()=>{
    const el=target==='bag'?panel.querySelector(':scope > .craft-grid'):document.getElementById(target);
    select(groupOf(el));
    if(el.tagName==='DETAILS')el.open=true;
    el.scrollIntoView({block:'start'})
   };
   list.appendChild(b)
  }
 }
 function reset(){
  select('all');
  for(const [key,b] of buttons)b.hidden=key!=='all'&&!sections.some(el=>groupOf(el)===key&&!el.classList.contains('hidden'));
  missions()
 }
 const open=document.getElementById('craftBtn');
 const original=open.onclick;
 open.onclick=function(e){original.call(this,e);reset()};
 panel.addEventListener('toggle',e=>{
  if(e.target.open&&e.target.classList.contains('field-away'))select(groupOf(e.target))
 },true);
 reset();
 const pref='jocraft.controls.v1',layout=document.getElementById('handLayout'),size=document.getElementById('handSize');
 function apply(){
  document.body.dataset.hand=layout.value;
  document.body.dataset.pad=size.value
 }
 try{
  const state=JSON.parse(localStorage.getItem(pref));
  if(['right','left','high'].includes(state?.hand))layout.value=state.hand;
  if(['normal','large','compact'].includes(state?.pad))size.value=state.pad
 }catch{}
 apply();
 layout.onchange=size.onchange=()=>{
  apply();
  try{localStorage.setItem(pref,JSON.stringify({hand:layout.value,pad:size.value}))}catch{}
 };
 document.getElementById('padReset').onclick=()=>{layout.value='right';size.value='normal';layout.onchange()};
}
