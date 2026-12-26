// Open-air facilities share the same ground checks as the amusement park.
const siteSpecs={museum:[4,3,5,'自然博物館'],hive:[1,1,3,'養蜂場'],pad:[3,3,4,'ヘリポート']};
function siteExtent(k,p){
 const [a,b,h]=siteSpecs[k];
 return p.dir%2?[b,a,h]:[a,b,h]
}
function siteOverlap(a,[x,z,h],b,[u,v,j]){
 return Math.abs(a.x-b.x)<=x+u&&Math.abs(a.z-b.z)<=z+v&&a.y<b.y+j&&b.y<a.y+h
}
function touchesSite(p,size,except){
 return Object.keys(siteSpecs).some(k=>k!==except&&trip[k]&&siteOverlap(p,size,trip[k],siteExtent(k,trip[k])))
}
function touchesFacility(p,size,except){
 return touchesSite(p,size,except)||park.some(q=>siteOverlap(p,size,q,[...parkExtent(q),parkSizes[q.type][2]]))
}
function siteClear(k,p){
 const size=siteExtent(k,p),[a,b,h]=size;
 if(!inside(p.x-a,p.y-1,p.z-b)||!inside(p.x+a,p.y+h-1,p.z+b)||p.y<2||
  touchesFacility(p,size,k)||
  roadTiles.some(q=>siteOverlap(p,size,q,[3,3,4])))return false;
 for(let x=p.x-a;x<=p.x+a;x++)for(let z=p.z-b;z<=p.z+b;z++){
  // A crop under an existing facility in an older save must not hide it.
  // New sites and moves still require bare ground.
  if(!roadFloor(x,p.y-1,z)&&!(trip[k]===p&&plots.has(idx(x,p.y-1,z))&&[1,2].includes(get(x,p.y-1,z))))return false;
  for(let y=p.y;y<p.y+h;y++)if(get(x,y,z))return false
 }
 return true
}
function placeSite(k){
 if(!creative||cart||riding||!paused)return '乗り物を降りてから建ててね';
 const [a,b,,name]=siteSpecs[k],dir=facing4(),[dx,dz]=DIR4[dir];
 const p={x:Math.floor(player.x)+dx*(b+3),y:Math.floor(player.y+.02),z:Math.floor(player.z)+dz*(b+3),dir};
 if(!siteClear(k,p))return '正面に幅'+(2*a+1)+'×奥行'+(2*b+1)+'マスの平らな空き地が必要です';
 if(!claimTrip(k,p))return '保存できませんでした';
 if(k==='museum')for(const v of residents.values()){
  if(v.outing?.museum)endOuting(v);
  if(v.destination?.museum)v.destination=null
 }
 yaw=dir*Math.PI/2;pitch=k==='museum'?0:-.2;play();toast(name+'を建てたよ！');return ''
}
// Recheck terrain on edits, not on every rendered frame or visitor tick.
const siteChecks=new WeakMap();
function standingSite(k,p){
 const cached=siteChecks.get(p);
 if(cached?.stamp===worldStamp)return cached.clear;
 const clear=siteClear(k,p);
 siteChecks.set(p,{stamp:worldStamp,clear});return clear
}
function siteReady(k){
 const p=trip[k];return creative&&p&&parkDistance(p)<=14&&standingSite(k,p)
}
const mineralNames=['石炭','鉄','金','ダイヤ','水晶','伝説の卵'];
const mineralColors=['#505362','#d7e1e6','#ffbd31','#48f3e2','#ce9fff','#ff7198'];
function discovered(i,bugs,fish,flags){
 return i<12?!!(bugs?.found&(1<<i)):i<24?!!fish?.sizes[i-12]:!!(flags&[1,2,4,8,32,64][i-24])
}
function exhibitKnown(i){return discovered(i,insectBook,catchBook,items.found)}
function exhibitName(i){return i<12?Insects.species[i].name:i<24?Angling.fish[i-12].name:mineralNames[i-24]}
function donate(i){
 if(!paused||!siteReady('museum')||!Number.isInteger(i)||i<0||i>=30||!exhibitKnown(i)||trip.display?.includes(i))return false;
 return claimTrip('display',[...(trip.display||[]),i])
}
function museumDoor(x,y,z){
 const p=trip.museum;
 if(!p||!trip.display?.length||p.y!==y)return false;
 const [dx,dz]=DIR4[p.dir];
 return Math.abs(x-p.x+dx*3)+Math.abs(z-p.z+dz*3)<=1
}
function visitMuseum(v){
 if(!siteReady('museum')||!museumDoor(Math.floor(v.px),v.py,Math.floor(v.pz))||!outingWeather()||!townRoom(v)||time<(v.nextTrip||0))return;
 if(!Number.isSafeInteger(items.coin+1))return;
 v.outing={museum:true,remaining:12};v.activity='博物館を見学中';
 items.coin++;items.found|=FOUND_BIT.coin;dirty=true;
 toast(townNames[v.id]+'が来館！ 入場料 ＋1コイン')
}
function drawMuseumVisitor(w,v){
 const p=trip.museum;if(!p||parkDistance(p)>48)return;
 const [dx,dz]=DIR4[p.dir],u=Math.sin(v.outing.remaining*.45+v.id)*2;
 drawVillager(w,{id:v.id,job:v.job,px:p.x+.5+u*dz,pz:p.z+.5-u*dx,y:p.y+.09,angle:p.dir*Math.PI/2,step:Math.sin(time*5)},false)
}
function drawMuseum(box){
 const gold='#ffd066',stone='#f2e2bb',green='#31786d';
 box(0,.04,0,9,.08,7,'#bb9067');
 for(const x of [-4,4])for(const z of [-3,3]){
  box(x,1.8,z,.45,3.6,.45,stone);box(x,.22,z,.7,.4,.7,green);
  box(x,3.42,z,.72,.32,.72,gold)
 }
 box(0,3.7,0,9,.36,7,green);box(0,3.98,0,8,.22,6,stone);box(0,4.2,0,6,.24,5,green);
 box(0,3.52,-3.3,3,.72,.25,'#184c53');
 for(let i=-1;i<=1;i++)box(i,3.53,-3.45,.34,.34,.09,gold);
 for(let n=0;n<3;n++){
  const side=n!==2,x=n===0?-3.35:n===1?3.35:0,z=side?0:2.7;
  box(x,.55,z,side?.9:5,.96,side?5:.9,green);
  box(x,1.07,z,side?1:5.1,.12,side?5.1:1,stone)
 }
 for(const i of trip.display||[]){
  if(i<24){
   const f=i<12?Insects.species[i]:Angling.fish[i-12];
   const x=(i<12?-1:1)*(3.12+(i%2)*.45),z=(Math.floor(i%12/2)-2.5)*.8;
   box(x,1.32,z,.19,.26,.34,f.main||f.body);
   for(const s of [-1,1])box(x+s*.12,1.4,z-.08,.1,.13,.2,f.trim||f.fin)
  }else box((i-26.5)*.78,1.4,2.7,.42,.5,.42,mineralColors[i-24],.68)
 }
 if(trip.display?.length===30){
  box(0,4.42,0,.22,.5,.22,gold);box(0,4.77,0,.65,.42,.55,gold);
  for(const s of [-1,1])box(.39*s,4.84,0,.15,.22,.18,gold)
 }
}
const seasonalFish=['サクラマス','アカハタ','サンマ','ワカサギ'];
const seasonalBugs=['ギフチョウ','タマムシ','アキアカネ','ユキムシ'];
const seasonalPlaces=[0,1,2,1];
function seasonalCatch(random=Math.random){
 const s=currentSeason(),bit=1<<s;
 if(SKYLAND||trip.rare&bit||random()> (currentWeather()===0 ? .15 : .4))return '';
 trip.rare=(trip.rare||0)|bit;
 return '　★ 季節の魚 '+seasonalFish[s]+'も発見！'
}
function seasonalTarget(place){
 const s=currentSeason(),bit=16<<s,b=$('seasonBug');
 b.hidden=SKYLAND||place!==seasonalPlaces[s]||!!(trip.rare&bit)||currentWeather()===2;
 b.textContent='🦋 '+seasons[s]+'限定 '+seasonalBugs[s]+'を捕まえる';
 b.onclick=()=>{
  if(b.hidden||!paused||s!==currentSeason()||currentWeather()===2)return;
  if(claimTrip('rare',(trip.rare||0)|bit))showInsectField(place,seasonalBugs[s]+'を登録！')
  else $('bugTip').textContent='保存できませんでした'
 }
}
function beeTime(){return 60-10*insectBook.care[2]}
let beeClock=0;
function beeTick(dt){
 if(!trip.hive||!creative||!Insects.has(insectBook,2)||parkDistance(trip.hive)>32||(trip.nectar||0)>=beeTime())return;
 beeClock+=dt;
 if(beeClock<1)return;
 beeClock=0;
 if(!standingSite('hive',trip.hive))return;
 trip.nectar=(trip.nectar||0)+1;dirty=true;
 if(trip.nectar>=beeTime())toast('🍯 ハチミツができたよ！')
}
function harvestHoney(){
 if(!paused||!siteReady('hive')||!Insects.has(insectBook,2)||!(trip.nectar>=beeTime()))return false;
 const n=trip.nectar;trip.nectar=0;
 if(claimTrip('honey',(trip.honey||0)+1))return true;
 trip.nectar=n;return false
}
function drawHive(box){
 box(0,.28,0,1.4,.52,1.2,'#644026');
 for(let i=0;i<4;i++)box(0,.65+i*.22,0,1.22,.2,1,'#eba742');
 box(0,1.51,0,1.5,.22,1.3,'#9a5037');box(0,.76,-.52,.44,.15,.05,'#452619');
 if(Insects.has(insectBook,2))for(let i=0;i<=insectBook.care[2];i++){
  const a=time*2+i*1.6,x=Math.sin(a),y=1.74+.28*Math.cos(a*3),z=Math.cos(a);
  box(x,y,z,.28,.19,.22,'#ffcc35');box(x,y,z,.1,.2,.23,'#48290b');box(x,y+.15,z,.15,.08,.4,'#c0fffe')
 }
}
function drawSites(w){
 if(!creative)return;
 for(const k of Object.keys(siteSpecs)){
  const p=trip[k];if(!p||parkDistance(p)>52||!standingSite(k,p))continue;
  const box=roadBoxes(w,p.x+.5,p.y,p.z+.5,p.dir*Math.PI/2);
  if(k==='museum')drawMuseum(box);
  if(k==='hive')drawHive(box);
  if(k==='pad')drawHelipad(box)
 }
}

function natureUI(note=''){
 for(const k of Object.keys(siteSpecs)){
  const p=trip[k];
  $(k+'Panel').classList.toggle('hidden',!creative);
  $(k+'Build').textContent=(p?'正面に移す':'正面に建てる')+'　'+siteSpecs[k].slice(0,2).map(n=>2*n+1).join('×');
  $(k+'Status').textContent=p?'現在地から '+Math.round(parkDistance(p))+'m　'+(siteReady(k)?'利用できます':'近くの空き地で利用してね'):'平らな地面で建ててね'
 }
 $('takeOff').disabled=!siteReady('pad');
 $('seasonPanel').classList.toggle('hidden',SKYLAND);
 $('seasonList').textContent=seasons.map((name,i)=>name+'　'+(trip.rare&1<<i?'✓ ':'◇ ')+seasonalFish[i]+'　'+(trip.rare&16<<i?'✓ ':'◇ ')+seasonalBugs[i]+'（'+Insects.places[seasonalPlaces[i]]+'）').join('\n');
 $('seasonNow').textContent=seasons[currentSeason()]+'・'+skies[currentWeather()]+'　魚は釣りでまれに発見。雨や雪の日は確率アップ！ 虫は雷雨以外の日に昆虫採集へ。';
 $('hiveHint').textContent=Insects.has(insectBook,2)?'ミツバチの仲良し度 '+insectBook.care[2]+' / 3　巣の近くであと '+Math.max(0,beeTime()-(trip.nectar||0))+' 秒。虫かごで育てると早くなるよ。':'昆虫採集の花畑でミツバチを捕まえよう。';
 $('honey').disabled=!siteReady('hive')||!(trip.nectar>=beeTime());
 $('honeySell').disabled=!trip.honey;
 $('honeyStock').textContent='🍯 ハチミツ ×'+(trip.honey||0);
 const n=trip.display?.length||0;
 $('museumTitle').textContent='🏛 自然博物館　'+n+' / 30'+(n===30?' 🏆 金のトロフィー':'');
 if($('museumPanel').open)galleryUI();
 if(note)$(note[0]+'Status').textContent=note[1]
}
function galleryUI(){
 const box=$('gallery'),ready=siteReady('museum');
 box.replaceChildren();
 for(let i=0;i<30;i++){
  const b=document.createElement('button'),known=exhibitKnown(i),added=trip.display?.includes(i);
  b.disabled=!ready||!known||added;
  b.textContent=(added?'✓ ':'')+exhibitName(i);
  if(known){
   if(i<12)b.prepend(insectIcon(i));
   else if(i<24){
    const icon=document.createElement('canvas');icon.width=20;icon.height=13;drawCatch(icon,Angling.fish[i-12],true);b.prepend(icon)
   }else b.style.borderLeft='8px solid '+mineralColors[i-24];
   if(added)b.classList.add('donated')
  }
  b.onclick=()=>natureUI(['museum',donate(i)?exhibitName(i)+'を展示したよ！':'展示できませんでした']);
  box.append(b)
 }
}
function installNature(){
 $('takeOff').onclick=()=>{if(!launchHelicopter())natureUI(['pad','ヘリポートの近くで周りを空けてね'])};
 for(const k of Object.keys(siteSpecs))$(k+'Build').onclick=()=>natureUI([k,placeSite(k)]);
 $('museumPanel').ontoggle=()=>{if($('museumPanel').open)galleryUI()};
 $('honey').onclick=()=>natureUI(['hive',harvestHoney()?'ハチミツ ＋1':'収穫できませんでした']);
 $('honeySell').onclick=()=>natureUI(['hive',trip.honey>0&&claimTrip('honey',trip.honey-1,1)?'売上 ＋1コイン':'販売できませんでした']);
 $('bugDialog').addEventListener('close',()=>natureUI())
}
