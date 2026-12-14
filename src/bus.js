'use strict';
const Bus=(()=>{
  // Breadth first, one edge per seven-block road section.
  function routes(tiles,start){
    const paths=new Map();
    if(!start?.stop||!tiles.includes(start))return paths;
    paths.set(start,[start]);
    for(const [p,path] of paths){
      for(const q of tiles){
        if(paths.has(q)||q.y!==p.y||q.kind===2)continue;
        const dx=Math.abs(q.x-p.x),dz=Math.abs(q.z-p.z);
        if(!(dx===7&&!dz||dz===7&&!dx))continue;
        const axis=dx?1:0;
        if(!p.kind&&p.dir%2!==axis||!q.kind&&q.dir%2!==axis)continue;
        paths.set(q,[...path,q]);
      }
    }
    return paths;
  }
  function stop(box){
    box(2.6,.05,0,.8,.025,5,'#ffbe34');
    box(2.75,1.24,1.8,.11,2.48,.11,'#20364b');
    box(2.75,2.22,1.8,1,1,.14,'#139d93');
    box(2.75,2.22,1.8,.74,.58,.16,'#fff0ce');
    box(2.75,2.31,1.8,.6,.23,.18,'#20364b');
    for(const k of [-1,1]){
      box(2.75+k*.23,1.92,1.8,.14,.19,.18,'#20364b');
      box(2.75,.29,-.6+k*.78,.4,.54,.15,'#20364b');
    }
    box(2.75,.58,-.6,.7,.14,2.2,'#dd8041');
    box(3.05,.95,-.6,.12,.57,2.2,'#ffa752');
  }
  function vehicle(box,brake,door){
    const teal='#089990',white='#fff1c9',dark='#14283c',gold='#ffb92e';
    box(0,.48,0,1.84,.4,4.12,teal);
    box(0,.84,0,1.85,.44,4.08,white);
    box(0,1.04,0,1.87,.1,4.1,gold);
    box(0,2.19,0,1.88,.24,4.14,teal);
    box(0,2.34,0,1.8,.1,4,white);
    box(0,2.44,-.49,1.18,.14,1.28,'#abc3cd');
    for(const k of [-1,1]){
      box(0,2.18,2.08*k,1.28,.26,.05,dark);
      for(let i=-2;i<=2;i++)box(i*.18,2.18,2.112*k,.11,.12,.025,gold,0,30);
      box(0,.49,2.075*k,1.82,.12,.05,dark);
      box(0,.73,2.06*k,.46,.18,.06,gold);
      for(const j of [-1,1]){
        box(j*.67,.78,2.06*k,.27,.22,.06,k>0?white:brake?'#ff4339':'#992338',0,k>0||brake?30:0);
        box(j*.86,1.57,k*1.97,.13,1.08,.13,white);
        box(j*.84,.39,1.32*k,.26,.68,.68,dark);
        box(j*.84,.39,1.32*k,.29,.39,.39,'#bad2de');
      }
      for(const z of [-.85,.25,1.6])box(k*.89,1.57,z,.08,1.06,.075,teal);
      box(.95,1.22,.92+k*(.23+door*.48),.06,1.74,.45,dark);
      box(.99,1.56,.92+k*(.23+door*.48),.03,.85,.36,'#5691ab');
    }
  }
  return {routes,stop,vehicle};
})();
