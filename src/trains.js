// Stations refer to existing rail blocks. Only their position, line and name persist.
const railLines=[['あかね線','#ff745d'],['あおぞら線','#54c6ff'],['わかば線','#6dd989']];
const stationLimit=24,railRange=512;
function validStationName(name){
 return typeof name==='string'&&name!==''&&name.trim()===name&&Array.from(name).length<=12&&!/[\x00-\x1f\x7f]/.test(name)
}
function validStations(stops,w,h,blocks){
 if(!Array.isArray(stops)||stops.length>stationLimit)return false;
 const names=new Set(),keys=new Set();
 for(const stop of stops){
  if(!stop||typeof stop!=='object'||Array.isArray(stop))return false;
  const {x,y,z,name,line}=stop;
  if(![x,y,z,line].every(Number.isInteger)||x<0||x>=w||y<1||y>=h||z<0||z>=w||
     line<0||line>=railLines.length||!validStationName(name))return false;
  const key=x+w*(z+w*y);
  if(!isRail(blocks.get(key))||keys.has(key)||names.has(name))return false;
  keys.add(key);names.add(name)
 }
 return true
}
function stationAt(x,y,z){
 return trip.railStops?.find(p=>p.x===x&&p.y===y&&p.z===z)
}
function setStations(stops){
 if(stops.length)trip.railStops=stops;
 else delete trip.railStops
}
function removeStationRail(x,y,z){
 const p=stationAt(x,y,z);
 if(p)setStations(trip.railStops.filter(s=>s!==p))
}
function stationName(list){
 let i=1;
 while(list.some(p=>p.name==='第'+i+'駅'))i++;
 return '第'+i+'駅'
}
// Remember station registrations with the bulk history. Reject stale history
// when a name, line or stop on the affected track has since been changed.
function planStations(cells,start,plan){
 const before=[],after=[];
 if(trip.railStops)for(const [x,y,z,t,old] of cells)if(isRail(old)&&!isRail(t)){
  const p=stationAt(x,y,z);
  if(p)before.push(p)
 }
 for(const [a,b,c,line] of plan?.stops||[]){
  const name=stationName([...(trip.railStops||[]),...after]);
  after.push({x:start[0]+a,y:start[1]+b,z:start[2]+c,line,name})
 }
 return {before,after}
}
function verifyStationEdit(cells,history,undo){
 const existing=undo?history.after:history.before,adding=undo?history.before:history.after;
 const current=trip.railStops||[];
 if(current.length-existing.length+adding.length>stationLimit)return '駅は24か所までです';
 if(adding.length&&!validStations(adding,W,H,new Map(cells.map(([x,y,z,t])=>[idx(x,y,z),t]))))
  return '駅のレールと路線を確認してね';
 if(existing.some(p=>!current.includes(p))||adding.some(p=>current.some(q=>q.name===p.name)))
  return '駅の登録が変わったため中止しました';
 if(current.length)for(const [x,y,z,t,old] of cells)if(isRail(old)&&!isRail(t)){
  const p=stationAt(x,y,z);
  if(p&&!existing.includes(p))return '駅の登録が変わったため中止しました'
 }
 return ''
}
function demoRailPlan(line){
 const cells=[],stops=[];
 for(let z=0;z<31;z++)cells.push([2,0,z,RAIL]);
 for(const z of [1,15,29]){
  stops.push([2,0,z,line]);
  for(const x of [0,1,3,4])for(let k=z-1;k<=z+1;k++)cells.push([x,0,k,x===1||x===3?PAINT+7:PAINT]);
  cells.push([0,1,z,SOFA+1],[4,1,z,POT])
 }
 return {size:[5,4,31],cells,stops}
}
function trainReady(){
 return creative&&!cart&&!riding&&!dead&&!starActive&&!photoMode&&!storageBlocked&&!benchLock
}
function trainDistance(p){
 return Math.hypot(p.x+.5-player.x,p.y+.42-player.y,p.z+.5-player.z)
}
function nearestRail(){
 let best=null,dist=2.5;
 const X=Math.floor(player.x),Y=Math.floor(player.y),Z=Math.floor(player.z);
 for(let x=X-2;x<=X+2;x++)for(let z=Z-2;z<=Z+2;z++)for(let y=Y-2;y<=Y+2;y++){
  if(y<1||!inside(x,y,z)||!isRail(changes.get(idx(x,y,z))))continue;
  const d=trainDistance({x,y,z});
  if(d<dist){dist=d;best={x,y,z}}
 }
 return best
}
function editStation(current,line,name,remove=false){
 if(!trainReady()||!paused)return 'クリエイティブで乗り物を降りてね';
 const stops=trip.railStops||[];
 if(current&&!stops.includes(current))return '駅を選び直してね';
 const next=stops.filter(s=>s!==current);
 if(!remove){
  const rail=current||nearestRail();
  if(!rail)return '登録するレールの上に立ってね';
  if(!current&&stationAt(rail.x,rail.y,rail.z))return 'ここは登録済みです';
  if(!current&&stops.length>=stationLimit)return '駅は24か所までです';
  name=name.trim()||stationName(stops);
  if(!validStationName(name)||next.some(p=>p.name===name))return 'ほかの駅と違う名前を12文字以内で付けてね';
  next.splice(current?stops.indexOf(current):next.length,0,{x:rail.x,y:rail.y,z:rail.z,line,name})
 }
 if(!validStations(next,W,H,changes))return '登録する駅と路線を確認してね';
 if(!claimTrip('railStops',next))return '駅を保存できませんでした';
 return ''
}
function trainOrigin(){
 let best=null,distance=4.5;
 for(const p of trip.railStops||[]){
  const d=trainDistance(p);
  if(d<distance){best=p;distance=d}
 }
 return best
}
// Follow only reciprocal connections, using the same junctions and slopes as carts.
function trainNext(s,sign){
 const link=sign>0?s.last:s.first;
 if(link.x===undefined||!isRail(changes.get(idx(link.x,link.y,link.z))))return null;
 const next=trackAt(link.x,link.y,link.z);
 for(const dir of [1,-1]){
  const back=dir>0?next.first:next.last;
  if(back.x===s.x&&back.y===s.y&&back.z===s.z)return {s:next,sign:dir}
 }
 return null
}
function trainDestinations(origin){
 const destinations=new Map();
 if(!origin)return destinations;
 const start=trackAt(origin.x,origin.y,origin.z);
 for(const sign of [1,-1]){
  let node={s:start,sign};
  for(let hops=1;hops<=railRange;hops++){
   node=trainNext(node.s,node.sign);
   if(!node)break;
   const s=node.s,stop=stationAt(s.x,s.y,s.z);
   if(stop===origin)break;
   if(stop?.line===origin.line&&(!destinations.has(stop)||destinations.get(stop).hops>hops)){
    destinations.set(stop,{sign,hops})
   }
  }
 }
 return destinations
}
function departTrain(dest){
 if(!trainReady()||!paused)return false;
 const origin=trainOrigin(),route=trainDestinations(origin).get(dest);
 if(!route)return false;
 const s=trackAt(origin.x,origin.y,origin.z);
 cart={speed:0,heading:yaw,train:{dest,remaining:route.hops,wait:0,checked:true}};
 if(!cartPosition(s,.5,route.sign)){cart=null;return false}
 stopRace();pitch=-.22;stepEye=vy=0;ground=flying=false;dig=null;eggSp=-1;
 document.body.classList.add('on-track');clearInput();refresh();play();
 toast('🚆 '+dest.name+'行き　ジャンプで降車');return true
}
function trainTick(dt){
 const c=cart,t=c.train;
 if(!isRail(changes.get(idx(c.s.x,c.s.y,c.s.z))))return leaveCart('レールがありません');
 if(t.wait>0){t.wait-=dt;$('fly').textContent='停車中';return}
 const braking=keys.KeyS||descendHeld||joy.y>.3;
 c.speed=braking?Math.max(0,c.speed-dt*20):Math.min(9,c.speed+dt*5);
 let left=c.speed*dt;
 while(left>1e-7){
  const {s,sign,u}=c;
  const boundary=t.checked?(sign>0?1:0):.5;
  const step=Math.min(left,.09,Math.abs(boundary-u)*s.length);
  if(step>1e-7){
   if(!cartPosition(s,u+sign*step/s.length,sign))return leaveCart('障害物の手前で停車しました');
   left-=step;continue
  }
  if(!t.checked){
   t.checked=true;
   const p=stationAt(s.x,s.y,s.z);
   if(p===t.dest){noteSound(7);return leaveCart(p.name+'に到着しました')}
   if(!t.remaining)return leaveCart('路線が変わったため停車しました');
   if(p?.line===t.dest.line){
    t.wait=1.8;c.speed=0;noteSound(4);toast(p.name+'に停車　まもなく発車します');return
   }
   continue
  }
  const next=trainNext(s,sign);
  if(!next||!cartPosition(next.s,next.sign>0?0:1,next.sign))return leaveCart('線路か障害物を確認してね');
  t.checked=false;t.remaining--
 }
 $('fly').textContent=Math.round(c.speed*3.6)+' km/h'
}
function drawStationLights(w){
 if(!creative||!trip.railStops)return;
 for(const p of trip.railStops){
  if(trainDistance(p)>40)continue;
  const color=railLines[p.line][1],s=trackAt(p.x,p.y,p.z);
  for(const u of [.12,.88]){
   const q=trackPoint(s,u);
   for(const side of [-.34,.34])
    cuboid(w,q.x+q.dz*side-.07,q.y+.15,q.z-q.dx*side-.07,.14,.12,.14,color)
  }
 }
}
function drawTrain(w,c){
 const box=roadBoxes(w,player.x,player.y,player.z,c.heading);
 const color=railLines[c.train.dest.line][1];
 box(0,-.1,0,.92,.24,1.2,'#242f43');
 box(0,.24,0,.95,.51,1.23,'#dfeced');
 box(0,.47,0,.97,.14,1.25,color);
 for(const side of [-1,1]){
  box(side*.37,.24,.63,.12,.12,.04,'#fff79e');
  box(side*.42,.64,.49,.065,.24,.065,'#274159');
  for(const end of [-1,1])box(side*.33,-.22,end*.39,.12,.23,.28,'#172b39')
 }
 box(0,.59,.44,.64,.1,.24,'#2a4659');
 box(0,.65,.42,.41,.03,.14,'#79f6df')
}
function trainUI(message=''){
 if(!creative||!$('trainDesk').open)return;
 const origin=trainOrigin(),stops=trip.railStops||[],routes=trainDestinations(origin);
 const near=nearestRail(),list=$('stationList');
 $('trainSummary').textContent=(origin?'最寄り　'+origin.name+' ・ '+railLines[origin.line][0]:'駅の近くで乗車できます')+'　'+stops.length+' / '+stationLimit+'駅';
 $('trainNote').textContent=message;
 const registered=near&&stationAt(near.x,near.y,near.z);
 $('registerStation').disabled=!trainReady()||!near||!!registered;
 $('registerStation').textContent=registered?'登録済み　'+registered.name:near?'足元のレールを駅にする':'レールの上に立ってね';
 $('demoTrain').disabled=!trainReady();
 list.replaceChildren();
 function button(row,label,run){
  const b=document.createElement('button');b.textContent=label;b.onclick=run;
  b.disabled=!trainReady();row.appendChild(b)
 }
 for(const [i,[name,color]] of railLines.entries()){
  const onLine=stops.filter(p=>p.line===i);
  if(!onLine.length)continue;
  const title=document.createElement('strong');
  title.textContent=name+' ・ '+onLine.length+'駅';title.style.borderLeft='6px solid '+color;
  list.appendChild(title);
  for(const p of onLine){
   const row=document.createElement('div'),label=document.createElement('span'),route=routes.get(p);
   const status=p===origin?'乗車駅':route?route.hops+'区間':origin&&p.line===origin.line?'未接続':Math.round(trainDistance(p))+'m';
   label.textContent=p.name+'　'+status+'\nX '+p.x+'　Y '+p.y+'　Z '+p.z;row.appendChild(label);
   if(route)button(row,'乗る',()=>{if(!departTrain(p))trainUI('線路の接続と頭上を確認してね')});
   button(row,'編集',()=>stationEditor(p));
   list.appendChild(row)
  }
 }
}
let editingStation=null;
function stationEditor(p){
 editingStation=p;
 $('stationName').value=p?.name||'';
 if(p)$('railLine').value=String(p.line);
 $('stationEdit').hidden=!p;$('registerStation').hidden=!!p;
 if(p)$('stationName').focus()
}
function installTrains(){
 const line=()=>Number($('railLine').value);
 $('trainDesk').ontoggle=()=>{stationEditor(null);trainUI()};
 $('cancelStation').onclick=()=>stationEditor(null);
 $('demoTrain').onclick=()=>{
  if(!trainReady())return;
  const old=bulkUndo.at(-1),msg=buildAhead(demoRailPlan(line()));
  if(bulkUndo.at(-1)===old)return trainUI(msg);
  buildUI();
  trainUI(trainDestinations(trainOrigin()).size?'3駅を開業しました。行き先の「乗る」を押そう！':'3駅を開業しました。駅に近づいてから乗車しよう！')
 };
 function submit(remove){
  if(remove&&(!editingStation||!confirm(editingStation.name+'の登録を外しますか？ 線路は残ります。')))return;
  const why=editStation(editingStation,line(),$('stationName').value,remove);
  if(!why)stationEditor(null);
  trainUI(why||(remove?'駅の登録を外しました':'駅を保存しました'))
 }
 $('registerStation').onclick=$('updateStation').onclick=()=>submit(false);
 $('removeStation').onclick=()=>submit(true)
}
