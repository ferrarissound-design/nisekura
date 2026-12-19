// Local turn-based encounters. Positions use x + 11*y, independent of world coordinates.
const Dungeons=(()=>{
 const themes=[
  ['花霞の庭','千年桜の守護神','花吹雪','#ff9bbb','#854161','..pp.ppp/.ppphpph/pphpphpp/.ppppppp/..pggggg/...gkggg/..pgwegk/.ppggggg/p..ggkkk/...gbbbb/..gggbbb/.pp..ggg'],
  ['砂時計の墓所','黄金のスフィンクス','砂の波','#ffd676','#915831','....pppp/...phhhh/..ppbbpp/..ppppbb/.pbbpppp/.ppppbei/.pbbpppp/.pppppkk/.pbppppp/...bbbbb/..pphhpp/.pppp.pp'],
  ['氷柱の回廊','氷結の巨人','氷の壁','#9eeaff','#345b98','...h...h/...hp.hp/.h.ppppp/.ppbpphp/..pbbppp/.pppkeek/hppppppp/ppbpbbbb/ppbpphpp/pp.bpppp/bb.ppbbb/...ppp..'],
  ['熔岩の砦','マグマドラゴン','噴火','#ff7346','#902735','..h..h../..ph.ph./...ppppp/p..bpppp/pp.pheek/php.bppp/pbppppbb/pb.ppphh/..p.bpbb/.pbp.phh/.p.p.bbb/...ppp..'],
  ['蔦の祭壇','古代の大蛇','蛇行','#9de96a','#23785c','.....ppp/...pphhh/..pppppp/..phbppp/.ppppkee/.phppppp/..phppkk/...bbhwh/....bpbb/..pppphh/.ppbbppp/..pppppp'],
  ['潮騒の神殿','深海のクラーケン','大渦','#72d9fc','#4d4898','.....ppp/....phhp/...phppp/..pppppp/..ppbeei/..bppppp/p..bbbbk/p.ppbppp/.pp.b.pp/p..pp.pb/..pb.p.p/.p..p..p'],
  ['年輪の迷宮','巨樹の精霊','根の檻','#9cda78','#65632d','...p.ppp/.ppphpph/pphpphpp/.ppppppp/..bgbgbg/.ggggggg/g.gbweeg/gg.ggggg/.g.ggbbb/..ggbgbg/.ggggbgb/gg..gg.g'],
  ['霧沼の水路','毒沼の怪物','毒のしずく','#a3e457','#446856','......../..h..h../.ppp.ppp/.pep.phh/.ppppppp/..bpphpp/.ppppppp/ppbkkkkk/p.pbwhwh/..ppbbbb/.ppppppp/pp..bpbb'],
  ['夕雷の峡谷','雷獣ライオン','稲妻','#ffcb55','#ab4c27','...p..h./.p.pphhh/.ppppphp/..pbbppp/.pbppppp/ppbpkeek/.pbppppk/ppbbphhh/.pbbbpkk/..ppbbpp/...p.ppp/....pp..'],
  ['胞子の地下道','キノコキング','胞子雲','#ff8e99','#963454','...h.h.h/...hhhhh/..pppppp/.phhppph/phhhpphh/pppppppp/.bbbbbbb/...whwww/...wkkww/..pwwwww/.pppwwkk/...bbb..'],
  ['光晶の鉱脈','水晶ゴーレム','光の屈折','#c4a2ff','#6341ac','.......h/..h...hp/..ph.hpp/..pppphp/h..ppppp/phppkeek/ppbppppb/pbbbpwhp/.ppbphhh/.pb.bphp/..p.ppbb/...ppp..'],
  ['雲海の門','天空の神竜','天の裁き','#80ecf8','#4864b6','h...h..h/ph..phhp/.ph..phh/hpph.ppp/.phphpee/hpp.bppp/.phppphb/..p.bphh/.p.p.bph/p..pb.bh/...ppbpp/..p..ppp']
 ];
 const castle=['四塔の回廊','星冠の王','星の嵐','#ffde87','#645298','h..h...h/ph.hhhh./.phhhehh/.p.bpppp/..ppkkbk/h.pkwwee/ph.pbbbb/.pphhiih/..pbheee/.pbbhhih/pbb.bppp/h..hhbbp'];
 const theme=i=>i===12?castle:themes[i];
 function citadel(){
  const floor=new Set();
  const rows=['...#.#...','.###.###.','.........','.#.###.#.','...#.#...','.#...#.#.','...#.#...','.###.###.','.........'];
  rows.forEach((row,y)=>[...row].forEach((c,x)=>{if(c==='.')floor.add(12+x+11*y)}));
  return {i:12,floor,runes:new Set([100,12,20,108]),traps:new Set([45,53,79,85]),pos:104,hp:5,heal:71,phase:'maze',turn:0,danger:new Set(),boss:9,msg:'四隅の水晶を集めて、上の門へ！'}
 }
 const steps=[-11,1,11,-1];
 const dist=(a,b)=>Math.abs(a%11-b%11)+Math.abs(Math.floor(a/11)-Math.floor(b/11));
 function start(i){
  if(i===12)return citadel();
  if(!Number.isInteger(i)||!themes[i])throw Error('地方を選んでね');
  // Carve a connected maze of 25 chambers, then add loops between corridors.
  let seed=547+i*73;
  const pick=n=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return Math.floor(seed/4294967296*n)};
  const floor=new Set([104]),stack=[104];
  while(stack.length){
   const pos=stack[stack.length-1];
   const choices=steps.filter(s=>{
    const dest=pos+2*s;
    return dest>=12&&dest<=108&&dest%11>=1&&dest%11<=9&&dist(pos,dest)===2&&!floor.has(dest)
   });
   if(!choices.length){stack.pop();continue}
   const step=choices[pick(choices.length)];
   floor.add(pos+step);floor.add(pos+step*2);stack.push(pos+step*2)
  }
  const gaps=[];
  for(let y=1;y<=9;y++)for(let x=1;x<=9;x++)if((x+y)%2&&!floor.has(x+11*y))gaps.push(x+11*y);
  for(let j=0;j<7;j++)floor.add(gaps.splice(pick(gaps.length),1)[0]);
  // The locked gate must never be the only path to a key.
  for(const k of [25,37,39,29])floor.add(k);
  const runes=new Set([12+22*pick(4),20+22*pick(4)]);
  const pool=[...floor].filter(k=>!runes.has(k)&&![104,16,60].includes(k));
  const traps=new Set();
  for(let j=0;j<4;j++)traps.add(pool.splice(pick(pool.length),1)[0]);
  return {i,floor,runes,traps,pos:104,hp:5,heal:60,phase:'maze',turn:0,danger:new Set(),boss:5+Math.floor(i/4),msg:'金の鍵を2個集めて、上の門へ。赤いトゲは ♥−1'}
 }
 function warning(g){
  const x=g.pos%11,y=Math.floor(g.pos/11);
  for(const k of g.floor){
   const a=k%11-x,b=Math.floor(k/11)-y;
   const r=Math.abs(a)+Math.abs(b);
   const hit=[
    a===0||b===0,b===0||b===3||b===-3,a===0||a===3||a===-3,
    r===0||r===2||r===4,(a+b)%3===0,r===0||r===3||r===5,
    a*b===0||Math.abs(a*b)===4,(a+2*b)%5===0||r===2,
    Math.abs(a)===Math.abs(b)||b===0,r%2===0,
    Math.abs(a)===Math.abs(b)||a===0,a*b===0||r===4||Math.abs(a)===Math.abs(b)
   ][g.i===12?((g.turn-1)/2+4*Math.floor((9-g.boss)/3))%12:g.i];
   if(hit)g.danger.add(k)
  }
  if(!steps.some(s=>g.floor.has(g.pos+s)&&!g.danger.has(g.pos+s))){
   const safe=steps.filter(s=>g.floor.has(g.pos+s));
   g.danger.delete(g.pos+safe[(g.turn+g.i)%safe.length])
  }
 }
 function enterArena(g){
  g.phase='boss';g.floor.clear();g.pos=93;g.heal=100;g.traps.clear();
  for(let y=1;y<=9;y++)for(let x=1;x<=9;x++){
   if(Math.abs(x-5)>1||Math.abs(y-4)>1)g.floor.add(x+11*y)
  }
  g.msg='中央の守護者に光を放とう。赤い床は次の手で回避！'
 }
 const trials=[
  {name:'暁の門',order:[0,4,1,3],item:'暁の盾',effect:'赤い床のダメージを半減',color:'#ffab80'},
  {name:'潮の門',order:[7,2,6,5],item:'潮の弓',effect:'光の射程が1マス伸びる',color:'#74edff'},
  {name:'星の門',order:[8,9,10,11],item:'星の剣',effect:'光の威力が2倍になる',color:'#ffdc72'}
 ];
 function gauntlet(trial,gear=0,wave=0,hp=5){
  const g=start(trials[trial-1].order[wave]);
  g.runes.clear();enterArena(g);
  return Object.assign(g,{trial,gear,wave,hp,boss:6+wave,heal:-1,msg:'4連戦！ 体力を残して次の戦いへ'})
 }
 const damage=g=>g.gear===1?1:2;
 function inRange(g){return Math.max(Math.abs(g.pos%11-5),Math.abs(Math.floor(g.pos/11)-4))<=(g.gear===2?4:3)}
 function checkHealth(g){
  if(g.hp)return;
  if(g.charm===4&&!g.charmUsed){
   g.charmUsed=true;g.hp=2;g.msg='不死鳥の羽で復活！ ♥2'
  }else g.phase='lost'
 }
 function roomCharm(g){
  if(g.charm===2){
   g.hp=Math.min(5,g.hp+2);
   g.msg='泉のしずくで体力回復！'
  }
  if(g.charm===3)g.charmUsed=false
 }
 function advance(g,step){
  if(g.phase==='won'||g.phase==='lost'||step!==0&&!steps.includes(step))return false;
  const k=g.pos+step;
  if(!g.floor.has(k))return false;
  if(g.phase==='maze'&&k===16&&g.runes.size){g.msg=(g.i===12?'水晶':'鍵')+'があと'+g.runes.size+'個必要だよ';return false}
  g.pos=k;g.msg='';
  if(g.heal===k){g.heal=-1;g.hp=Math.min(5,g.hp+2);g.msg='ハートを拾った！'}
  if(g.phase==='maze'){
   if(g.traps.delete(k)){
    if(g.charm===1&&!g.charmUsed){g.charmUsed=true;g.msg='若葉の護符でトゲを防いだ！'}
    else{g.hp--;g.msg='トゲを踏んだ！ ♥−1'}
   }
   if(g.runes.delete(k))g.msg=g.runes.size?'鍵を発見！ あと1個':'門が開いた！ 上の門へ';
   if(k===16){enterArena(g);roomCharm(g)}
  }else{
   if(step===0){
    if(!inRange(g)){g.msg="中央の金色の枠内へ進もう";return false}
    // Never jump past a phase change when the sword hits the king.
    const limit=g.i===12?Math.floor((g.boss-1)/3)*3:0;
    const boost=g.charm===3&&!g.charmUsed;
    if(boost)g.charmUsed=true;
    g.boss=Math.max(limit,g.boss-(g.gear===3?2:1)-(boost?1:0));g.msg=boost?'雷光の牙で追撃！':'光が命中！';
    if(g.i===12&&(g.boss===6||g.boss===3)){
     // A new wave pushes the player to the entrance after resolving the current attack.
     if(g.danger.has(k))g.hp=Math.max(0,g.hp-damage(g));
     g.pos=93;g.turn=0;g.danger.clear();g.msg='星の風で入口へ！ もう一度近づこう';
     checkHealth(g);
     return true
    }
    if(!g.boss&&g.trial&&g.wave<3){
     Object.assign(g,gauntlet(g.trial,g.gear,g.wave+1,g.hp));
     g.msg='勝利！ 次の守護者を倒そう';roomCharm(g);
     return true
    }
    if(!g.boss){g.phase='won';g.danger.clear();return true}
   }
   if(g.danger.has(k)){g.hp=Math.max(0,g.hp-damage(g));g.msg='攻撃を受けた！ ♥−'+damage(g)}
   g.danger.clear();
   if(++g.turn%2===1)warning(g)
  }
  checkHealth(g);
  return true
 }
 return {trials,gauntlet,damage,themes,theme,start,advance,inRange,enterArena}
})();

// Each sprite is mirrored from its left half. All art is drawn at integer pixel sizes.
function drawDungeonBoss(ctx,i,x,y,s){
 const [,,,p,b,art]=Dungeons.theme(i),ink={p,b,h:'#ffedaa',e:'#ff354e',k:'#140e23',w:'#f4fcff',g:'#8e6045',i:'#fff'};
 const rows=art.split('/');
 for(let j=0;j<rows.length;j++)for(let k=0;k<15;k++){
  const color=ink[rows[j][Math.min(k,14-k)]];
  if(!color)continue;
  ctx.fillStyle=color;ctx.fillRect(x+k*s,y+j*s,s,s)
 }
}
function drawDungeon(canvas,g){
 const ctx=canvas.getContext('2d'),[,,,accent,stone]=Dungeons.theme(g.i);
 const rect=(x,y,w,h,c)=>{ctx.fillStyle=c;ctx.fillRect(x,y,w,h)};
 const icon=(x,y,rows,colors,s=2)=>{
  rows.forEach((line,j)=>[...line].forEach((c,i)=>{
   if(colors[c])rect(x+i*s,y+j*s,s,s,colors[c])
  }))
 };
 rect(0,0,264,264,'#0d1223');
 for(let k=0;k<121;k++){
  const x=k%11*24,y=Math.floor(k/11)*24;
  if(g.i===12&&(k<11||k>=110||k%11===0||k%11===10)){
   rect(x,y,24,24,['#231d53','#342868','#463689','#52439b','#6853ac','#8063c1','#a176ca','#db93ce','#ffd5b8','#fff2df','#e2dbff'][y/24]);
   if(k%3===0){rect(x+7,y+9,8,2,'#fff6ce');rect(x+10,y+6,2,8,'#fff6ce')}
   continue
  }
  if(g.floor.has(k)){
   rect(x,y,23,23,k%2?'#25334a':'#28374e');
   rect(x+4+k%12,y+4+(k*7)%13,4,2,'#33445b');
   if(g.danger.has(k)){
    rect(x,y,23,23,'#aa3548');
    for(let j=0;j<5;j++){rect(x+4+3*j,y+4+3*j,3,3,'#ffa38a');rect(x+16-3*j,y+4+3*j,3,3,'#ffa38a')}
   }
  }else if(g.phase==='maze'||k%11===0||k%11===10||k<11||k>=110){
   rect(x,y,23,21,stone);rect(x,y,23,3,accent);
   rect(x+1,y+3,21,15,'#16193160');rect(x,y+10,23,2,'#10162566');
   rect(x+(k%2?15:7),y+3,2,7,'#10162566');rect(x+11,y+12,2,7,'#10162566')
  }
  if(g.runes.has(k)&&g.i===12)icon(x+3,y+2,['....w....','...whh...','..whhpp..','.whhpppb.','whhppppbb','.hppppbb.','..hppbb..','...hbb...','....b....'],{w:'#fff',h:'#b4ffff',p:'#33dfed',b:'#5893ff'});
  else if(g.runes.has(k))icon(x+3,y+4,['.yyy.....','ywwyy....','yw..y....','ywwyyyyyy','.yyyy.y.y','......y.y'],{y:'#ffbd35',w:'#fff6a7'});
  if(g.traps.has(k))icon(x+2,y+6,['..r...r...','..w...w...','.rwr.rwr..','.rrr.rrr..','rrrrrrrrr.'],{r:'#f4585d',w:'#ffc2a4'});
  if(g.heal===k)icon(x+5,y+6,['.rr.rr.','rwrrrrr','rrrrrrr','.rrrrr.','..rrr..','...r...'],{r:'#ff638e',w:'#fff'});
 }
 if(g.phase==='maze'){
  rect(121,24,22,23,'#120f20');
  const color=g.runes.size?'#ffc356':'#7affbd';
  rect(121,24,22,3,color);rect(121,24,3,23,color);rect(140,24,3,23,color);
  if(g.runes.size)for(let i=0;i<3;i++)rect(127+i*5,27,2,20,color);
  else icon(127,32,['..a..','.aaa.','aaaaa','..a..','..a..'],{a:color})
 }else{
  ctx.strokeStyle='#e9c67d';ctx.lineWidth=2;if(g.gear===2)ctx.strokeRect(25,1,214,214);else ctx.strokeRect(49,25,166,166);
  if(g.boss)drawDungeonBoss(ctx,g.i,102,84,4);
  else icon(117,91,['..w..','.wcw.','wcccw','.wcw.','..w..'],{w:'#fff',c:accent},6)
 }
 const x=g.pos%11*24,y=Math.floor(g.pos/11)*24;
 rect(x+2,y+20,20,3,'#101425');
 icon(x+3,y+1,['...yyy...','..ywwyy..','.bbbbbbb.','.bsssssb.','.bsksksb.','..sssss..','.baayaab.','sbaaaaabs','..bbbbb..','..ww.ww..'],{w:'#fff',s:'#ffcd92',b:'#172138',a:'#30efdb',y:'#ffc746',k:'#172138'});
 if(g.danger.has(g.pos)){ctx.strokeStyle='#ff6662';ctx.strokeRect(x+1,y+1,21,21)}
}

// The same skyline appears at the entrance and after the final battle.
function drawCitadel(ctx,won){
 const bar=(x,y,w,h,c)=>{ctx.fillStyle=c;ctx.fillRect(x,y,w,h)};
 const sky=won?['#684984','#af6799','#ec898e','#ffb483','#ffda99','#ffe9bd']:['#191940','#2b2263','#453486','#6e51a8','#ae80cb','#f4b3cf'];
 sky.forEach((c,i)=>bar(0,i*10,96,10,c));
 for(let i=0;i<18;i++)bar(i*41%96,i*17%39,1,1,'#fff');
 for(let i=0;i<10;i++)bar(61+Math.abs(5-i),6+i,12-2*Math.abs(5-i),1,'#fff7bd');
 for(const [x,y] of [[0,44],[16,51],[66,48],[82,40]]){
  bar(x,y,20,5,'#ffe2ed');bar(x+4,y-3,10,4,'#ffe2ed')
 }
 bar(22,35,52,13,'#b3a5df');
 for(const [x,y] of [[32,24],[54,24],[19,32],[67,32],[43,16]]){
  bar(x,y,10,48-y,'#fff0cb');bar(x+6,y,4,48-y,'#c0a6d7');
  for(let i=0;i<7;i++)bar(x+4-i,y-14+i*2,2+i*2,2,i===0?'#ffce54':'#55429a');
  bar(x+3,y+2,3,5,'#463079');bar(x-1,y,12,2,'#ffbf55')
 }
 bar(44,38,8,10,'#443063');bar(46,36,4,2,'#443063');
 for(let i=0;i<6;i++)bar(15+i*5,48+i*2,66-i*10,2,i?'#544785':'#9cf7f4')
}

function drawRelic(canvas,id){
 const ctx=canvas.getContext('2d');
 const pixels=[
  '.....w...../...wwwww.../.wwpppppww./.wppwpwppb./.wpwwwwwpb./.wppwpwppb./..wppwppb../..wpppppb../...wpppb.../....wpb..../.....b.....',
  '.......wwpp/.....wwpp.b/....wp...wb/...wp...w.b/..wp...w..b/.wp...w...b/.wp..w....b/wp..w.....b/wp.w......b/p.w.......b/pbbbbbbbbbb',
  '.........ww/........wpw/.......wpb./......wpb../.....wpb.../.p..wpb..../..pwpb...../...pb....../..b.pp...../.b....p..../p..........'
 ][id-1].split('/');
 const colors={w:'#fffbf1',p:Dungeons.trials[id-1].color,b:'#9396de'};
 pixels.forEach((line,y)=>[...line].forEach((c,x)=>{
  if(colors[c]){ctx.fillStyle=colors[c];ctx.fillRect(x,y,1,1)}
 }))
}
