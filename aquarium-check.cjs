// Focused game-level regression using the existing VM harness in check.cjs.
const fs=require('node:fs');
const suite=fs.readFileSync(__dirname+'/check.cjs','utf8');
const setup=suite.split('// ---- New GRAND')[0];
const checks=String.raw`
const d=boot(),R=c=>run(d,c);
assert(R('paused=true;!snapshot().aquarium&&!changeAquarium("toggle",0)'));
R('catchBook.sizes=Angling.fish.map(f=>f.min);catchBook.sizes[11]=0;items.catchFish=2');
assert(!R('changeAquarium("toggle",11)'));
for(let i=0;i<6;i++)assert(R('changeAquarium("toggle",'+i+')'));
assert(!R('changeAquarium("toggle",6)'));
for(let i=0;i<7;i++)assert(R('changeAquarium("feed")'));
assert(R('aquarium.care[0]===5&&aquarium.care[6]===0&&changeAquarium("toggle",0)&&changeAquarium("toggle",6)'));
assert(R('changeAquarium("light")&&items.catchFish===2&&catchBook.sizes[0]===2'));
for(const prop of ['ids:[0,0]','ids:[0,1,2,3,4,5,6]','ids:[12]','ids:[11]','ids:[0.5]','night:1','care:[]','care:Array(12).fill(6)','care:Array(12).fill(1)']){
 assert.throws(()=>R('validateSave({...snapshot(),aquarium:{...aquarium,'+prop+'}})'))
}
const re=boot(d.storage['nisekura-v1']),T=c=>run(re,c);
assert(T('!storageBlocked&&aquarium.night&&aquarium.ids.join()==="1,2,3,4,5,6"&&aquarium.care[0]===5&&save()'));
const prior=re.storage['nisekura-v1'];
assert(T('paused=true;localStorage.setItem=()=>{throw Error("quota")};!changeAquarium("feed")&&aquarium.care[6]===0'));
assert.equal(re.storage['nisekura-v1'],prior);
assert(R('changeAquarium("toggle",6)&&changeAquarium("toggle",0)&&aquarium.care[0]===5'));
console.log('PASS: aquarium selection, capacity, feeding, retention, reload, validation and failed writes');
`;
new Function('require','__dirname',setup+'\n'+checks)(require,__dirname);
