// Display animals use the game's articulated models, independently of wild spawns.
const Exhibits = (() => {
  const themes = [
    ['草原', 'ウシ・ヒツジ', 'cow', 'sheep'],
    ['森', 'シカ・キツネ', 'deer', 'fox'],
    ['高原', 'ウマ・ヤギ', 'horse', 'goat'],
    ['サンゴ礁', 'オレンジと青の熱帯魚', 'clown', 'tang'],
    ['沿岸', 'ウミガメ・マダイ', 'turtle', 'tai'],
    ['外洋', 'イルカ・アジ', 'dolphin', 'aji']
  ];
  const index = p => (p.type===6?3:0)+(p.theme||0);
  function pose(c,i,water,time,elapsed,dir) {
    const phase=time*(water?.49:.28)+i*2.4;
    const gather=Math.max(0,Math.min(1,elapsed/1.8,(8-elapsed)/2));
    const u=Math.sin(phase)*2.85,v=Math.cos(phase)*1.32;
    const x=u+(i*2.35-2.35-u)*gather;
    const z=v+(-1.86-v)*gather;
    const y=water?1.65+i*.5+.35*Math.sin(time*1.1+i)+gather*.36:.15;
    const angle=Math.atan2(2.85*Math.cos(phase),-1.32*Math.sin(phase));
    const target=water?Math.PI+(i===2?1.18:-1.18)+.18*Math.sin(time*2+i):Math.PI;
    c.yaw=dir*Math.PI/2+angle+Math.atan2(Math.sin(target-angle),Math.cos(target-angle))*gather;
    c.t=time;c.ph=time*(water?5:3.5)+i;
    c.speed=water?1:.84*(1-gather);
    c.mode=!water&&gather===1?'graze':'idle';
    c.pitch=water?.1*Math.sin(phase*2):0;
    return [x,y,z];
  }
  function enclosure(box,water,theme,time,near) {
    const wood='#865334',cream='#ffe4a0',teal='#155574';
    if(water){
      box(0,.26,0,10.7,.52,6.7,teal);
      box(0,.55,0,10.3,.12,6.3,'#efd898');
      for(let j=0;j<4;j++){
        box(0,1+j*.85,3.07,10.2,.87,.08,['#14507a','#13608d','#1c78a0','#2597ae'][j]);
      }
      box(0,2.31,3.18,10.4,3.74,.16,['#127ea2','#206e95','#1e497e'][theme]);
      box(0,4.25,0,10.7,.27,6.68,teal);
      for(const k of [-1,1]){
        box(0,4,k*3.18,10.46,.15,.18,'#8cf5ff');
        for(const j of [-1,1])box(j*5.18,2.31,k*3.18,.24,3.79,.24,teal);
      }
      for(let i=0;i<9;i++){
        const x=i-4,z=i%2?2.45:1.8,h=.44+(i*7%5)*.21;
        box(x,.69,z,.87,.3,.83,i%2?'#497591':'#85a2ac');
        const col=theme===0?(i%2?'#ff7377':'#faaf43'):'#46d9a1';
        box(x,.76+h/2,z,.15,h,.16,col);
        box(x+.14,.75+h*.56,z,.42,.13,.15,col);
        box(x+.32,.85+h*.56,z,.11,.24,.15,col);
      }
      if(near)for(let i=0;i<14;i++){
        const y=.73+(time*.78+i*.51)%3.24;
        box((i%2?4:-4)+Math.sin(i+y*2)*.24,y,-.8+i%3,.074,.075,.074,'#adfaff');
      }
    }else{
      box(0,.07,0,10.8,.15,6.8,['#8ac85c','#639750','#a4ba64'][theme]);
      for(const k of [-1,1]){
        for(let x=-5;x<=5;x+=2)box(x,.62,k*3,.17,1.24,.17,wood);
        for(const y of [.39,.86]){
          box(0,y,k*3,10,.13,.12,cream);
          box(k*5,y,0,.12,.13,6,cream);
        }
        box(k*5,.62,0,.17,1.24,.17,wood);
        box(k*3.95,1.44,2,.47,2.65,.47,wood);
        box(k*3.95,3,2,2.2,1.35,2.1,theme===1?'#29734b':'#478c45');
        box(k*3.95,3.94,2,1.44,.87,1.4,'#79be4a');
        box(k*3.9,.49,-1.84,1.12,.68,.87,'#e6ad42');
        box(k*3.9,.84,-1.84,.25,.045,.89,cream);
      }
    }
  }
  return {themes,index,pose,enclosure};
})();
