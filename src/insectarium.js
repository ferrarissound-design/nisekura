// Groups of four are stable collection ids. The last species of each group is rare.
const Insects=(()=>{
 const places=['花畑','雑木林','夜の水辺'];
 const species=[
  ['モンシロチョウ','花のみつ','#fffcca','#d9dfba',0],
  ['ナナホシテントウ','アブラムシ','#ff573d','#b22235',1],
  ['ミツバチ','花のみつ','#ffcb39','#ddfcff',2],
  ['オオムラサキ','樹液','#8c78ff','#ffae53',0],
  ['カブトムシ','樹液','#ba6a40','#713a32',3],
  ['カナブン','樹液','#61e5a7','#238677',4],
  ['アブラゼミ','木の汁','#ffad68','#b97753',5],
  ['オオクワガタ','樹液','#748599','#40495d',6],
  ['ゲンジボタル','水','#ffe974','#566d77',7],
  ['スズムシ','きゅうり','#a997db','#605d91',8],
  ['ミズスマシ','小さな虫','#6ee4ed','#3f659a',4],
  ['オオミズアオ','成虫は食べません','#a8ffdf','#fc8eb2',9]
 ].map(([name,food,main,trim,shape],id)=>({name,food,main,trim,shape,rare:id%4===3}));
 const empty=()=>({found:0,cage:[],care:species.map(()=>0)});
 const has=(s,i)=>!!(s.found&(1<<i));
 const available=(s,i)=>!species[i].rare||[1,2,3].every(n=>has(s,i-n));
 const copy=s=>({found:s.found,cage:s.cage.slice(),care:s.care.slice()});
 function valid(s){
  return !!s&&Number.isInteger(s.found)&&s.found>0&&s.found<4096&&
   Array.isArray(s.cage)&&s.cage.length<=3&&new Set(s.cage).size===s.cage.length&&
   s.cage.every(i=>Number.isInteger(i)&&i>=0&&i<12&&has(s,i))&&
   Array.isArray(s.care)&&s.care.length===12&&species.every((_,i)=>{
    const n=s.care[i];
    return Number.isInteger(n)&&n>=0&&n<=3&&(has(s,i)?available(s,i):n===0)
   })
 }
 function change(state,action,i){
  if(!Number.isInteger(i)||i<0||i>=12)return null;
  const s=copy(state);
  if(action==='catch'){
   if(has(s,i)||!available(s,i))return null;
   s.found|=1<<i
  }else if(action==='toggle'){
   if(s.cage.includes(i))s.cage.splice(s.cage.indexOf(i),1);
   else s.cage.push(i)
  }else if(action==='care'&&s.cage.includes(i))s.care[i]++;
  else return null;
  return valid(s)?s:null
 }
 return {places,species,empty,copy,valid,has,available,change}
})();

function drawInsect(canvas,i){
 const {shape,main,trim}=Insects.species[i];
 const rows=[
  '.....k../.kkk..k./kpppkk.k/kpkpppkk/kppppppk/.ktpppkk/..kkkk.k/.kppppkk/.kppkppk/..kppkk./...kk...',
  '.....k../......kk/....kkkk/...kpppk/..kppkpk/..kpkppk/.kkppppk/..kppkpk/..kpkppk/...kpppk/....kkk.',
  '.....k../...t..kk/..ttt.kk/.ttwttkk/.ttttppp/..ttkkkk/...kpppp/..kkkkkk/...kpppp/....kkkk/.......k',
  '......k./.......k/....k..k/.....kkk/....kkkk/..kkkkkk/....kppk/...kkptk/..k.kptk/....kptk/...k.ktk/......k.',
  '....k.../.....kk./.....kkk/...kpppp/..kkwwwp/....kppk/..kkptpk/....ptpk/...kptpk/..k.kppk/.....kk.',
  '......kk/....kpwk/....kkkk/...kttpp/..ktwtkp/..ktwwkk/.ktwwtkk/.kttwt.k/.ktwtk.k/.kttk.../..kk....',
  '....k.../...kk.../...k.k../...kk.../....kkkk/..k.kppp/...kkkkk/....kptk/..kkpttk/....kptk/...kkptk/..k..kk.',
  '.....k../......kk/.....ktk/....kttk/..k.ktwk/...kktwk/....kttk/...k.kkk/..k..ppp/.....pww/......pp',
  'k......./.k....../..k...../...k.kkk/....kkwk/....kptk/..kkpptk/.k.kpptk/.k..kptk/k..k.kkk/..k...k.',
  '....k.k./.kkkk..k/kpppppkk/kptkpppk/kppppppk/.kppppkk/..kkkk.k/.kppppkk/.kptpppk/..kppkk./..kpk.../..kp..../..k.....'
 ][shape].split('/');
 const ctx=canvas.getContext('2d'),palette={k:'#20213c',w:'#ffffff',p:main,t:trim};
 rows.forEach((row,y)=>{
  for(let x=0;x<15;x++){
   const c=palette[row[Math.min(x,14-x)]];
   if(c){ctx.fillStyle=c;ctx.fillRect(x,y,1,1)}
  }
 })
}

function drawHabitat(canvas,place){
 const ctx=canvas.getContext('2d'),night=place===2,woods=place===1;
 const rect=(x,y,w,h,c)=>{ctx.fillStyle=c;ctx.fillRect(x,y,w,h)};
 const sky=ctx.createLinearGradient(0,0,0,135);
 sky.addColorStop(0,night?'#211f54':woods?'#488873':'#74d1ef');
 sky.addColorStop(1,night?'#a881aa':woods?'#c1da81':'#ffe7aa');
 rect(0,0,320,144,sky);
 for(let i=0;i<12;i++){
  const r=Math.round(Math.sqrt(36-(i-6)**2));
  rect(251-r*2,10+i*2,r*4,2,night?'#fff3b9':'#ffec85')
 }
 for(let i=0;i<38;i++){
  const x=i*97%320,y=i*41%64;
  if(night)rect(x,y,1,1,'#fffad8');
  else if(i<5){rect(x,y,39,5,'#fff8daaa');rect(x+7,y-4,19,5,'#fff8daaa')}
 }
 for(let j=0;j<2;j++)for(let x=0;x<320;x+=4){
  const y=Math.floor(72+j*12+Math.sin(x/28+j*3)*11+Math.cos(x/13)*4);
  rect(x,y,4,144-y,night?['#464273','#243655'][j]:['#64ad91','#468775'][j])
 }
 rect(0,94,320,50,night?'#355680':woods?'#5a8846':'#97c352');
 if(woods)for(const x of [9,88,184,282]){
  rect(x,0,22,106,'#644232');rect(x+12,0,7,106,'#92613e');
  for(let n=0;n<15;n++)rect(x+n*17%20,n*13%91,2,9,'#402b2c');
  rect(x-4,99,31,9,'#5a4031')
 }
 for(let j=0;j<60;j++){
  const x=j*67%320,y=97+j*31%46;
  if(night){rect(x,y,6+j%19,1,j%3?'#4a78a0':'#88bad0');continue}
  rect(x,y-6,1,8,'#367443');rect(x-2,y-4,5,2,'#65a846');
  if(!woods&&j%2){const c=['#ff89ab','#fffbd4','#ffbb5c'][j%3];rect(x-4,y-9,9,4,c);rect(x-2,y-11,5,8,c);rect(x-1,y-8,3,2,'#f4a22a')}
 }
 if(night)for(let i=0;i<9;i++)rect(248-i*3,94+i*4,8+i*6,2,'#ffe3aa88');
 for(let j=0;j<48;j++){
  const x=j*47%320,h=j*7%23;
  if(woods)rect(x,-7,25,14+h,j%2?'#287150':'#3e8955');
  if(x<50||x>265||j%2)rect(x,144-h,4,h,night?'#173c48':'#387344')
 }
}
