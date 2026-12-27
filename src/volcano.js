// A self-contained turn-based expedition. Movement never edits the overworld.
const Caldera=(()=>{
 const width=25,gate=37,steps=[-width,1,width,-1];
 function start(shield=false){
  const floor=new Set(),lava=new Set();
  for(let y=1;y<24;y++)for(let x=1;x<24;x++){
   const i=x+y*width;
   const r=Math.max(Math.abs(x-12),Math.abs(y-12));
   if(r===8&&![7,17].includes(x)&&![7,17].includes(y))continue;
   if(r===4&&x!==12&&y!==12)continue;
   // Leave a safe crossing every five cells along each lava ring.
   const along=Math.abs(x-12)===r?y:x;
   if((r===6||r===10)&&along%5!==2)lava.add(i);
   floor.add(i)
  }
  return {floor,lava,shield,ore:new Set([52,322,562]),pos:587,hp:8,boss:6,turn:0,danger:new Set(),phase:'mine',msg:'水色の火晶石を3つ集めて北の門へ。溶岩は ♥−1'}
 }
 function hit(g,amount,msg){
  if(g.shield){g.shield=false;g.msg='水鏡の盾が防いだ！'}
  else{g.hp-=amount;g.msg=msg}
 }
 function move(g,step){
  if(!['mine','fight'].includes(g.phase)||step!==0&&!steps.includes(step))return;
  const p=g.pos+step;
  if(!g.floor.has(p))return;
  if(g.phase==='mine'){
   if(p===gate&&g.ore.size){g.msg='門を開くには火晶石があと'+g.ore.size+'個必要だよ';return}
   g.pos=p;
   if(g.lava.has(p)&&step)hit(g,1,'熱い！ 橙の溶岩をよけよう')
   if(g.ore.delete(p))g.msg=g.ore.size?'火晶石を発見！ あと'+g.ore.size+'個':'3個そろった！ 北の門へ';
   if(p===gate){
    g.phase='fight';g.pos=15*width+12;g.floor.clear();g.lava.clear();
    for(let y=11;y<=16;y++)for(let x=8;x<=16;x++)g.floor.add(y*width+x);
    g.msg='炎冠の巨人が出現！ 「撃つ」で攻撃！'
   }
  }else{
   g.pos=p;
   if(!step)g.boss--;
   if(!g.boss){g.phase='won';g.msg='炎冠の巨人を倒した！';return}
   if(g.danger.size){
    g.msg='すきができた！ 撃とう';
    if(g.danger.has(p))hit(g,4,g.msg);
    g.danger.clear()
   }else{
    const row=g.turn++%2===0;
    for(const q of g.floor)if(row?Math.floor(q/width)===Math.floor(p/width):q%width===p%width)g.danger.add(q);
    g.msg=row?'噴火予告！ 上か下によけて':'噴火予告！ 左か右によけて'
   }
  }
  if(g.hp<=0){g.phase='lost';g.msg='いったん退避！ 持ち物はそのままだよ'}
 }
 function paint(ctx,g){
  const unit=g.phase==='mine'?16:40;
  const origin=i=>[(i%width-12)*unit+200,(Math.floor(i/width)-(unit===16?12:13))*unit+200];
  ctx.fillStyle='#25162b';ctx.fillRect(0,0,400,400);
  for(const p of g.floor){
   const [x,y]=origin(p),s=unit/2;
   ctx.fillStyle=g.danger.has(p)?'#ff4054':g.lava.has(p)?'#ed5e22':p===gate?'#ffda67':'#604356';
   ctx.fillRect(x-s+1,y-s+1,unit-1,unit-1);
   if(g.ore.has(p)){
    ctx.fillStyle='#51fbff';ctx.beginPath();ctx.moveTo(x,y-8);ctx.lineTo(x+7,y);ctx.lineTo(x,y+8);ctx.lineTo(x-7,y);ctx.fill()
   }
   if(g.lava.has(p)){ctx.fillStyle='#ffbf43';ctx.fillRect(x-5,y-3,9,3)}
  }
  if(unit===40){
   const sprite=['..y...y..','.yyo.oyy.','..ooooo..','rrbbbbbrr','rbbybybbr','rbbrorbbr','r.bbbbb.r'];
   const paint={r:'#ff5f37',b:'#94556b',y:'#fff285',o:'#ffa02a'};
   sprite.forEach((row,j)=>[...row].forEach((c,i)=>{
    if(paint[c]){ctx.fillStyle=paint[c];ctx.fillRect(146+i*12,7+j*12,12,12)}
   }))
  }
  const [x,y]=origin(g.pos);
  ctx.fillStyle='#fffbe7';ctx.beginPath();ctx.arc(x,y,unit*.45,0,Math.PI*2);ctx.fill();
  ctx.fillStyle='#17605d';ctx.fillRect(x-unit*.28,y-unit*.15,unit*.56,unit*.22)
 }
 return {start,move,paint,steps}
})();
function volcanoPrize(g){
 if(g.phase!=='won'||g.claimed)return;
 const bonus=trip.crystals?0:5;
 if(claimTrip('crystals',(trip.crystals||0)+3,bonus)){
  g.claimed=true;g.msg='勝利！ 火晶石 ＋3'+(bonus?'　初制覇 ＋5コイン':'')
 }else g.msg='保存できませんでした。再試行してね'
}
function installVolcano(){
 let g;
 const dialog=$('caldera');
 function render(){
  Caldera.paint($('lavaMap').getContext('2d'),g);
  $('lavaHp').textContent='♥ '+Math.max(0,g.hp)+(g.shield?' 🛡':'')+'　◆ '+(3-g.ore.size)+'/3'+(g.phase==='mine'?'':'　炎冠の巨人 '+g.boss);
  $('lavaMsg').textContent=g.msg;
  $('lavaFire').disabled=g.phase!=='fight';
  const end=g.phase==='won'||g.phase==='lost';
  $('lavaPad').classList.toggle('hidden',end);
  $('lavaRetry').hidden=!end;
  $('lavaRetry').textContent=g.phase==='won'&&!g.claimed?'保存を再試行':'もう一度'
 }
 function act(index){
  Caldera.move(g,Caldera.steps[index]??0);
  if(g.phase==='won')volcanoPrize(g);
  render()
 }
 $('lavaOpen').onclick=()=>{
  if(!paused||dead||storageBlocked)return;
  g=Caldera.start(!!trip.templeGear);render();dialog.showModal()
 };
 $('lavaClose').onclick=()=>dialog.close();
 dialog.onclose=()=>{g=null;$('lavaStock').textContent='火晶石 ×'+(trip.crystals||0)};
 $('lavaRetry').onclick=()=>{if(g.phase==='won'&&!g.claimed)volcanoPrize(g);else g=Caldera.start(!!trip.templeGear);render()};
 for(const b of $('lavaPad').children)b.onclick=()=>act(+b.dataset.index);
 dialog.addEventListener('keydown',e=>{
  e.stopPropagation();
  const i=['ArrowUp','ArrowRight','ArrowDown','ArrowLeft','Space','KeyW','KeyD','KeyS','KeyA'].indexOf(e.code);
  if(i<0||!g||!['mine','fight'].includes(g.phase))return;
  e.preventDefault();if(!e.repeat||g.phase==='mine')act(i%5)
 })
}
