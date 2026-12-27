// The two channels move entrants one extra tile. Entering a new tile via
// the current doesn't trigger another push during the same turn.
const RiverTemple=(()=>{
 const width=13,steps=[-width,1,width,-1],cell=(x,y)=>x+y*width;
 const maze=[
  '#############',
  '#.....D.....#',
  '#.###...###.#',
  '#..B#...#...#',
  '#>>>>>>>>>>>#',
  '#...#.#.#.B.#',
  '###.#...#.###',
  '#...##.##...#',
  '#<<<<<<<<<<<#',
  '#.#.....#.#.#',
  '#.#.#####.#.#',
  '#...........#',
  '#############'
 ].join('');
 const mirrors=[cell(6,9),cell(8,8),cell(4,8),cell(6,6),cell(8,10)];
 const arena=p=>p%width>=3&&p%width<=9&&p>=cell(3,6)&&p<=cell(9,10);
 const target=g=>mirrors[mirrors.length-g.boss];
 function start(shield=false){
  return {phase:'maze',pos:cell(6,11),bells:new Set([maze.indexOf('B'),maze.lastIndexOf('B')]),
   hp:3,boss:mirrors.length,shield,danger:new Set(),river:false,msg:'金の鈴を2つ鳴らして、北の門へ！'}
 }
 function explore(g,p){
  if(maze[p]==='#'||!maze[p])return;
  if(maze[p]==='D'){
   if(g.bells.size){g.msg='門は閉まっているよ。残りの鈴は'+g.bells.size+'つ';return}
   g.phase='fight';g.pos=target(g);g.msg='水鏡龍ミナモが現れた！ 金の鏡の上で「光」を撃とう';return
  }
  const flow=maze[p]==='>'?1:maze[p]==='<'?-1:0;
  if(flow){
   const pushed=maze[p+flow]!=='#';
   if(pushed)p+=flow;
   g.msg=(g.river?'地下川':'地下川を発見！')+(pushed?'　'+(flow>0?'右':'左')+'へ1マス流された':'　岸に着いたよ');
   g.river=true
  }else if(g.bells.delete(p))g.msg=g.bells.size?'チリン！ もう1つの鈴を探そう':'鈴がそろった！ 北の門が開いたよ';
  else g.msg=g.bells.size?'青い川に入ると矢印の方に流されるよ':'北の門へ進もう';
  g.pos=p
 }
 function fight(g,p){
  if(!arena(p))return;
  const cast=p===g.pos;
  g.pos=p;
  if(g.danger.size){
   if(!g.danger.has(p))g.msg='波をよけた！ 次の金の鏡へ';
   else if(g.shield){g.shield=false;g.msg='水鏡の盾が波を防いだ！'}
   else if(--g.hp)g.msg='波に当たった！ ♥ −1';
   else{g.phase='lost';g.msg='いったん退避！ 持ち物はそのままだよ'}
   g.danger.clear();return
  }
  if(p!==target(g)){g.msg='金の鏡まで移動してから「光」を撃とう';return}
  if(!cast){g.msg='今だ！ 「光」で反撃しよう';return}
  g.boss--;
  if(!g.boss){g.phase='won';g.msg='水鏡龍ミナモを倒した！';return}
  // A column, a row, then alternating ripples. Each has a safe neighbour.
  for(let q=cell(3,6);q<=cell(9,10);q++){
   if(!arena(q))continue;
   const dx=Math.abs(q%width-p%width),dy=Math.abs(Math.floor(q/width)-Math.floor(p/width));
   if((g.boss===4&&dx===0)||(g.boss===3&&dy===0)||
      (g.boss===2&&(dx+dy)%2===0)||(g.boss===1&&Math.max(dx,dy)!==1))g.danger.add(q)
  }
  g.msg='波が来る！ '+(g.boss===4?'左右に':g.boss===3?'上下に':'赤い床から')+'よけよう'
 }
 function move(g,step){
  if(!steps.includes(step)&&step!==0)return;
  if(g.phase==='maze'&&step)explore(g,g.pos+step);
  else if(g.phase==='fight')fight(g,g.pos+step)
 }
 const palette={g:'#ffcc5c',h:'#fffaaf',o:'#b96130',w:'#f6fff2',a:'#9af7eb',b:'#369cbe',i:'#286598',k:'#101e37',r:'#ff785d'};
 const bell=['...gg...','..ghgg..','.ghgggg.','.ghgggg.','.gggggg.','oggggggo','...oo...','...gg...'];
 const hero=['..kkkkk..','.kwwwwwk.','kwawwwawk','kkbbbbbbk','kakawwkwk','.kbbibik.','.kgiigk..','.kiiikk..','..kk.kk..'];
 const dragon=[
  '...h...................h...',
  '..hg..h.............h..gh..',
  '..oghg......h.h......ghgo..',
  '...ogg.....hgggh.....ggo...',
  '.a..oog.aa..ghg..aa.goo..a.',
  '.ba..obbaaabghgbaaaabbo..ab.',
  '..bbaabbbbaawaawbbbbbaabb..',
  '...ibaaaaabaaaabaaaaaabi...',
  '..aaibbkkbabbbbabkkbbiaa...',
  '...ibbkgkkabbbaakkgkbbi....',
  '....ibkkkawwwwwakkkbi......',
  '..aaaibbaaakakaaabbiiaaa...',
  '.ag..iibbbaaaaabbbii..ga...',
  '.g...abikwkkkkkwkiba...g...',
  '..g..a.ikkrrrrrkki.a..g....',
  '....aa..ibbbbbbi...aa......',
  '...a.....iaaaai......a.....'
 ];
 function paint(ctx,g){
  const box=(x,y,w,h,color)=>{ctx.fillStyle=color;ctx.fillRect(x,y,w,h)};
  function sprite(tile,x,y,size){
   tile.forEach((row,j)=>[...row].forEach((c,i)=>{
    if(palette[c])box(x+i*size,y+j*size,size,size,palette[c])
   }))
  }
  function stone(x,y,size,color){
   box(x+1,y+1,size-2,size-2,color);
   box(x+1,y+1,size-2,3,'#d6ffe934');
   box(x+1,y+size-5,size-2,4,'#0011244d')
  }
  function mirror(x,y,s){
   for(let j=-2;j<=2;j++)box(x-(2-Math.abs(j))*s,y+j*s,(5-2*Math.abs(j))*s,s,'#ffe785')
  }
  box(0,0,416,416,'#081e32');
  if(g.phase==='maze'){
   for(let p=0;p<maze.length;p++){
    const x=p%width*32,y=Math.floor(p/width)*32,t=maze[p];
    if(t==='#'){
     stone(x,y,32,'#214864');
     box(x+4,y+6,11,4,'#335b78');
     if(p%3===0)box(x+20,y+3,6,11,'#346260')
    }else if(t==='>'||t==='<'){
     box(x,y,32,32,'#127eae');box(x,y+25,32,4,'#135f93');
     box(x+(p%2)*12,y+3,12,2,'#4dbdda');
     for(let i=-2;i<=2;i++)box(x+13+(t==='>'?1:-1)*(4-4*Math.abs(i)),y+14+4*i,6,4,'#8beafb')
    }else{
     stone(x,y,32,'#42736f');
     if(g.bells.has(p))sprite(bell,x+4,y+4,3);
     if(t==='D'){
      box(x+5,y+6,22,26,g.bells.size?'#46374d':'#72fff1');
      if(g.bells.size)for(let j=8;j<28;j+=6)box(x+j,y+6,3,25,'#cd8042');
      box(x+1,y+2,30,5,'#ffcf68')
     }
    }
   }
   sprite(hero,g.pos%width*32+3,Math.floor(g.pos/width)*32+3,3);
   return
  }
  for(const x of [24,344]){
   box(x+8,25,32,110,'#21556d');
   box(x+14,28,8,110,'#357389');
   for(const y of [18,130]){
    box(x,y,48,13,'#336782');box(x,y+2,48,3,'#f6bd5e')
   }
   mirror(x+21,74,6)
  }
  if(g.phase!=='won')sprite(dragon,100,4,8);
  else sprite(['ggggggggg','gabbwbbag','gibwwwbig','giwwwwwig','.gibwbig.','..giiig..','...ggg...','....g....'],136,12,16);
  const left=p=>26+(p%width-3)*52,top=p=>158+(Math.floor(p/width)-6)*50;
  for(let p=cell(3,6);p<=cell(9,10);p++){
   if(!arena(p))continue;
   const x=left(p),y=top(p);
   stone(x,y,50,g.danger.has(p)?'#cd4358':'#35606d');
   if(g.danger.has(p)){
    box(x+22,y+10,6,18,'#ffd4b7');box(x+22,y+33,6,6,'#ffd4b7')
   }else if(p===target(g)&&g.phase==='fight'&&!g.danger.size){
    box(x+1,y+1,48,48,'#ffdc79');box(x+5,y+5,40,40,'#ad642d');mirror(x+21,y+21,8)
   }
  }
  sprite(hero,left(g.pos)+7,top(g.pos)+7,4)
 }
 return {start,move,paint,steps}
})();

function templeCleared(){return typeof trip.templeGear==='boolean'}
function templePrize(g){
 if(g.phase!=='won'||g.claimed)return;
 if(templeCleared())g.claimed=true;
 else if(claimTrip('templeGear',true)){
  g.claimed=true;g.msg='初制覇！ 水鏡の盾を手に入れて装備したよ'
 }else g.msg='盾を保存できませんでした。保存を再試行してね'
}

let templeRun=null;
function openTemple(){
 if(!paused||dead||storageBlocked||benchLock||$('templeDialog').open)return;
 templeRun=RiverTemple.start(!!trip.templeGear);
 renderTemple();
 $('templeDialog').showModal()
}
function renderTemple(){
 const g=templeRun,end=g.phase==='won'||g.phase==='lost';
 RiverTemple.paint($('templeMap').getContext('2d'),g);
 $('templeStats').textContent='♥ '+g.hp+(g.shield?' 🛡':'')+'　'+(g.phase==='maze'?'鈴 '+(2-g.bells.size)+'/2':'水鏡龍ミナモ '+g.boss);
 $('templeHint').textContent=g.msg;
 $('templeLight').disabled=g.phase!=='fight';
 $('templePad').classList.toggle('hidden',end);
 $('templeRetry').hidden=!end;
 $('templeRetry').textContent=g.phase==='won'&&!g.claimed?'保存を再試行':'もう一度';
 if(end)$('templeRetry').focus()
}
function installTemple(){
 const dialog=$('templeDialog'),gear=$('templeGear');
 function updateGear(failed=false){
  $('templeRecord').textContent=failed?'保存できませんでした。もう一度試してね':templeCleared()?'制覇済み　水鏡の盾'+(trip.templeGear?'を装備中':'を所持'):'初制覇で「水鏡の盾」を入手！';
  gear.hidden=!templeCleared();gear.textContent=trip.templeGear?'盾を外す':'盾を装備する'
 }
 updateGear();
 gear.onclick=()=>{if(templeCleared())updateGear(!claimTrip('templeGear',!trip.templeGear))};
 $('templeOpen').onclick=openTemple;
 $('templeClose').onclick=()=>dialog.close();
 dialog.onclose=()=>{templeRun=null;updateGear();if(RIVER&&$('route').open)caveChart()};
 $('templeRetry').onclick=()=>{
  if(templeRun.phase==='won'&&!templeRun.claimed)templePrize(templeRun);
  else templeRun=RiverTemple.start(!!trip.templeGear);
  renderTemple();
  if(templeRun.phase==='maze')$('templePad').firstElementChild.focus()
 };
 function act(i){
  if(!templeRun||!dialog.open)return;
  RiverTemple.move(templeRun,RiverTemple.steps[i]??0);
  templePrize(templeRun);renderTemple()
 }
 for(const b of $('templePad').children)b.onclick=()=>act(+b.dataset.step);
 document.addEventListener('keydown',e=>{
  if(!dialog.open)return;
  e.stopPropagation();
  const i=['ArrowUp','ArrowRight','ArrowDown','ArrowLeft','Space','KeyW','KeyD','KeyS','KeyA'].indexOf(e.code);
  if(i<0||!templeRun||!['maze','fight'].includes(templeRun.phase))return;
  e.preventDefault();
  if(!e.repeat)act(i%5)
 },true)
}
