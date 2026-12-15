// One document per slot keeps a damaged drawing isolated from the others.
function createBlueprintLibrary({allowed,pairedCell,isSign,NOTE,limit,storage}){
 const capacity=8,maxBytes=512*1024,kind='jocraft2-blueprint';
 const key=i=>'jocraft2-blueprint-v1-'+i;
 const invalid=()=>{throw Error('この設計図は読み込めません。形式やブロックを確認してね')};
 function check(doc){
  if(!doc||doc.kind!==kind||doc.version!==1)invalid();
  const {name,size,cells}=doc;
  if(typeof name!=='string'||!name.trim()||Array.from(name).length>20||/[\x00-\x1f]/.test(name))invalid();
  if(!Array.isArray(size)||size.length!==3||!size.every(n=>Number.isInteger(n)&&n>0&&n<=32))invalid();
  const volume=size[0]*size[1]*size[2];
  if(volume>limit||!Array.isArray(cells)||!cells.length||cells.length>volume)invalid();
  const blocks=new Map();
  for(const cell of cells){
   if(!Array.isArray(cell)||cell.length!==5)invalid();
   const [x,y,z,t,note]=cell;
   if(![x,y,z].every((n,i)=>Number.isInteger(n)&&n>=0&&n<size[i]))invalid();
   if(!Number.isInteger(t)||!allowed(t))invalid();
   if(note!==null){
    if(isSign(t)){
     if(typeof note!=='string'||!note||Array.from(note).length>16)invalid()
    }else if(t!==NOTE||!Number.isInteger(note)||note<1||note>7)invalid()
   }
   const pos=[x,y,z].join(',');
   if(blocks.has(pos))invalid();
   blocks.set(pos,t)
  }
  for(const [x,y,z,t] of cells){
   const mate=pairedCell(x,y,z,t);
   if(mate&&blocks.get(mate.slice(0,3).join(','))!==mate[3])invalid()
  }
  return {kind,version:1,name:name.trim(),size,cells}
 }
 function decode(raw){
  if(typeof raw!=='string'||raw.length>maxBytes)invalid();
  let doc;
  try{doc=JSON.parse(raw)}catch{invalid()}
  return check(doc)
 }
 function capture(name,copy){
  if(!copy)throw Error('先に建物をコピーしてね');
  const cells=copy.cells.map(([x,y,z,t,detail])=>[x,y,z,t,isSign(t)||t===NOTE?detail??null:null]);
  return check({kind,version:1,name,size:copy.size.slice(),cells})
 }
 function read(){
  const entries=[];
  for(let i=0;i<capacity;i++){
   const raw=storage().getItem(key(i));
   if(raw===null)continue;
   let doc=null;
   try{doc=decode(raw)}catch{/* Keep the original available for recovery. */}
   entries.push({i,raw,doc})
  }
  return entries
 }
 function add(doc){
  const raw=JSON.stringify(check(doc));
  if(raw.length>maxBytes)invalid();
  const entries=read();
  if(entries.some(e=>e.doc?.name===doc.name))throw Error('同じ名前の設計図があります。名前を変えてね');
  for(let i=0;i<capacity;i++){
   if(storage().getItem(key(i))!==null)continue;
   storage().setItem(key(i),raw);return
  }
  throw Error('設計図は8件までです。ファイルに保存してから整理してね')
 }
 function current(entry){
  if(storage().getItem(key(entry.i))!==entry.raw)throw Error('別の画面で設計図が変わりました。選び直してね');
  return entry.raw
 }
 function remove(entry){current(entry);storage().removeItem(key(entry.i))}
 return {capacity,maxBytes,capture,decode,read,add,current,remove}
}
