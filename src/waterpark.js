// Local coordinates: the pool faces the entrance, the starting tower is at the back.
const WaterPark = (() => {
  const tau = Math.PI * 2;
  function chute(t) {
    const s = Math.sin(Math.PI * t);
    return { u: 2.5 * s * s, y: .68 + 6 * (1 - t * t * (3 - 2 * t)), v: 9 - 11.5 * t };
  }
  function advance(t, speed, dt) {
    const slope = 36 * t * (1 - t);
    const length = Math.hypot(11.5, slope, 2.5 * Math.PI * Math.sin(tau * t));
    speed = Math.min(8, speed + dt * (14 * slope / length - .17 * speed));
    return { t: Math.min(1, t + dt * speed / length), speed };
  }
  function pool(box, beam, time, low) {
    const white = '#fff5dd', blue = '#128cae', yellow = '#ffba35';
    box(0,.28,-5.5,10.6,.56,8.6,blue);
    box(0,.59,-5.5,10,.12,8,'#26c9e6');
    for (const k of [-1,1]) {
      box(5.14*k,.62,-5.5,.48,.38,8.6,white);
      box(0,.62,-5.5+4.16*k,9.8,.38,.46,white);
      for (let j=-2;j<=2;j++) box(2*j,.825,-5.5+4.16*k,.86,.04,.46,blue);
    }
    for (let j=0;j<16;j++) {
      box(4*Math.sin(j*13)+.3*Math.sin(time+j),.66,-8.8+(j*3%16)*.43,.62,.015,.08,'#a8faff');
    }
    box(0,6.5,9,3.6,.32,2.4,blue);
    for (const k of [-1,1]) {
      box(k*1.52,3.3,9,.3,6.6,.33,blue);
      box(k*1.52,7.08,9,.19,.96,2.4,yellow);
      box(k*.52,3.35,10.23,.12,6.7,.12,white);
    }
    for (let i=0;i<14;i++) box(0,.28+i*.47,10.23,1,.1,.12,yellow);
    const n=low?18:30;
    let prev=chute(0);
    for (let i=1;i<=n;i++) {
      const next=chute(i/n);
      beam(prev,next,0,-.13,2.48,.25,blue);
      beam(prev,next,0,.015,2.09,.07,i%4?'#4ae1ff':'#c3faff');
      for (const k of [-1,1]) beam(prev,next,1.17*k,.24,.29,.61,i%4?yellow:white);
      if (i%(n/3)===0 && i<n) box(next.u,next.y/2-.12,next.v,.45,next.y-.24,.45,blue);
      prev=next;
    }
  }
  function fountain(box, time, off, low) {
    const stone='#53759b', trim='#ffe4a2';
    box(0,.16,0,5.9,.32,5.9,stone);
    box(0,.34,0,5.52,.07,5.52,'#2ac7df');
    for (let j=0;j<4;j++) {
      const a=j*tau/4;
      box(Math.sin(a)*2.88,.38,Math.cos(a)*2.88,6.08,.35,.32,trim,a);
    }
    box(0,.96,0,.76,1.3,.76,stone);
    box(0,1.62,0,1.9,.22,1.9,trim,Math.PI/4);
    box(0,1.82,0,.55,.35,.55,stone);
    if (off) return;
    const count=low?8:14;
    for (let j=0;j<8;j++) {
      const a=j*tau/8;
      for (let i=0;i<count;i++) {
        const t=(i/count+time*.86+j*.12)%1, r=.16+t*2.26;
        box(Math.sin(a)*r,2+6*t-7.6*t*t,Math.cos(a)*r,.16,.24,.16,i%3?'#51dfff':'#cdffff');
      }
    }
    box(0,3.12,0,.22,2.3+Math.sin(time*3)*.35,.22,'#91f6ff');
  }
  return { chute, advance, pool, fountain };
})();
