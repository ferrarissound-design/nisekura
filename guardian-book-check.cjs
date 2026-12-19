const fs=require('node:fs');
const setup=fs.readFileSync(__dirname+'/check.cjs','utf8').split('// ---- New GRAND')[0]
 .replace("pathname:'/jocraft/'","search:prefs.query||(prefs.wide?'?wide=1':''),pathname:'/jocraft/'");
const tests=String.raw`
const key='nisekura-quest-v1',prefs={query:'?regions=5','nisekura-twelve-v1':'old'},f=boot(null,{},prefs),R=c=>run(f,c);
const book=R('GuardianBook');
assert(R('paused=true;!setGuardianTitle("trail")&&!snapshot().guardianTitle'));
assert.equal(book.entries({}).filter(e=>e.known).length,0);
for(const v of ['trail','crown',null,5,'','legend',{}])assert.throws(()=>R('validateSave({...snapshot(),guardianTitle:'+JSON.stringify(v)+'})'));
R('regionStamps=8');
assert(R('setGuardianTitle("trail")&&!setGuardianTitle("map")&&chosenTitle==="trail"'));
const old=boot(null,{},{query:'?regions=5',[key]:f.storage[key]});
assert(run(old,'chosenTitle==="trail"&&snapshot().guardianTitle==="trail"&&!storageBlocked'));
assert(R('setGuardianTitle("")&&!Object.hasOwn(snapshot(),"guardianTitle")'));
R('regionStamps=4095;clearedVaults=63');
assert.equal(R('GuardianBook.badges(guideState()).filter(b=>b.earned).length'),4);
assert(!R('GuardianBook.entries(guideState())[12].known'));
R('clearedVaults=4095');
assert(R('GuardianBook.entries(guideState())[12].known&&!setGuardianTitle("crown")'));
R('skyCrowned=true;relicMask=7');
assert.equal(R('GuardianBook.badges(guideState()).filter(b=>b.earned).length'),8);
assert(R('setGuardianTitle("legend")'));
const raw=f.storage[key],re=boot(null,{},{query:'?regions=5',[key]:raw});
assert(run(re,'!storageBlocked&&chosenTitle==="legend"&&save()'));
R('localStorage.setItem=()=>{throw Error("quota")}');
assert(R('!setGuardianTitle("trail")&&chosenTitle==="legend"'));
assert.equal(f.storage[key],raw);
for(let i=0;i<13;i++)for(let j=0;j<12;j++){
 const g=book.preview(i,j);
 assert(g.phase==='boss'&&g.danger.has(g.pos));
 assert([1,-1,11,-11].some(s=>g.floor.has(g.pos+s)&&!g.danger.has(g.pos+s)))
}
console.log('PASS: 156 warning examples, book, eight titles, unlocks, reload and rollback');
`;
new Function('require','__dirname',setup+'\n'+tests)(require,__dirname);
