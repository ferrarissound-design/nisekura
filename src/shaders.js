'use strict';

function createShaderSources({SEA,MIST_Y,MIST_H,MIST_K,MIST_CLEAR}){
const SKY_GLSL=`
uniform vec3 sunDir; uniform vec3 zenithCol; uniform vec3 horizonCol; uniform vec3 sunCol; uniform vec4 fogP;
uniform vec3 dirLight; uniform vec3 dirCol; uniform vec3 ambCol; uniform vec4 misc; uniform vec4 skyP; uniform vec3 deckEye; // skyP: x cloud drift (blocks), y cloud cover 0..1, z sky quality 0..2
float hash(vec2 p){vec3 p3=fract(vec3(p.xyx)*.1031);p3+=dot(p3,p3.yzx+33.33);return fract((p3.x+p3.y)*p3.z);}
float vnoise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1.,0.)),f.x),mix(hash(i+vec2(0.,1.)),hash(i+vec2(1.,1.)),f.x),f.y);}
vec3 skyColor(vec3 d){float y=d.y;vec3 c=mix(horizonCol,zenithCol,sqrt(clamp(y,0.,1.)));float s=max(dot(d,sunDir),0.);
 c+=sunCol*(.18*pow(s,5.)+.45*pow(s,40.));return mix(c,horizonCol*.9,clamp(-y*4.,0.,1.));}
vec3 caveGlow(float t){return t<1.5?vec3(.30,.55,1.):t<2.5?vec3(.72,.38,1.):t<3.5?vec3(.22,.95,.58):vec3(1.,.58,.24);}
// Light lost per block of water: red first, then green, so depth turns sand turquoise and then blue.
const vec3 WABS=vec3(.22,.055,.038);
// Shallow water is a clear, bright azure (reefs read from far away); with depth it closes in to a dark blue.
vec3 underCol(float cd){float k=smoothstep(0.,26.,cd);return mix(vec3(.09,.45,.66),vec3(.03,.15,.33),k)*min(vec3(1.),ambCol*1.5+dirCol*.35);}
// v20.3 valley mist (skyP.w = strength 0..1, mornings and evenings only): density falls off exponentially above sea level, so the
// light that crosses low ground is integrated exactly along the ray: valleys and the sea fill with mist, peaks stand clear above it.
float mistAt(vec3 rel,float wy){if(skyP.w<.001||fogP.w>.5)return 0.;float d=length(rel);
 float a=clamp((wy-rel.y-${SEA+MIST_Y}.)/${MIST_H}.,-1.,14.),b=clamp((wy-${SEA+MIST_Y}.)/${MIST_H}.,-1.,14.),e1=exp(-a),e2=exp(-b);
 float avg=abs(b-a)>.001?(e1-e2)/(b-a):e1;
 // Banks and gaps drift with the wind; the first blocks around the player stay clear.
 vec2 wp=(deckEye.xz+rel.xz)*.007+vec2(skyP.x*.004,0.);float n=vnoise(wp)*.65+vnoise(wp*2.3+7.1)*.35;
 return min(.9,(1.-exp(-${MIST_K}*max(d-${MIST_CLEAR}.,0.)*avg*(.25+1.5*n)))*skyP.w)*(1.-misc.w);}
vec3 mistCol(vec3 dir){float l=max(max(horizonCol.r,horizonCol.g),horizonCol.b);
 return mix(horizonCol,vec3(.93,.95,.98)*l,.45)+sunCol*.3*pow(max(dot(dir,sunDir),0.),6.);}
vec3 fogMix(vec3 c,vec3 rel,float wy){float d=length(rel);vec3 dir=rel/max(d,.001);
 // Underwater (fogP.w = 1 + camera depth): colours shift toward blue-green with distance; light glows from the surface above.
 if(fogP.w>.5){float cd=fogP.w-1.,k=smoothstep(0.,26.,cd);vec3 u=underCol(cd)+dirCol*.07*pow(max(dir.y,0.),3.)*(1.-k);
  u*=1.-.85*misc.w;return mix(c*exp(-WABS*d*.35),u,1.-exp(-d*mix(.03,.07,k)));}
 float f=1.-exp(-pow(d/fogP.x,1.6));f*=1.-.45*clamp((wy-${SEA+25}.)/140.,0.,1.);f=max(f,smoothstep(fogP.y,fogP.z,d));
 vec3 r=mix(c,mix(skyColor(normalize(vec3(dir.x,max(dir.y,0.)*.25+.01,dir.z))),vec3(.022,.03,.056),misc.w),clamp(f,0.,1.));
 return mix(r,mistCol(dir),mistAt(rel,wy));}
vec3 faceNormal(float f){return f<.5?vec3(1.,0.,0.):f<1.5?vec3(-1.,0.,0.):f<2.5?vec3(0.,1.,0.):f<3.5?vec3(0.,-1.,0.):f<4.5?vec3(0.,0.,1.):f<5.5?vec3(0.,0.,-1.):vec3(0.,1.,0.);}
// Shared broad cloud field: two noise octaves, world anchored, same wind as the visible deck.
// Detail octaves remain sky-only; ground penumbrae deliberately use the broad silhouette.
float deckBroad(vec2 p){vec2 q=p/820.+vec2(3.1,1.7);return .5*vnoise(q)+.25*vnoise(q*2.07+vec2(11.3,7.9));}
float cloudSun(vec3 w){
 if(skyP.z<.5||sunDir.y<=0.)return 1.;
 float dy=max(0.,520.-w.y);
 vec2 p=w.xz+sunDir.xz*(dy/max(sunDir.y,.18))-vec2(skyP.x,0.);
 float th=.67-skyP.y*.27;
 // A wider penumbra and a stronger core make the moving shade visible at walking height.
 float cover=smoothstep(th-.10,th+.13,deckBroad(p));
 return 1.-cover*.58*smoothstep(.005,.16,sunDir.y)*smoothstep(0.,50.,dy);
}
// Sun (or moon) direct light plus a sky/ground ambient. Faces under a roof keep only drifting canopy gaps.
vec3 lighting(vec3 n,float shade,vec3 w,float soft){
 float nd=mix(max(dot(n,dirLight),0.),.3+.45*max(dirLight.y,0.),soft);vec3 amb=ambCol*(.8+.2*n.y);
 float cloud=1.-cloudSun(w);
 // Under clouds the sky fill turns a little cooler while direct sunlight softens.
 amb*=mix(vec3(1.),vec3(.82,.88,1.),cloud*.55);
 if(shade>.5){vec2 p=floor(w.xz*8.)/8.*.42+misc.y*vec2(.11,.06)*(.4+misc.z);float g=vnoise(p)*.65+vnoise(p*2.7+5.3)*.35;nd*=smoothstep(.56,.66,g)*step(.5,n.y)*.95;amb*=.76;}
 return amb+dirCol*nd*(1.-cloud);}
float caustic(vec2 p,float t){p=floor(p*16.)/16.;vec2 q=p*.62+vec2(sin(p.y*.37+t*.4),cos(p.x*.41-t*.33))*.35;
 float a=vnoise(q+vec2(t*.23,t*.13)),b=vnoise(q*1.31+vec2(-t*.17,t*.21)+5.3);return pow(clamp(1.-abs(a-b)*3.2,0.,1.),5.);}
// ---- Sky cloud layers (also used for reflections). Both are flat layers seen in perspective; the lower one is a patchy deck lit from the sun's side.
float cfbm(vec2 p,float oct){float s=0.,a=.5;for(int i=0;i<4;i++){if(float(i)>=oct)break;s+=a*vnoise(p);p=p*2.07+vec2(11.3,7.9);a*=.5;}return s;}
// Mid deck: rgb + alpha. q = sky quality (0 unlit and cheap, 1 lit, 2 finer detail).
vec4 skyDeck(vec3 d,float q){
 if(d.y<.02)return vec4(0.);
 float hz=smoothstep(.02,.24,d.y),oct=q>1.5?4.:q>.5?3.:q<-.5?1.:2.;
 vec2 p=deckEye.xz+d.xz/max(d.y,.02)*max(0.,520.-deckEye.y)-vec2(skyP.x,0.),pn=p/820.+vec2(3.1,1.7);
 float n=cfbm(pn,oct),th=.67-skyP.y*.27;
 if(q>.5)n-=.07*(1.-vnoise(p/175.));
 float dens=smoothstep(th,th+.26,n);
 if(dens<.01)return vec4(0.);
 float lit=.7;
 if(q>.5){vec2 sd=sunDir.xz/max(sunDir.y,.25);float nS=cfbm(pn+sd*.11,oct-1.);lit=clamp(.78+(nS-n)*4.6-.22*smoothstep(0.,.3,n-th),0.,1.);}
 vec3 litC=ambCol*.95+dirCol*.95,shC=ambCol*vec3(.74,.80,.98)*.9;
 vec3 c=mix(shC,litC,lit);
 c=mix(c,horizonCol*1.05,smoothstep(.5,0.,d.y)*.45);
 float sl=pow(max(dot(d,sunDir),0.),6.)*(1.-smoothstep(0.,.35,n-th))*.55;
 c+=sunCol*sl;
 return vec4(c,dens*hz*.97);}
// High thin streaks (cirrus), stretched along the wind.
vec4 skyCirrus(vec3 d){
 if(d.y<.04)return vec4(0.);
 vec2 p=d.xz/(d.y+.16)*900.-vec2(skyP.x*.35,skyP.x*.06);
 float n=cfbm(vec2(p.x/2700.,p.y/640.)+vec2(7.7,2.3),3.);
 float a=smoothstep(.5-skyP.y*.08,.76,n)*.5*smoothstep(.04,.3,d.y);
 vec3 c=(ambCol*.95+dirCol*.8)*1.08;
 return vec4(c,a);}`;
// ---- Water. Shared by the near voxel water and the far LOD sea so both read the same at the seam.
const WATER_GLSL=`
uniform float wq;
// Value noise with its analytic gradient (one lookup set gives a slope).
vec3 noiseD(vec2 p){vec2 i=floor(p),f=fract(p),u=f*f*(3.-2.*f),du=6.*f*(1.-f);float a=hash(i),b=hash(i+vec2(1.,0.)),c=hash(i+vec2(0.,1.)),d=hash(i+vec2(1.,1.));
 return vec3(a+(b-a)*u.x+(c-a)*u.y+(a-b-c+d)*u.x*u.y,du*(vec2(b-a,c-a)+(a-b-c+d)*u.yx));}
// One wave train; it fades out once a pixel covers about half its wavelength (fp = blocks per pixel), so far water never aliases into stripes.
vec2 wv(vec2 p,vec2 d,float k,float a,float ph,float t,float fp){return d*(a*cos(dot(p,d)*k-t*sqrt(9.8*k)*.75+ph)*clamp(1.6-fp*k*1.3,0.,1.));}
// Surface slope: wave trains in irregular directions and non-harmonic lengths, broken up by drifting noise.
vec2 waveSlope(vec2 p,float t,float fp,float amp){
 // The long swells come in groups, so their crests break into patches instead of running in straight lines.
 float grp=vnoise(p*.021+t*vec2(.012,.007)),grp2=vnoise(p*.033-t*vec2(.009,.014)+4.7);
 vec2 s=wv(p,vec2(.82,.57),.19,.11*(.3+.7*grp*grp),0.,t,fp)+wv(p,vec2(.30,.95),.31,.09*(.3+.7*grp2*grp2),1.3,t,fp)+wv(p,vec2(.97,-.24),.53,.055,4.1,t,fp)
  +wv(p,vec2(-.55,.83),.83,.045,2.2,t,fp)+wv(p,vec2(.64,-.77),1.37,.035,.7,t,fp);
 #ifndef WATER_LITE
 if(wq>.5){float f1=clamp(1.6-fp*.8,0.,1.),f2=clamp(1.6-fp*1.9,0.,1.);
  if(f1>0.)s+=noiseD(p*.6+t*vec2(.23,.15)).yz*.6*.16*f1;
  if(wq>1.5&&f2>0.)s+=noiseD(p*1.45-t*vec2(.19,.31)+7.3).yz*1.45*.07*f2;}
 #endif
 return s*amp;}
// Surface shading for a pixel with view v, slope g, depth D and sandy bed share: rgb = reflection*F + in-scatter + sun glint,
// a = how much the water hides what lies below (Fresnel plus haze along the path to the bed).
vec4 waterShade(vec3 v,vec2 g,float D,float sand,float fp,float cav){
 vec3 nrm=normalize(vec3(-g.x,1.,-g.y));float F=min(.02+.98*pow(1.-max(dot(-v,nrm),0.),5.),.9);
 vec3 r=reflect(v,nrm);r.y=abs(r.y);float rough=smoothstep(.5,8.,fp),T=exp(-D/max(-v.y,.1)*.2);
 vec3 sc=mix(mix(vec3(.10,.45,.50),vec3(.18,.62,.63),sand),vec3(.025,.12,.30),smoothstep(1.,20.,D))*(ambCol+dirCol*max(dirLight.y,0.)*.8);
 sc=mix(sc,mix(vec3(.09,.40,.38),vec3(.04,.18,.27),smoothstep(1.,20.,D)),cav); // underground lakes glow a faint emerald of their own
 vec3 glint=dirCol*pow(max(dot(r,dirLight),0.),mix(900.,60.,rough))*mix(1.7,.6,rough)*(1.-cav);
 vec3 refl=mix(skyColor(r),vec3(.03,.045,.07),cav);
 #ifndef WATER_LITE
 if(skyP.z>.5&&fp<60.&&cav<.5){vec4 dk=skyDeck(r,fp>3.?-1.:0.);refl=mix(refl,dk.rgb,dk.a*.8);}  // clouds are mirrored in the sea (one octave far away)
 #endif
 return vec4(refl*F+(1.-F)*(1.-T)*sc+glint,F+(1.-F)*(1.-T));}`;
const PRECISION=`#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif
`;
// aMat packs material + 32*face (0-5 cube faces, 6 plant, 7 unlit) + 256 when the face is under a roof + 512 when it faces water.
// Water surfaces keep their shore exposure in the fraction of the material (10.00-10.45).
// Underwater decoration variants step by AQV in the material id (31 + v*AQV stays below 31.5 for v <= 7).
const AQV=.06;
const foliageGLSL=`
uniform float seasonIndex;
vec3 foliage(vec3 c){
 if(seasonIndex<.5)return mix(c,vec3(.71,.89,.37),.36);
 if(seasonIndex<1.5)return c;
 if(seasonIndex<2.5)return vec3(.55+c.g*.7,.06+c.r*1.12,.045+c.b*.22);
 return mix(c,vec3(.82,.92,1.),.63);
}`;
const mainVS=wind=>`${foliageGLSL}
attribute vec3 aPos; attribute vec3 aColor; attribute vec2 aUV; attribute float aMat;
uniform vec3 eye; uniform float yaw; uniform float pitch; uniform float aspect; uniform vec2 proj; uniform float clock; uniform float wind; uniform float fade;
varying vec3 col; varying vec2 uv; varying float mat; varying vec3 rel; varying float vClk; varying float vFace; varying float vShade; varying float vWet; varying vec3 vCave;
void main(){
float code=aMat;float cv=floor(code/1024.);code-=cv*1024.;vCave=vec3(mod(cv,8.)/7.,mod(floor(cv/8.),8.)/7.,floor(cv/64.));float wet=step(511.5,code);code-=wet*512.;float shade=step(255.5,code);code-=shade*256.;vWet=wet;float face=floor((code+.5)/32.);float m=code-face*32.;
vec3 pos=aPos;
${wind?`// Plants (grass 15/20-22, flowers 17/23-25) bend from a fixed root; leaves (5) drift. Ground, trunks and animals stay still.
if((m>14.5&&m<15.99)||(m>16.5&&m<17.99)||(m>19.5&&m<25.99)){
 float xFixed=step(.25,fract(aPos.x));
 // The two crossed quads share a stable plant cell (rounded, because v5 plants sit off-centre).
 vec2 root=floor(vec2(aPos.x-mix(aUV.x,.5,xFixed),aPos.z-mix(.5,aUV.x,xFixed))+.5);
 // Distance thinning: plants drop out randomly toward the fade distance, so far meadows cost no fill.
 float keep=1.-smoothstep(fade*.55,fade,length(root+.5-eye.xz));
 if(fract(sin(dot(root,vec2(12.9898,78.233)))*43758.5453)>keep){gl_Position=vec4(0.,0.,2.,1.);col=aColor;uv=aUV;mat=m;rel=vec3(0.);vClk=clock;vFace=face;vShade=shade;return;}
 // Gust fronts travel across the land, so neighbouring plants lean together; a small per-plant flutter rides on top.
 float phase=dot(root,vec2(1.73,2.41)),front=dot(root,vec2(.82,.57));
 float gust=pow(.5+.5*sin(front*.085-clock*(.8+wind*1.7)),2.4)*(.25+.95*wind),ripple=sin(front*.31-clock*(1.7+wind*2.2)+sin(root.y*.11)*1.8);
 float amp=m<16.?.55:m<18.?1.1:m<21.?1.65:m<22.?.9:m<23.?.55:m<24.?1.1:m<25.?1.3:.8;
 float bend=((m>16.5&&m<18.)||m>22.5)?aUV.y*aUV.y:pow(aUV.y,1.35);
 pos.xz+=(vec2(.82,.57)*(gust*(.1+.03*ripple)+.014*sin(clock*1.35+phase)*(.4+wind))+vec2(-.57,.82)*.012*sin(clock*1.9+phase*.7)*(.5+wind))*amp*bend;
}
else if(m>30.5&&face>5.5){
 // Water plants (31.x billboards) sway in the current: a slow wave runs up tall stalks, and river plants lean downstream.
 // uv.x = side + 2*(height in quarter blocks + 64*lean direction), uv.y = height above the root (see emitAquaPlant).
 float lu=mod(aUV.x,2.),cd=floor(aUV.x/2.),S=mod(cd,64.)*.25,di=floor(cd/64.),xFixed=step(.25,fract(aPos.x));
 vec2 root=floor(vec2(aPos.x-mix(lu,.5,xFixed),aPos.z-mix(.5,lu,xFixed))+.5);
 float keep=1.-smoothstep(fade*.6,fade*1.1,length(root+.5-eye.xz));
 if(fract(sin(dot(root,vec2(12.9898,78.233)))*43758.5453)>keep){gl_Position=vec4(0.,0.,2.,1.);col=aColor;uv=aUV;mat=m;rel=vec3(0.);vClk=clock;vFace=face;vShade=shade;return;}
 float vr=floor(fract(m)/${AQV}+.5),h=aUV.y,ph=dot(root,vec2(1.37,2.11));
 float amp=vr<.5?.16:vr<1.5?.24:vr<2.5?.28:vr<3.5?.05:vr<4.5?0.:vr<5.5?.035:.09;
 float bend=pow(h/max(S,.25),1.5)*min(S,6.);
 vec2 dir=di>.5?vec2(cos((di-1.)*.3927),sin((di-1.)*.3927)):vec2(cos(ph),sin(ph));
 float osc=sin(clock*.9+ph-h*.6)*.65+sin(clock*.53+ph*1.9-h*.3)*.35;
 pos.xz+=(dir*(osc*(di>.5?.45:1.)+(di>.5?.75:0.))+vec2(-dir.y,dir.x)*sin(clock*.71+ph*2.3-h*.45)*.35)*amp*bend;
}
else if(m>4.5&&m<5.5){
 // The offset depends only on the vertex position, so neighbouring leaf faces stay joined; gust fronts sway whole crowns.
 float ph=dot(aPos,vec3(.71,.37,.53)),g=.5+.5*sin(dot(aPos.xz,vec2(.82,.57))*.07-clock*(.8+wind*1.7));
 pos+=vec3(sin(clock*1.9+ph),.5*sin(clock*2.3+ph*1.3),cos(clock*1.6+ph*.8))*(.012+.03*wind)+vec3(.82,0.,.57)*g*g*.05*wind;
}`:''}
vec3 p=pos-eye;float xx=cos(yaw)*p.x-sin(yaw)*p.z;float zz=sin(yaw)*p.x+cos(yaw)*p.z;
float yy=cos(pitch)*p.y-sin(pitch)*zz;float dd=sin(pitch)*p.y+cos(pitch)*zz;
gl_Position=vec4(xx*1.35/aspect,yy*1.35,dd*proj.x-proj.y,dd);col=abs(m-5.)<.5?foliage(aColor):aColor;uv=aUV;mat=m;rel=p;vClk=clock;vFace=face;vShade=shade;}`;
// Pixel materials are evaluated in face-local UVs: no external texture/CDN requests.
const fragmentSource=PRECISION+`
varying vec3 col; varying vec2 uv; varying float mat; varying vec3 rel; varying float vClk; varying float vFace; varying float vShade; varying float vWet; varying vec3 vCave;
uniform vec3 eyeF;`+SKY_GLSL+`
void main(){vec2 q=floor(uv*16.);float n=hash(q);vec3 c=col*(.82+n*.32);float alpha=1.,aw=.5;vec3 w=rel+eyeF;vec3 oreG=vec3(0.);
if(mat<.5){c=col;}
else if(mat<1.5){float fleck=step(.77,n);c=col*(.76+n*.40)+vec3(.025,.045,.008)*fleck;}
else if(mat<2.5){float pebble=step(.84,n);c=mix(col*(.70+n*.5),col*1.32,pebble*.55);}
else if(mat<3.5){float ov=floor(uv.x*.5+.25);if(ov>.5){q=floor((uv-vec2(ov*2.,0.))*16.);n=hash(q);}
 vec2 r=floor((q+vec2(mod(floor(q.y/4.),2.)*3.,0.))/vec2(5.,4.));float seam=step(4.,mod(q.x+mod(floor(q.y/4.),2.)*3.,5.))+step(3.,mod(q.y,4.));c=col*(.80+hash(r)*.28+n*.14-seam*.13);
 if(vCave.x>.01||vCave.y>.01&&vCave.z<3.5){float band=hash(vec2(floor(w.y/2.5),floor((w.x+w.z)/9.)));c=col*(.50+.34*band+.20*n+.12*step(.82,hash(floor(q/2.)+3.)))*vec3(.86,.92,1.1);}
 if(ov>.5){ // v10 ores (variant 1 coal, 2 iron, 3 gold, 4 diamond): 2x2 nuggets in about half of the 4x4 cells, metals with a bright corner.
  vec3 oc=ov<1.5?vec3(.09,.09,.10):ov<2.5?vec3(.96,.70,.50):ov<3.5?vec3(1.,.80,.22):vec3(.36,.97,.95);vec2 cl=floor(q/4.),o=floor(vec2(hash(cl+ov),hash(cl+ov+5.))*2.99),p=mod(q,4.)-o;
  float on=step(.42,hash(cl*1.7+ov*3.1))*step(0.,p.x)*step(p.x,1.)*step(0.,p.y)*step(p.y,1.);
  c=mix(c,oc*(.78+.32*n)+vec3(.16)*step(1.5,ov)*step(p.x+p.y,.5),on);
  // gold and diamond catch the lantern light and twinkle a little, so a find shows up in a dark cave
  oreG=oc*on*((ov<1.5?0.:ov<2.5?.10:ov<3.5?.22:.38)+step(2.5,ov)*.5*step(.94,hash(q+floor(vClk*1.4)+ov)));}}
else if(mat<4.5){float bark=hash(vec2(q.x,floor(q.y/5.)));c=col*(.56+bark*.62+n*.18);}
else if(mat<5.5){float clump=hash(floor(q/2.));c=col*(.54+clump*.65+n*.18);}
else if(mat<6.5){c=col*(.90+n*.16);if(n>.94)c*=.80;}
else if(mat<7.5){float ov=floor(uv.x*.5+.25);
 if(ov<.5){float seam=step(3.,mod(q.y,4.));float knot=step(.86,hash(vec2(floor(q.x/3.),floor(q.y/4.))));c=col*(.93+n*.14-seam*.28-knot*.15);}
 else if(ov>2.5){ // v19 wooden door (variant 3 lower half, 4 upper half). uv.x runs from the hinge, so the knob is on the free side from both faces.
  q=floor((uv-vec2(ov*2.,0.))*16.);n=hash(q);float up=step(3.5,ov),rail=up>.5?step(14.,q.y)+step(q.y,1.):step(q.y,1.)+step(14.,q.y);
  float frame=min(1.,step(q.x,1.)+step(14.,q.x)+rail),inner=step(3.,q.x)*step(q.x,12.)*step(3.,q.y)*step(q.y,12.),edge=inner*min(1.,step(q.x,3.)+step(12.,q.x)+step(q.y,3.)+step(12.,q.y));
  c=col*(.94+n*.12-step(3.,mod(q.x,4.))*.2);c=mix(c,col*(.66+n*.1),frame);
  if(up<.5){c=mix(c,col*(.74+n*.1),edge);c=mix(c,vec3(1.,.8,.32)*(.8+.35*n),step(11.,q.x)*step(q.x,12.)*step(13.,q.y)*step(q.y,14.));}
  else if(inner>.5){if(edge>.5||abs(q.x-7.5)<1.||abs(q.y-7.5)<1.)c=col*(.6+n*.1);else discard;}}
 else{ // v10 treasure chest (variant 1 closed, 2 opened): planks in a dark frame, gold corners, a gold band at the lid and a lock on every side
  q=floor((uv-vec2(ov*2.,0.))*16.);n=hash(q);vec3 gold=vec3(1.,.78,.25)*(.85+.3*n),dark=vec3(.24,.15,.07);
  float frame=step(q.x,0.)+step(15.,q.x)+step(q.y,0.)+step(15.,q.y),corner=(1.-step(abs(q.x-7.5),5.5))*(1.-step(abs(q.y-7.5),5.5));
  c=col*(.9+n*.14-step(3.,mod(q.y,4.))*.22);
  float g=0.;
  if(vFace>1.5&&vFace<2.5){ // lid seen from above; an opened chest shows its dark inside with a few coins
   if(ov>1.5&&step(abs(q.x-7.5),5.5)*step(abs(q.y-7.5),5.5)>.5){c=vec3(.10,.06,.03)*(.8+.4*n);g=step(.86,hash(floor(q/2.)))*step(abs(q.x-7.5),4.)*step(abs(q.y-7.5),4.);}
   g=max(g,corner);}
  else if(vFace<2.5||vFace>3.5){ // sides: the band where the lid meets the box, and a lock with a keyhole in the middle
   float band=step(9.,q.y)*step(q.y,10.),lock=step(abs(q.x-7.5),2.)*step(5.,q.y)*step(q.y,10.),hole=step(abs(q.x-7.5),.5)*step(6.,q.y)*step(q.y,7.);
   g=max(max(band,lock*(1.-hole)),corner*step(13.,q.y));if(ov>1.5)g*=.55;if(hole>.5)c=dark;}
  c=mix(mix(c,dark,step(.5,frame)*(1.-g)),gold,g);
  // closed chests glint now and then, so a chest is easy to notice in the dark
  oreG=gold*g*(ov<1.5?.22+.5*step(.96,hash(q+floor(vClk*1.2))):.06);}}
else if(mat<8.5){float seam=max(step(3.,mod(q.y,4.)),step(7.,mod(q.x+floor(q.y/4.)*4.,8.)));c=mix(col*(.80+n*.26),vec3(.69,.64,.55)*length(col),seam*.75);}
else if(mat<9.5){float edge=step(.94,max(abs(uv.x-.5),abs(uv.y-.5))*2.);float shine=step(.91,mod(uv.x+uv.y,.9));c=mix(col*.70,vec3(.86,.96,1.),max(edge,shine*.65));alpha=.22+edge*.48+shine*.12;}
else if(mat<10.5){c=mix(vec3(.10,.42,.50),vec3(.03,.16,.36),col.r*2.)*(ambCol+dirCol*.6);alpha=.75;}
else if(mat<11.5){c=col*(.65+n*.5);}
else if(mat<12.5){float grass=step(12.+floor(hash(vec2(q.x,1.))*3.),q.y);c=mix(vec3(.48,.32,.18),vec3(.35,.57,.17),grass)*(.78+n*.38)*col;}
else if(mat<13.5){float ring=mod(floor(max(abs(q.x-7.5),abs(q.y-7.5))),3.);c=col*(.70+step(.5,ring)*.3+n*.12);}
else if(mat<14.5){float bark=step(.76,hash(vec2(floor(q.x/3.),floor(q.y/2.))));c=mix(vec3(.84,.83,.73),vec3(.23,.23,.20),bark)*col*(.9+n*.12);}
else if(mat<15.5){float blade=mod(q.x,4.);float tip=7.+hash(vec2(floor(q.x/4.),0.))*9.;if(q.y>tip-abs(blade-1.)*3.||blade>2.)discard;c=col*(.7+uv.y*.3+n*.16);}
else if(mat<16.5){float patch=step(.60,hash(floor(q/4.)));c=mix(vec3(.26,.16,.105),vec3(.91,.88,.76),patch)*col*(.91+n*.12);}
else if(mat<17.5){float fv=floor(fract(mat)*10.+.5),hx=abs(q.x-8.),hy=abs(q.y-12.),r2=hx*hx+hy*hy;
 // Petal variants (v4 flowers are variant 0, unchanged).
 float head=fv<.5?step(hx,4.)*step(hy,3.):fv<1.5?step(hx+hy,4.5):fv<2.5?max(step(hx,1.)*step(hy,4.),step(hy,1.)*step(hx,4.)):fv<3.5?step(r2,13.):step(r2,16.)*(step(4.,r2)+step(r2,1.5));
 float stem=step(abs(q.x-8.),1.)*step(q.y,10.);if(max(stem,head)<.5)discard;c=mix(vec3(.24,.44,.1),col*(.9+n*.18),head);if(hx<2.&&hy<2.)c=vec3(1.,.82,.2);}
else if(mat<18.5){
 // Cloud faces: col.r = height in the cloud, col.g = tint, col.b = depth inside it (0 at the surface of a thin part, 1 deep in a thick one).
 // Close to the eye (a mountain top or a flight at cloud height) a cloud thins into an even screen-door pattern (4x4 ordered dither) instead of a white wall.
 float cnear=1.-smoothstep(12.,44.,length(rel));if(cnear>0.){vec2 bq=mod(floor(gl_FragCoord.xy*.5),4.);vec2 bh=floor(bq*.5);float bd=fract(dot(bh,vec2(.5,bh.y*.75)))*.25+fract(dot(bq,vec2(.5,bq.y*.75)));if(bd<cnear)discard;}
 vec3 n3=faceNormal(vFace),v3=normalize(rel);float lam=dot(n3,dirLight),puff=vnoise(w.xz*.085+w.y*.06);
 vec3 sh=ambCol*vec3(.92,.97,1.08)*(.74+.26*col.r);
 vec3 sun=dirCol*(.5+.65*max(lam,0.))*(1.-.6*col.b)*clamp(.5+.6*lam,0.,1.);
 c=(sh+sun*1.2)*mix(.9,1.07,puff)*(.9+.12*col.g);
 if(vFace>2.5&&vFace<3.5)c*=.9;
 c+=dirCol*pow(max(dot(v3,dirLight),0.),5.)*(1.-col.b)*(.35+.65*(1.-col.r))*.5;}
else if(mat<19.5){c=col*(.93+n*.08);if(n>.97)c=vec3(1.);}
else if(mat<20.5){float b=mod(q.x,3.),tip=7.+hash(vec2(floor(q.x/3.),2.))*9.;if(b>1.||q.y>tip||(q.y>tip-2.&&b>.5))discard;c=col*(.68+uv.y*.42+n*.12);if(q.y>tip-1.5&&hash(vec2(floor(q.x/3.),5.))>.6)c=mix(c,vec3(.78,.70,.45),.6);}
else if(mat<21.5){float dx=abs(q.x-8.),w=(1.+5.*sin(clamp(q.y/14.,0.,1.)*3.1416))*(1.-q.y/22.);if(dx>w||q.y>14.||(mod(q.y,3.)<1.&&dx>1.&&dx>w-1.5))discard;c=col*(.72+n*.2+step(dx,.9)*.12);}
else if(mat<22.5){vec2 d=(q-vec2(7.5,5.5))/vec2(7.5,6.5);if(dot(d,d)>1.-.4*hash(q))discard;c=col*(.62+n*.35+uv.y*.2);}
else if(mat<23.5){float hx=abs(q.x-7.5),cup=step(hx,1.2+1.6*sin(clamp((q.y-8.)/7.,0.,1.)*3.1416))*step(8.,q.y)*step(q.y,15.);if(q.y>13.&&mod(q.x,2.)<1.)cup=0.;float stem=step(abs(q.x-7.5),.6)*step(q.y,9.);if(max(cup,stem)<.5)discard;c=mix(vec3(.24,.44,.1),col*(.85+n*.25),cup);}
else if(mat<24.5){float stem=step(abs(q.x-7.5),.6)*step(q.y,6.),sp=step(6.,q.y)*step(q.y,15.)*step(abs(q.x-7.5),q.y>12.?.6:1.6)*step(.3,hash(q));if(max(stem,sp)<.5)discard;c=mix(vec3(.24,.44,.1),col*(.82+n*.3),sp);}
else if(mat<25.5){vec2 a=q-vec2(4.,9.),b=q-vec2(11.,11.),d=q-vec2(8.,6.);float head=min(1.,step(dot(a,a),3.)+step(dot(b,b),3.)+step(dot(d,d),2.5)),stem=step(abs(q.x-7.5),.6)*step(q.y,6.);if(max(head,stem)<.5)discard;c=mix(vec3(.26,.46,.12),col,head);}
else if(mat<28.5){ // crystals: facets and ribs, always glowing
 float f=hash(floor(q/4.)+mat),rib=step(.5,fract((q.x*.5+q.y*.35)/3.));c=mix(col*(.78+.5*f),col*1.55+vec3(.12),.32*rib+.22*step(.9,n));}
else if(mat<29.5){ // luminous moss: soft patches with a few bright spores
 float m=smoothstep(.25,.7,hash(floor(q/4.)+3.)*.6+n*.4);c=mix(col*.55,col*1.35+vec3(.03,.14,.09),m);if(n>.93)c=vec3(.75,1.,.9);}
else if(mat<30.5&&uv.x>1.5&&mat<30.05){
 float id=floor(uv.x*.5)-1.;
 vec2 p=floor(vec2(mod(uv.x,2.),uv.y)*16.)-7.5;
 vec2 a=abs(p);
 float r=max(a.x,a.y);
 c=vec3(.105,.14,.19)*(.88+n*.25);
 if(r>6.)c=col*.32;
 if(id<1.5){
  if(a.x<3.&&a.y<6.)c=vec3(.045);
  if(a.x<4.&&abs(p.y-(id<.5?-3.:3.))<2.)c=col;
 }else if(id<3.5){if(r<4.||abs(r-5.5)<.6)c=col;}
 else if(id<5.5){if(min(a.x,a.y)<1.||r<3.)c=col;}
 else if(id<7.5){if(r<6.&&min(a.x,a.y)>1.)c=col*(1.1-.05*r);}
 else if(id<8.5){if(a.x<6.&&abs(mod(p.y+a.x+12.,5.)-2.)<1.1)c=col;}
 else if(id>12.5){
  if(id<13.5){
   if((abs(p.x-2.)<1.&&a.y<5.)||(a.x<3.&&abs(p.y+4.)<1.)||length(p-vec2(0.,3.))<2.6)c=col;
  }else if(id<14.5){
   if((min(a.x,a.y)<1.||abs(a.x-a.y)<1.)&&r<6.)c=col;
   if(r<2.)c=vec3(1.,.9,.45);
  }else if(p.x>-3.5&&p.x<5.&&a.y<3.-p.x*.55)c=col;
 }else if(id<9.5||id>11.5){
  if(r<6.)c=col*(.8+.2*mod(q.x,2.));
  if(r<3.)c=vec3(.88,.87,.65);
  if(min(a.x,a.y)>5.&&r<7.)c=vec3(.64,.69,.72);
 }else{
  if(a.y>5.)c=vec3(.39,.44,.47);
  else if(a.x>4.||abs(a.y-3.)<1.)c=col*.65;
  if(r<2.)c=id>10.5?vec3(.4,1.,.65):col;
 }
}
else if(mat<30.5){c=col;if(mat>30.05){float r=length(uv-.5)*2.;alpha=1.-smoothstep(0.,1.,r);alpha*=alpha*.8;if(alpha<.02)discard;}} // flat, unlit overlay colour (survival health bars); 30.25 = soft round glow (firefly halos)
else if(mat>30.5){float v=floor(fract(mat)/${AQV}+.5);
 // Corals lose less colour to the water than plants and stones, so a reef reads as colourful from further away.
 aw=vFace>5.5?(v>3.5?.12:.5):(v<1.5||(v>2.5&&v<3.5)||v>4.5?.12:.5);
 if(vFace>5.5){float u=mod(uv.x,2.),S=mod(floor(uv.x/2.),64.)*.25,f=uv.y/max(S,.25),qx=floor(u*16.),qy=floor(uv.y*16.),T=S*16.;
  if(qy>T)discard;
  if(v<.5){ // short seagrass: ribbon blades of different lengths
   float b=floor(qx/3.),bx=mod(qx,3.),tip=T*(.45+.55*hash(vec2(b,7.)));if(bx>1.5||qy>tip||(qy>tip-3.&&bx>.5))discard;c=col*(.62+.5*f+n*.12);}
  else if(v<1.5){ // long waterweed: a stem with whorls of small leaves
   float dx=abs(qx-7.5),ly=mod(qy+floor(hash(vec2(floor(qy/4.),3.))*2.),4.),lw=(1.5+2.6*hash(vec2(floor(qy/4.),qx>7.5?9.:5.))-ly*.7)*(1.-.15*f);if(dx>1.&&(dx>lw||ly>2.5||qy>T-1.))discard;c=col*(.6+.45*f+n*.14)*(dx<1.?.85:1.);}
  else if(v<2.5){ // kelp: a stipe with broad wavy blades, gas bladders at their base
   float dx=qx-7.5,yy=mod(qy,9.),side=mod(floor(qy/9.),2.)*2.-1.,wv=sin(yy/9.*3.1416)*(5.5-1.5*f)*(qy>T-3.?.4:1.),bl=step(0.,dx*side)*step(abs(dx),wv+.5)*step(2.,yy);
   vec2 bd=vec2(dx-side*1.5,yy-1.);float bb=step(dot(bd,bd),2.2);if(abs(dx)>1.&&bl<.5&&bb<.5)discard;c=col*(.7+.35*f+n*.14)*(1.+bb*.45)*(.92+.15*sin(yy*.7));}
  else if(v<3.5){ // small plant: a low clump of rounded leaves
   vec2 d=(vec2(qx,qy)-vec2(7.5,0.))/vec2(7.5,max(T,2.));if(dot(d,d)>1.-.45*hash(vec2(qx,qy)))discard;c=col*(.68+n*.36+f*.2);}
  else if(v<4.5){ // branching coral: upright branches forking from a short trunk, pale tips
   float b=floor(qx/3.),bx=mod(qx,3.),top=T*(.5+.5*hash(vec2(b,11.))),base=T*.32*hash(vec2(b,5.));
   float br=step(bx,1.5)*step(qy,top)*step(base,qy),jn=step(abs(qy-floor(base)),1.)*step(abs(qx-7.5),abs(b*3.-6.)+2.)*step(base,T*.4),tr=step(abs(qx-7.5),1.5)*step(qy,T*.35);
   if(br+jn+tr<.5)discard;c=col*(.75+n*.2)*(br>.5&&qy>top-2.?1.35:1.);}
  else if(v<5.5){ // sea fan: a lace of fine ribs spreading from a short stalk
   float dx=abs(qx-7.5),r=(qy-1.)/max(T-1.,1.),wd=7.6*sqrt(clamp(r*1.25,0.,1.))*(1.-.25*smoothstep(.85,1.,r));
   float lace=step(mod(qx+floor(qy*.5),3.),.99)+step(mod(qy,3.),.99),stalk=step(dx,.9)*step(qy,T*.25);
   if(stalk<.5&&(dx>wd||lace<.5||qy<2.))discard;c=col*(.7+n*.3)*(stalk>.5?.75:1.)*(dx>wd-1.2?1.25:1.);}
  else{ // soft coral: a crown of tentacles with bright tips on a squat stalk
   float b=floor(qx/2.),tip=T*(.55+.45*hash(vec2(b,17.))),body=step(abs(qx-7.5),5.)*step(qy,T*.35);
   if(body<.5&&(mod(qx,2.)>.99||qy>tip||qy<T*.2))discard;c=col*(.68+n*.25)*(body<.5&&qy>tip-2.?1.45:1.)*(body>.5?.85:1.);}}
 else{ // coral and pebbles on the floor (boxes): brain-coral grooves, tube coral, pebbles, table coral pores
  vec2 g=uv*16.;
  if(v<.5){float mz=abs(sin(g.x*.55+sin(g.y*.4)*2.2)+sin(g.y*.5+sin(g.x*.33)*1.6));c=col*(.62+.45*smoothstep(.2,.9,mz)+n*.1);}
  else if(v<1.5){c=col*(.8+n*.25)*(vFace>1.5&&vFace<2.5?.55:1.);}
  else if(v<2.5){c=col*(.7+n*.42);}
  else if(v<3.5){c=col*(.86+n*.2)*(1.-step(.8,hash(floor(g/2.)))*.35);}
  else if(v<4.5){ // reef rock: weathered stone with crusts of pink coralline algae, a film of green on top
   float cr=step(.78,hash(floor(g/2.)+3.));c=col*(.66+n*.4);c=mix(c,vec3(.86,.46,.56)*(.8+n*.3),cr*.75);if(vFace>1.5&&vFace<2.5)c=mix(c,vec3(.36,.52,.26)*(.8+n*.4),.45);}
  else{ // finger and staghorn coral: paler toward the growing tips, dotted with polyps
   c=col*(.66+.75*min(uv.y,.55)+n*.16)*(1.+step(.86,n)*.25)*(vFace>1.5&&vFace<2.5?1.2:1.);}}}
else discard;
if(mat<9.5||mat>10.5){
 vec3 nrm=faceNormal(vFace);
 if(mat>17.5&&mat<18.5){}
 else if(mat>25.5&&mat<30.5){}
 else if(vFace>6.5)c*=ambCol+dirCol*.5;
 else{vec3 Lt=lighting(nrm,vShade,w,step(6.,vFace));
  if(vCave.x>.004||vCave.y>.004){
   // Underground: the sky light baked into the face fades to a cool dark; crystals add their colour, and the player's lantern a warm pool.
   // A torch (tint 4) is warm; in the open its light is faint by day and full at night (underground always full). It never turns stone into cave rock.
   float sk=1.-vCave.x;sk=sk*sk*(3.-2.*sk);vec3 cav=vec3(.33,.37,.48)*(.7+.3*nrm.y);Lt=mix(cav,Lt,sk);
   float lamp=misc.w*vCave.x*(1.-smoothstep(3.,36.,length(rel)))*(.4+.6*max(dot(nrm,-normalize(rel)),0.));
   Lt+=vec3(1.,.78,.5)*.8*lamp+caveGlow(vCave.z)*(vCave.y*vCave.y*1.7)*(vCave.z>3.5?.14+.56*max(misc.x,vCave.x):1.);}
  c*=Lt;c+=oreG*(.4+.6*vCave.x);}
 // Faces under water: rippling sun caustics, then light loses red and green along its way down and back up to the eye.
 if(vWet>.5){float ds=max(${SEA}.88-w.y,0.);c+=caustic(w.xz+vec2(w.y*.3),vClk)*dirCol*(vFace>1.5&&vFace<2.5?.55:.25)*exp(-ds*.12)*smoothstep(.0,.25,dirLight.y)*(1.-.7*misc.x)*(1.-vCave.x);
  c*=exp(-WABS*(ds+(eyeF.y>${SEA}.88?ds/max(-normalize(rel).y,.1):0.))*(mat>30.5?aw:1.));}
 // Corals also keep most of their colour across the water between them and a diving eye (fogMix takes red first).
 if(aw<.2){if(fogP.w>.5)c*=exp(WABS*min(length(rel),24.)*.24);c=max(mix(vec3(dot(c,vec3(.3,.5,.2))),c,1.25),0.)*1.12;}}
vec3 fc=fogMix(c,rel,w.y);if(mat>25.5&&mat<30.5)fc=mix(fc,c,.6*(1.-smoothstep(50.,260.,length(rel))));
gl_FragColor=vec4(fc,alpha);}`;
// Translucent pass (water surfaces and glass) has its own program, so the heavy water code never weighs on terrain pixels.
const waterFragmentSource=PRECISION+`
varying vec3 col; varying vec2 uv; varying float mat; varying vec3 rel; varying float vClk; varying float vFace; varying float vShade; varying float vWet; varying vec3 vCave;
uniform vec3 eyeF;`+SKY_GLSL+WATER_GLSL+`
void main(){vec2 q=floor(uv*16.);float n=hash(q);vec3 c=col;float alpha=1.;vec3 w=rel+eyeF;
if(mat>29.5){
 float fm=fract(mat);
 if(fm>.55&&fm<.65){
  // v9 falls mist: spray boiling up from the plunge pool (col.r = strength, col.g = phase), thinner on low quality. Where sunlight
  // reaches it at 40-42 degrees from the point opposite the sun, the spray shows a rainbow (violet inside, red outside).
  float edge=1.-abs(uv.x*2.-1.),v=uv.y;vec2 p=vec2(uv.x*5.+col.g*13.,v*2.2-vClk*.55);
  float dens=smoothstep(.25,.85,vnoise(p+vec2(0.,-vClk*.2))*.62+vnoise(p*2.3+vec2(4.1,-vClk*1.1))*.38);
  alpha=smoothstep(0.,.45,edge)*pow(1.-v,1.35)*(.12+.42*dens)*col.r*(wq<.5?.6:1.);c=(ambCol*1.15+dirCol*.75)*vec3(.94,.97,1.);
  float ang=degrees(acos(clamp(dot(normalize(rel),-sunDir),-1.,1.))),rb=smoothstep(39.4,40.4,ang)*(1.-smoothstep(41.6,42.6,ang))*smoothstep(.02,.15,sunDir.y)*(1.-misc.x);
  if(rb>0.){float k=clamp((ang-39.6)/2.8,0.,1.);vec3 hue=clamp(abs(fract(vec3(.78*(1.-k))+vec3(1.,.6667,.3333))*6.-3.)-1.,0.,1.);
   c=mix(c,hue*(dirCol*1.2+.25),rb*.75);alpha=max(alpha,rb*.32*smoothstep(0.,.3,edge)*(1.-smoothstep(.55,1.,v))*(wq<.5?.6:1.));}
  if(alpha<.004)discard;gl_FragColor=vec4(fogMix(c,rel,w.y),alpha);return;}
 if(fm>.65&&fm<.75){
  // v9 plunge pool: rings of ripples running out from the foot of the fall, foam churning where the water lands (col.r = radius/40).
  float r=length(uv);if(r>1.)discard;float d=r*col.r*40.;
  float ring=pow(.5+.5*sin(d*1.35-vClk*4.2+vnoise(w.xz*.3)*2.),8.)*smoothstep(1.,.25,r)*smoothstep(0.,.12,r);
  float fo=smoothstep(.5,.85,vnoise(floor(w.xz*8.)/8.*.9+vec2(vClk*.6,-vClk*.45)))*(1.-smoothstep(.12,.5,r));
  alpha=(ring*.22+fo*.7)*(wq<.5?.7:1.);c=vec3(.93,.97,1.)*(ambCol+dirCol*.7);if(alpha<.004)discard;gl_FragColor=vec4(fogMix(c,rel,w.y),alpha);return;}
 // Hide reef shafts immediately when switching to low quality; cave shafts remain unchanged.
 if(fract(mat)>.2&&wq<.5)discard;
 // Light shaft from a skylight chimney: a soft column that fades at its edges and ends, streaked a little, only while the sun is up.
 float edge=1.-abs(uv.x*2.-1.),sun=smoothstep(.12,.5,dirLight.y)*(1.-misc.x);
 alpha=.5*smoothstep(0.,.55,edge)*smoothstep(0.,.18,uv.y)*smoothstep(1.,.78,uv.y)*sun*(.65+.35*vnoise(vec2(uv.x*7.+w.x*.3,w.y*.12-vClk*.06)));
 c=vec3(1.,.93,.76)*1.5;
 if(fract(mat)>.2){alpha*=.62*smoothstep(.2,.6,uv.y+.2)*(.8+.4*uv.y);c=vec3(.78,.94,1.)*1.45;} // sea shaft: bluer, brightest near the surface
 if(alpha<.004)discard;gl_FragColor=vec4(c,alpha);return;}
else if(mat<9.5){float edge=step(.94,max(abs(uv.x-.5),abs(uv.y-.5))*2.);float shine=step(.91,mod(uv.x+uv.y,.9));c=mix(col*.70,vec3(.86,.96,1.),max(edge,shine*.65));alpha=.22+edge*.48+shine*.12;}
else{
 // Water: col.r = depth (0..1 for 0..30 blocks), col.g = shore nearness (1 at the land edge, 0 from 3.5 blocks out),
 // col.b = sandy bed share, uv = river flow (blocks/s), fract(mat) = exposure to the open sea. All are smooth per corner.
 float D=col.r*30.,s=col.g,sand=col.b,ex=clamp(fract(mat)*2.23,0.,1.),sp=length(uv);vec3 v=normalize(rel);float d=length(rel);
 if((vFace<1.5||(vFace>3.5&&vFace<5.5))&&w.y>${SEA}.95+.3){
  // v9 falling water: a vertical water face above the sea is a falls sheet or a cascade. Pixel streaks race down at different
  // speeds, the sheet whitens toward the foot, and a few bright drops flicker.
  vec2 g=floor(vec2(vFace<1.5?w.z:w.x,w.y)*8.)/8.;
  float st=vnoise(vec2(g.x*2.1,g.y*.09+vClk*1.9))*.55+vnoise(vec2(g.x*5.3+3.7,g.y*.25+vClk*3.3))*.45,foot=1.-smoothstep(0.,5.,w.y-${SEA+1}.);
  c=mix(vec3(.2,.44,.54),vec3(.86,.93,.97),clamp(smoothstep(.3,.75,st)+foot*.6,0.,1.))*(ambCol*1.05+dirCol*(.45+.35*max(dot(faceNormal(vFace),dirLight),0.)));
  c+=(ambCol+dirCol)*.15*step(.93,hash(floor(vec2(g.x*8.,g.y*2.+vClk*16.))));c*=1.-.85*vCave.x;
  gl_FragColor=vec4(fogMix(c,rel,w.y),.72+.22*smoothstep(.3,.8,st));return;}
 if(rel.y>0.&&vFace>1.5&&vFace<2.5){
  // From below: the sky shows only inside Snell's window; outside it the surface mirrors the deep water.
  vec2 g=waveSlope(w.xz,vClk,d*.004,.6);float win=smoothstep(.62,.72,v.y+dot(g,v.xz)*.8);vec3 u=underCol(max(${SEA}.88-eyeF.y,0.));
  c=mix(u*1.15,skyColor(normalize(vec3(v.x*1.5,max(v.y,.05),v.z*1.5)))+dirCol*pow(max(dot(v,dirLight),0.),24.)*.7,win*(1.-vCave.x));c*=1.-.8*vCave.x;alpha=mix(.92,.7,win);}
 else{
  float fp=d/(500.*max(abs(v.y),.04));
  // Open sea rolls; lakes, coves and rivers stay calm. Wind strength lifts every wave a little.
  vec2 g=waveSlope(w.xz,vClk,fp,mix(.35,1.,ex)*(.75+.5*misc.z)*(1.-.7*smoothstep(0.,.6,sp)));
  #ifndef WATER_LITE
  if(sp>.02){
   // Rivers: ripples stretched along the flow drift downstream; two phases cross-fade so the pattern never smears.
   vec2 dir=uv/sp,nr=vec2(-dir.y,dir.x);float ph=fract(vClk*.25),ph2=fract(vClk*.25+.5),bl=abs(ph*2.-1.);
   vec2 pa=w.xz-uv*ph*4.,pb=w.xz-uv*ph2*4.+vec2(5.2,1.3);
   vec3 na=noiseD(vec2(dot(pa,dir)*.7,dot(pa,nr)*2.2)),nb=noiseD(vec2(dot(pb,dir)*.7,dot(pb,nr)*2.2));
   vec2 lg=mix(na.yz,nb.yz,bl)*vec2(.7,2.2);g+=(dir*lg.x+nr*lg.y)*.035*(.5+sp)*clamp(1.6-fp*2.,0.,1.);}
  #endif
  vec4 ws=waterShade(v,g,D,sand,fp,vCave.x);float a=ws.a;c=ws.rgb/max(a,.02);
  // Shoreline: a thin wash line slides up and back, breakers roll in on exposed coasts, rocks fizz, river banks streak.
  // Every stretch of coast has its own timing, and foam only exists within a few blocks of land.
  float foam=0.;
  if(s>.02){vec2 pq=floor(w.xz*16.)/16.;float off=vnoise(w.xz*.045)*6.283+vnoise(w.xz*.17+3.)*2.5,calm=1.-smoothstep(.05,.3,sp);
   float swash=.5+.5*sin(vClk*.5+off),line=.80+.17*swash*(.35+.65*ex),lace=vnoise(pq*1.6+vec2(vClk*.13,-vClk*.09)+off);
   float sw=s+(vnoise(w.xz*.8+off)-.5)*.14; // wobble, so foam does not follow the block grid
   float edge=(1.-smoothstep(0.,(.04+.07*lace)*(.7+.5*ex),abs(sw-line)))*step(.18,lace);
   float wash=(smoothstep(line,line+.03,sw)*(1.-swash)*step(.62,lace)+smoothstep(line-.16,line-.02,sw)*(1.-step(line,sw))*step(.55,lace)*.8)*.7;
   float brk=smoothstep(.86,.98,fract(sw*2.6-vClk*.16*(.6+ex)+off*.25))*smoothstep(.15,.5,s)*(1.-smoothstep(.85,.95,s))*(.35+.65*ex)*step(.45,lace)*(1.-smoothstep(3.,7.,D));
   float rock=(1.-sand)*smoothstep(.72,.95,s)*step(.7,fract(hash(pq)+vClk*.35));
   foam=max(max(edge,wash),max(brk*.85,rock*.7))*calm;
   if(sp>.02)foam=max(foam,smoothstep(.55,.9,s)*step(.7,vnoise((pq-uv*vClk)*vec2(2.3,2.3)))*.6);
   foam*=.85;}
  c=mix(c,vec3(.95,.98,1.)*(ambCol+dirCol*.7)*(1.-.85*vCave.x),foam);alpha=mix(a,1.,foam*.85);}}
gl_FragColor=vec4(fogMix(c,rel,w.y),alpha);}`;
const vertexSource=mainVS(true),fallbackVertexSource=mainVS(false),liteWaterSource=waterFragmentSource.replace(PRECISION,PRECISION+'#define WATER_LITE\n');
// Far LOD terrain: 16-bit positions relative to the tile origin, origin relative to the camera (precise far away).
// lPos.w packs material + 8*face.
const lodVertexSource=`${foliageGLSL}
attribute vec4 lPos; attribute vec4 lCol;
uniform vec3 org; uniform float yaw; uniform float pitch; uniform float aspect; uniform vec2 proj; uniform float clock;
varying vec3 vCol; varying vec3 vRel; varying float vMat; varying float vClk; varying float vFace;
void main(){vec3 p=lPos.xyz*.125+org;float xx=cos(yaw)*p.x-sin(yaw)*p.z;float zz=sin(yaw)*p.x+cos(yaw)*p.z;
float yy=cos(pitch)*p.y-sin(pitch)*zz;float dd=sin(pitch)*p.y+cos(pitch)*zz;
float face=floor((lPos.w+.5)/8.);
gl_Position=vec4(xx*1.35/aspect,yy*1.35,dd*proj.x-proj.y,dd);vCol=lCol.rgb;vRel=p;vMat=lPos.w-face*8.;if(abs(vMat-2.)<.5)vCol=foliage(vCol);vFace=face;vClk=clock;}`;
const lodFragmentSource=PRECISION+`
varying vec3 vCol; varying vec3 vRel; varying float vMat; varying float vClk; varying float vFace;
uniform vec4 hole; uniform vec3 eyeF;`+SKY_GLSL+WATER_GLSL+`
void main(){
 // The near voxel field covers this square; LOD fragments under it are hidden. Far water stays: the near pass
 // overdraws it wherever it has geometry, and it fills the gaps seen through the near water at the square's edge.
 if(vRel.x>hole.x&&vRel.x<hole.z&&vRel.z>hole.y&&vRel.z<hole.w&&(vMat<.5||vMat>1.5))discard;
 vec3 w=vRel+eyeF;float d=length(vRel);vec3 c=vCol;
 if((vMat>.5&&vMat<1.5)||(vMat>3.5&&vMat<4.5)){
  // Far water: vCol.r = depth (0..40 blocks), vCol.g = sandy bed share. The bed is not drawn here, so it is folded in analytically.
  // Material 4 is a v9 stream above the sea (same shading; hidden under the near field like the land).
  float D=vCol.r*40.;vec3 v=vRel/max(d,.001);float fp=d/(500.*max(abs(v.y),.03));vec4 ws=waterShade(v,waveSlope(w.xz,vClk,fp,1.),D,vCol.g,fp,0.);
  vec3 bed=mix(vec3(.40,.40,.38),vec3(.86,.80,.58),vCol.g)*(ambCol+dirCol*max(dirLight.y,0.))*exp(-WABS*(D+D/max(-v.y,.1)));
  c=ws.rgb+(1.-ws.a)*bed;}
 else if(vMat>2.5&&vMat<3.5){ // v9 far falls: streaks running down the sheet
  float hc=abs(faceNormal(vFace).x)>.5?w.z:w.x,st=vnoise(vec2(hc*.9,w.y*.07+vClk*1.6))*.6+vnoise(vec2(hc*2.3+4.,w.y*.16+vClk*2.6))*.4;
  c=mix(vec3(.5,.7,.8),vec3(.95,.98,1.),smoothstep(.3,.75,st))*(ambCol*1.05+dirCol*.55);}
 else{float n=hash(floor(w.xz-.01)+floor(w.y-.01)*17.);c*=1.+(n-.5)*.16*(1.-smoothstep(90.,380.,d));if(vMat>1.5)c*=.9+.14*hash(floor(w.xz*.5-.01)+3.7);
  c*=lighting(faceNormal(vFace),0.,w,0.);}
 gl_FragColor=vec4(fogMix(c,vRel,w.y),1.);}`;
const skyVertexSource=`attribute vec2 sPos; varying vec2 vNdc; void main(){vNdc=sPos;gl_Position=vec4(sPos,.9999,1.);}`;
// Depth fill: puts the depth back to the far plane (1.0, as a clear would) where the far pass drew; color writes are masked off.
const depthFillVertexSource=`attribute vec2 sPos; void main(){gl_Position=vec4(sPos,1.,1.);}`,depthFillFragmentSource=PRECISION+`void main(){gl_FragColor=vec4(0.);}`;
const skyFragmentSource=PRECISION+`varying vec2 vNdc; uniform vec3 cFwd; uniform vec3 cRight; uniform vec3 cUp; uniform vec2 cScale;`+SKY_GLSL+`
void main(){vec3 d=normalize(cFwd+cRight*vNdc.x*cScale.x+cUp*vNdc.y*cScale.y);vec3 c=skyColor(d);
 c=mix(c,vec3(1.,.97,.88),smoothstep(.9986,.9994,dot(d,sunDir))*(1.-misc.x));
 // Stars and moon first, then cloud layers over them (clouds hide stars).

 // Night: a moon opposite the sun and pixel stars above the horizon.
 if(misc.x>.01){c=mix(c,vec3(.86,.9,1.),smoothstep(.9991,.9995,dot(d,-sunDir))*misc.x);
  float s=step(.9972,hash(floor(d.xz/(abs(d.y)+.35)*190.)))*smoothstep(.02,.25,d.y);c+=vec3(.85,.9,1.)*s*misc.x;}
 if(skyP.z>-.5&&d.y>.02){
  if(skyP.z>.5){vec4 ci=skyCirrus(d);c=mix(c,ci.rgb,ci.a);}
  vec4 dk=skyDeck(d,skyP.z);c=mix(c,dk.rgb,dk.a);}
 c=mix(c,mistCol(d),mistAt(d*fogP.z,deckEye.y+d.y*fogP.z));
 gl_FragColor=vec4(c,1.);}`;
 return {PRECISION,SKY_GLSL,AQV,vertexSource,fallbackVertexSource,fragmentSource,waterFragmentSource,liteWaterSource,lodVertexSource,lodFragmentSource,skyVertexSource,depthFillVertexSource,depthFillFragmentSource,skyFragmentSource};
}
