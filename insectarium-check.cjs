// Focused game-level regression using the existing VM harness in check.cjs.
const fs=require('node:fs');
const suite=fs.readFileSync(__dirname+'/check.cjs','utf8');
const setup=suite.split('// ---- New GRAND')[0];
const checks=String.raw`
const d=boot(),R=c=>run(d,c);
assert(R('paused=true;!snapshot().insects&&!insectChange("toggle",0)&&!insectChange("care",0)'));
for(let i=0;i<12;i+=4){
 assert(!R('insectChange("catch",'+(i+3)+')'));
 for(let j=i;j<i+4;j++){
  assert(R('insectChange("catch",'+j+')'));
  assert(!R('insectChange("catch",'+j+')'))
 }
}
assert(R('insectCount()===12&&insectChange("toggle",0)&&insectChange("toggle",4)&&insectChange("toggle",11)&&!insectChange("toggle",1)'));
for(let i=0;i<3;i++)assert(R('insectChange("care",11)'));
assert(!R('insectChange("care",11)'));
assert(R('insectChange("toggle",11)&&insectChange("toggle",11)&&insectBook.care[11]===3'));
for(const props of ['found:4096','found:1','cage:[0,1,2,3]','cage:[1,1]','cage:[0.5]','cage:[12]','care:[]','care:Array(12).fill(4)','found:1,cage:[]']){
 assert.throws(()=>R('validateSave({...snapshot(),insects:{...insectBook,'+props+'}})'))
}
const key='nisekura-v1',re=boot(d.storage[key]),T=c=>run(re,c);
assert(T('!storageBlocked&&insectCount()===12&&insectBook.cage.join()==="0,4,11"&&insectBook.care[11]===3&&save()'));
const old=re.storage[key];
assert(T('paused=true;localStorage.setItem=()=>{throw Error("quota")};!insectChange("care",4)&&insectBook.care[4]===0'));
assert.equal(re.storage[key],old);
console.log('PASS: all insects, habitat locks, cage capacity, care, invalid saves, rollback and reload');
`;
new Function('require','__dirname',setup+'\n'+checks)(require,__dirname);
