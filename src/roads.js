'use strict';

// Cells are centered on a block, with 3 more blocks on each side.
const Roads = (() => {
  const colors=['#ec453e','#168eee','#ffb629','#49b878'];
  const limit=64;
  function valid(data,w,h){
    if(!data||(data.served!==undefined&&(!Number.isSafeInteger(data.served)||data.served<0))||!Number.isInteger(data.color)||!colors[data.color]||
       !Array.isArray(data.tiles)||data.tiles.length>limit)return false;
    for(let i=0;i<data.tiles.length;i++){
      const p=data.tiles[i];
      if(!p||![p.x,p.y,p.z,p.dir,p.kind].every(Number.isInteger)||
         p.x<3||p.x>=w-3||p.z<3||p.z>=w-3||p.y<2||p.y>=h-3||
         p.kind<0||p.kind>2||p.dir<0||p.dir>3||
         (p.stop!==undefined&&(p.kind!==0||typeof p.stop!=='boolean'))||
         (p.done!==undefined&&(p.kind!==2||typeof p.done!=='boolean')))return false;
      for(let j=0;j<i;j++)if(overlap(p,data.tiles[j]))return false;
    }
    return true;
  }
  function overlap(a,b){
    return a.y===b.y&&Math.abs(a.x-b.x)<7&&Math.abs(a.z-b.z)<7;
  }
  function at(tiles,x,y,z){
    for(const p of tiles)if(p.y===y&&x>=p.x-3&&x<p.x+4&&z>=p.z-3&&z<p.z+4)return p;
    return null;
  }
  // Alternate the two perpendicular directions, with a short amber phase.
  function light(time,axis){
    const phase=(time+axis*6)%12;
    return phase<4.8?0:phase<6?1:2;
  }
  function blocked(tiles,time,x,y,z,nx,nz,line=4.6){
    for(const p of tiles){
      if(p.kind!==1||p.y!==y)continue;
      const u=x-p.x-.5,v=z-p.z-.5,U=nx-p.x-.5,V=nz-p.z-.5;
      if(Math.abs(U)<3.5&&Math.abs(v)>=line&&Math.abs(V)<line&&light(time,0)===2)return true;
      if(Math.abs(V)<3.5&&Math.abs(u)>=line&&Math.abs(U)<line&&light(time,1)===2)return true;
    }
    return false;
  }
  function parked(p,x,z,heading){
    const a=p.dir*Math.PI/2,s=Math.sin(a),c=Math.cos(a);
    const u=(x-p.x-.5)*c-(z-p.z-.5)*s,v=(x-p.x-.5)*s+(z-p.z-.5)*c;
    const angle=heading-a,side=Math.abs(Math.sin(angle)),along=Math.abs(Math.cos(angle));
    return side<Math.sin(Math.PI/12)&&Math.abs(u)+.76*along+1.35*side<1.52&&Math.abs(v)+1.35*along+.76*side<2.56;
  }
  // Test the car's oriented footprint against each nearby block square.
  function clear(x,y,z,angle,read,floor,tiles,bus=false){
    const width=bus?1:.76,length=bus?2.14:1.35;
    const s=Math.sin(angle),c=Math.cos(angle),a=Math.abs(s),b=Math.abs(c);
    const rx=width*b+length*a,rz=width*a+length*b;
    // Check signposts in the same local coordinates as the car body.
    for(const p of tiles){
      const u=x-p.x-.5,v=z-p.z-.5;
      if((!p.kind&&!p.stop)||p.y!==y||Math.abs(u)>5||Math.abs(v)>5)continue;
      let dx,dz;
      if(p.stop){
        const t=p.dir*Math.PI/2,side=p.dir%2?rz:rx,along=p.dir%2?rx:rz;
        if(Math.abs(u*Math.cos(t)-v*Math.sin(t)-2.75)<.36+side&&Math.abs(v*Math.cos(t)+u*Math.sin(t))<2+along)return false;
        continue;
      }else if(p.kind===1){
        dx=u-Math.sign(u||1)*3;dz=v-Math.sign(v||1)*3;
      }else{
        const a=p.dir*Math.PI/2;
        dx=u+2.66*Math.cos(a)-2.72*Math.sin(a);
        dz=v-2.66*Math.sin(a)-2.72*Math.cos(a);
      }
      if(Math.abs(dx*c-dz*s)<width+.1&&Math.abs(dx*s+dz*c)<length+.1)return false;
    }
    for(let X=Math.floor(x-rx);X<=Math.floor(x+rx);X++)
      for(let Z=Math.floor(z-rz);Z<=Math.floor(z+rz);Z++){
        const u=X+.5-x,v=Z+.5-z;
        if(Math.abs(u*c-v*s)>=width+.5*(a+b)||Math.abs(u*s+v*c)>=length+.5*(a+b))continue;
        if(!floor(X,y-1,Z)||read(X,y,Z)||read(X,y+1,Z)||(bus&&read(X,y+2,Z)))return false;
      }
    return true;
  }
  function surface(box,p,time,near){
    const line='#f9f2db',ink='#243349',gold='#ffbf2d';
    box(0,.014,0,7,.028,7,'#45505d');
    if(p.kind===0){
      for(const k of [-1,1]){
        box(3.12*k,.04,0,.13,.02,7,line);
        box(0,.04,1.75*k,.13,.02,1.72,gold);
      }
    }else if(p.kind===1){
      for(let i=0;i<4;i++){
        const a=i*Math.PI/2,s=Math.sin(a),c=Math.cos(a);
        const x=3*(s+c),z=3*(c-s);
        box(x,1.42,z,.14,2.84,.14,ink);
        box(x,2.68,z,.56,1.36,.48,ink,a);
        const signal=light(time,(i+p.dir)%2);
        for(let j=0;j<3;j++)box(x+.247*s,2.28+j*.4,z+.247*c,.36,.32,.055,
          j===signal?['#3aff92',gold,'#ff3838'][j]:'#0e1721',a,j===signal?30:0);
        box(3.34*s,.043,3.34*c,5.6,.022,.12,line,a);
        if(near)for(let j=-3;j<=3;j++)box(2.61*s+j*.73*c,.044,2.61*c-j*.73*s,.39,.023,.95,line,a);
      }
    }else{
      const edge=p.done?'#79f299':line;
      box(0,.034,0,3.12,.012,5.2,'#246cb1');
      for(const k of [-1,1]){
        box(k*1.6,.05,0,.14,.02,5.36,edge);
        box(0,.05,k*2.62,3.32,.02,.14,edge);
      }
      box(-.48,.05,0,.22,.02,2,line);
      box(.46,.05,.48,.21,.02,1,line);
      for(const z of [0,.91])box(0,.05,z,1,.02,.2,line);
      box(-2.66,1.14,2.72,.12,2.28,.12,ink);
      box(-2.66,2.32,2.72,1.16,1.24,.14,p.done?'#198354':'#1367ae');
      box(-2.92,2.32,2.72,.14,.84,.16,line);
      box(-2.4,2.54,2.72,.14,.42,.16,line);
      for(const y of [2.33,2.72])box(-2.66,y,2.72,.6,.12,.16,line);
    }
  }
  function car(box,body,brake,spin,steer){
    const dark='#1b2939',rim='#a4c4cd',window='#315574';
    box(0,.38,0,1.34,.32,2.63,dark);
    box(0,.63,0,1.45,.43,2.62,body);
    box(0,.88,.89,1.36,.13,.64,body);
    box(0,1.06,-.18,1.28,.52,1.5,window);
    box(0,1.36,-.2,1.36,.13,1.56,body);
    box(0,1.32,-1.015,1.34,.055,.18,body);
    box(0,.47,-1.335,1.32,.075,.055,rim);
    box(0,.66,-1.327,.43,.15,.036,'#fff4cf');
    box(0,.59,1.324,.56,.19,.04,dark);
    for(const k of [-1,1]){
      box(k*.5,.72,1.324,.32,.18,.046,'#fffac9');
      box(k*.5,.72,-1.324,.34,.18,.048,brake?'#ff593d':'#a91d31',0,brake?30:0);
      box(k*.714,.98,.49,.22,.13,.18,body);
      for(const z of [-.88,-.21,.51])box(k*.631,1.07,z,.06,.55,.087,body);
      box(k*.647,.81,.03,.05,.45,.025,dark);
      for(const z of [-.84,.84]){
        const turn=z>0?steer*.39:0;
        box(k*.67,.34,z,.23,.56,.56,'#18202c',turn);
        box(k*.67,.34,z,.26,.33,.33,rim,turn);
        box(k*.67,.34+.095*Math.sin(spin),z+.095*Math.cos(spin),.28,.087,.087,dark,turn);
      }
    }
  }
  return {colors,limit,valid,overlap,at,light,blocked,parked,clear,surface,car};
})();
