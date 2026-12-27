// Catch ids belong to the record book, independent of transient 3D fish schools.
const Angling=(()=>{
 const surface=[
  ['メダカ',2,5,'#bfe7dd','#76abc0',0],
  ['アユ',10,30,'#9ee0cd','#f7c65b',0],
  ['コイ',25,95,'#dda275','#927384',1],
  ['ナマズ',30,110,'#938bc2','#d4bafa',2],
  ['ニシキゴイ',30,100,'#fff2dd','#ff604c',1],
  ['アジ',12,48,'#8ec8f9','#f8d96b',0],
  ['マダイ',20,100,'#ff9585','#dc5e76',1],
  ['キンギョハナダイ',5,15,'#ffaf4c','#ff7369',1],
  ['アオブダイ',25,90,'#57dadf','#4283c9',1],
  ['カサゴ',10,40,'#f17954','#ffca88',3],
  ['ヒラメ',20,110,'#cbac70','#8c724d',4],
  ['リュウグウノツカイ',200,700,'#dae8ff','#ff657c',5]
 ].map(([name,min,max,body,fin,shape],i)=>({name,min,max,body,fin,shape,rare:i===4||i===11,place:i<5?'川・湖・池':i===11?'深海':'海'}));
 // Book IDs 0–11 and existing contest records retain their original meaning.
 const cave=[
  ['lacy','ホタルウオ',6,14,'#43b5bc','#9effcc',0],
  ['moon','ツキヒレダイ',18,42,'#6a82dc','#ffe78e',1],
  ['pearl','シンジュナマズ',25,65,'#9674cc','#ffa8d7',2],
  ['prism','スイショウカサゴ',12,28,'#3c86bf','#9ef2ff',3],
  ['ribbon','ホシノリボン',70,180,'#a686df','#fff3b3',5]
 ].map(([id,name,min,max,body,fin,shape],i)=>({id,name,min,max,body,fin,shape,rare:i===4,cave:true,place:'地底湖'}));
 const fish=surface.concat(cave);
 const expand=values=>fish.map((_,i)=>values[i]??0);
 function empty(){return {sizes:fish.map(()=>0),round:null,best:0}}
 function pick(w,random=Math.random){
  const sea=w?.kind===1,rare=random()<.06;
  const i=w?.cave?surface.length+(rare?4:Math.floor(random()*4)):sea?(w.D>=16&&rare?11:5+Math.floor(random()*6)):rare?4:Math.floor(random()*4);
  const {min,max}=fish[i];
  return [i,min+Math.floor(random()*(max-min+1))]
 }
 function points([i,n]){
  const f=fish[i];
  return 10+Math.round(90*(n-f.min)/(f.max-f.min))+(f.rare?20:0)
 }
 const score=round=>round.reduce((sum,c)=>sum+points(c),0);
 function record(book,catchPair){
  const [i,n]=catchPair,prior=book.sizes[i];
  book.sizes[i]=Math.max(prior,n);
  let msg=(fish[i].rare?'★レア！ ':'')+fish[i].name+' '+n+'cm'+(!prior?' 初登録！':n>prior?' 新記録！':'');
  if(book.round&&book.round.length<5){
   book.round.push(catchPair);
   const total=score(book.round);
   if(book.round.length===5){
    book.best=Math.max(book.best,total);
    msg+='　大会終了 '+total+'点'
   }else msg+='　大会 '+book.round.length+'/5 '+total+'点'
  }
  return msg
 }
 function copy(b){return {sizes:expand(b.sizes),round:b.round?.map(c=>c.slice())??null,best:b.best}}
 function valid(b){
  if(!b||!Array.isArray(b.sizes)||![surface.length,fish.length].includes(b.sizes.length)||!Number.isInteger(b.best)||b.best<0||b.best>600)return false;
  const legal=(i,n)=>Number.isInteger(n)&&n>=fish[i].min&&n<=fish[i].max;
  if(!b.sizes.every((n,i)=>n===0||legal(i,n)))return false;
  if(b.round===null)return b.best===0;
  if(!Array.isArray(b.round)||b.round.length>5)return false;
  for(const pair of b.round){
   if(!Array.isArray(pair)||pair.length!==2)return false;
   const [i,n]=pair;
   if(!Number.isInteger(i)||i>=b.sizes.length||!fish[i]||!legal(i,n)||n>b.sizes[i])return false
  }
  const limit=Math.max(0,...b.sizes.map((n,i)=>n?points([i,n]):0))*5;
  return (!b.best||b.best>=50)&&b.best<=limit&&(b.round.length<5||score(b.round)<=b.best)
 }
 return {fish,surface,cave,expand,empty,pick,points,score,record,copy,valid}
})();

function drawCatch(canvas,f,known){
 const ctx=canvas.getContext('2d');
 const heights=[[0,1,1,2,2,2,2,2,1,1,0],[1,2,3,4,4,4,4,3,3,2,1],[1,2,2,2,2,2,2,1,1,1,0],[1,2,3,3,4,3,3,3,2,1,1],[0,1,2,2,2,2,2,2,1,1,0],[1,1,1,1,1,1,1,1,1,1,1,0,0,0,0]][f.shape];
 const dot=(x,y,c)=>{ctx.fillStyle=known?c:'#486979';ctx.fillRect(x,y,1,1)};
 const end=heights.length;
 heights.forEach((h,x)=>{
  const y=6+(f.shape===5?Math.round(Math.sin(x*.6)):0);
  for(let j=-h;j<=h;j++)dot(x+1,y+j,j===h?'#fff4ce':(x===4||x===7)&&j<1?f.fin:f.body);
  if(x>=3&&x<=7)dot(x+1,y-h-1,f.fin);
  if(f.shape===3&&x%2===0)dot(x+1,y-h-2,f.fin);
  if(f.shape===5)dot(x+1,y-h-1,f.fin)
 });
 for(let x=1;x<=3;x++)for(let y=0;y<=x;y++){
  dot(end+x,6-y,f.fin);dot(end+x,6+y,f.fin)
 }
 if(f.cave)for(let x=3;x<end;x+=3)dot(x,6,'#fffedc');
 dot(3,5,'#0c1831');
 if(f.shape===2){dot(1,8,f.fin);dot(0,9,f.fin)}
 if(f.shape===4)dot(4,5,'#0c1831')
}
