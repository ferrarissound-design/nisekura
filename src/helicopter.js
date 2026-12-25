function drawHelipad(box){
 box(0,.035,0,6.9,.07,6.9,'#425263');
 for(const i of [-1,1]){
  box(1.05*i,.08,0,.42,.04,3.3,'#fff4b6');
  box(3*i,.08,0,.15,.04,6,'#ffb635');
  box(0,.08,3*i,6,.04,.15,'#ffb635');
  for(const j of [-1,1])box(3*i,.18,3*j,.24,.26,.24,'#ffe779')
 }
 box(0,.08,0,2,.04,.4,'#fff4b6');
 if(cart?.kind!=='heli')helicopterBody(box,0)
}
function helicopterBody(box,rotation){
 const red='#ed533b',white='#ffeeca',dark='#243945',blue='#65bacc';
 box(0,.88,0,1.55,.94,2.18,red);
 box(0,1.14,.75,1.41,.68,1.16,blue);
 box(0,.65,1.1,1.38,.32,.55,white);
 box(0,1.58,0,1.26,.25,1.72,white);
 box(0,1.25,-1.73,.26,.29,1.86,red);
 box(0,1.55,-2.58,.16,.8,.4,white);
 box(.12,1.56,-2.58,.15,.38,.38,dark);
 for(const s of [-1,1]){
  box(s*.79,1.15,.13,.05,.52,1.28,blue);
  box(s*.68,.18,0,.12,.13,2.4,dark);
  for(const z of [-.6,.6])box(s*.68,.36,z,.12,.38,.14,dark)
 }
 box(0,1.86,0,.21,.36,.21,dark);
 for(let i=0;i<2;i++)box(0,2.07,0,5.2,.08,.18,dark,rotation+i*Math.PI/2)
}
function launchHelicopter(){
 if(!paused||cart||riding||!siteReady('pad')||!canPlay())return false;
 const p=trip.pad;
 yaw=p.dir*Math.PI/2;pitch=-.38;
 Object.assign(player,{x:p.x+.5,y:p.y+1,z:p.z+.5});
 cart={kind:'heli',cam:6,heading:yaw,speed:0};
 document.body.classList.add('on-track');document.body.classList.add('airborne');
 stepEye=vy=0;ground=flying=false;dig=null;eggSp=-1;clearInput();refresh();play();
 toast('🚁 上昇・下降で高さを調整。着陸は地面の近くで！');return true
}
// Require continuous support under the cabin and both skids, including corners.
function heliFloor({x,z},y){
 for(let i=Math.floor(x-1);i<=Math.floor(x+1);i++)
  for(let k=Math.floor(z-1);k<=Math.floor(z+1);k++)
   if(!roadFloor(i,y,k,peek))return false;
 return true
}
function landHeli(){
 if(paused||cart?.kind!=='heli')return;
 const y=Math.floor(player.y+.05);
 for(let i=y-1;i>=y-2;i--){
  if(i<1||!heliFloor(player,i))continue;
  const target={...player,y:i+1};
  if(!collides(target)&&heliClear(target)){
   player.y=i+1;leaveCart('着陸しました');flying=false;clearInput();refresh();dirty=true;return true
  }
 }
 toast('平らな地面の高さ2マス以内まで降りてね')
}
function heliClear({x,y,z}){
 if(x<2||z<2||y<1||y>H-3||x>W-2||z>W-2)return false;
 const x0=Math.floor(x-1.35),x1=Math.floor(x+1.35),z0=Math.floor(z-1.35),z1=Math.floor(z+1.35);
 const low=Math.floor(y),high=Math.floor(y+2.12);
 const center={x:(x0+x1)/2,y:low,z:(z0+z1)/2};
 if(touchesFacility(center,[(x1-x0)/2,(z1-z0)/2,high-low+1],'pad'))return false;
 for(let i=x0;i<=x1;i++)for(let k=z0;k<=z1;k++)
  for(let j=low;j<=high;j++)if(peek(i,j,k)!==0)return false;
 return true
}
function heliTick(dt){
 const right=joy.x+Number(!!keys.KeyD)-Number(!!keys.KeyA),forward=-joy.y+Number(!!keys.KeyW)-Number(!!keys.KeyS);
 const up=Number(!!(riseHeld||keys.Space))-Number(!!(descendHeld||keys.KeyQ));
 const v=dt*13/Math.max(1,Math.hypot(right,forward)),c=Math.cos(yaw),s=Math.sin(yaw);
 cart.heading=yaw;
 const steps=Math.ceil(dt*40);
 for(let n=0;n<steps;n++)for(const [axis,amount] of [['y',dt*up*7],['x',v*(c*right+s*forward)],['z',v*(c*forward-s*right)]]){
  if(!amount)continue;
  const p={...player,[axis]:player[axis]+amount/steps};
  if(heliClear(p)){player[axis]=p[axis];dirty=true}
 }
}
