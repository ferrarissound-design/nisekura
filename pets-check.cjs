const fs=require('node:fs');
const setup=fs.readFileSync(__dirname+'/check.cjs','utf8').split('// ---- New GRAND')[0]
 .replace("pathname:'/jocraft/'","search:prefs.flat?'?flat=1':'',pathname:'/jocraft/'");
const tests=String.raw`
const f=boot(null,{},{flat:true,'nisekura-v1':'untouched'}),R=c=>run(f,c);
R("paused=false;life.length=0;player.y=69;yaw=0;pkX=1e9;for(const sp of buddyModels)newBuddy(sp,buddySpot(sp),sp.name)");
assert(R('buddies.length===2&&lifeSave().eggs.length===0&&buddies.every(c=>c.y===69)'));
assert(R('buddyModels.every(s=>s.nq>12&&lifeModel.a.subarray(s.q0*36,(s.q0+s.nq)*36).every(Number.isFinite))'));
R("window.dog=buddies[0];window.cat=buddies[1];cat.wait=true;dog.nickname='まめ';player.z+=10");
const z=R('cat.z');
R('for(let i=0;i<150;i++)buddyTick(.04)');
assert.equal(R('cat.z'),z);
assert(R('Math.hypot(player.x-dog.x,player.z-dog.z)<2.5'));
R('for(const c of buddies){lifePose(c);lifeMatrices(c,player)}');
assert(R('buddies.every(c=>c.Mv.every(Number.isFinite))'));
R('dog.x=10;buddyTick(.1)');
assert(R('Math.abs(dog.x-player.x)<4'));
R('player.y=130');assert(!R('recallBuddy(cat)'));assert(R('cat.wait'));
R('player.y=69');
assert(f.api.save());
const re=boot(null,{},{flat:true,'nisekura-flat-v1':f.storage['nisekura-flat-v1']});
assert(run(re,"buddies.length===2&&buddies[0].nickname==='まめ'&&buddies[1].wait"));
assert.equal(run(re,'buddies[1].z'),z);
assert(R('recallBuddy(cat)&&!cat.wait'));
assert.throws(()=>R('validateSave({...snapshot(),buddies:[buddySave()[0],buddySave()[0]]})'));
assert.throws(()=>R('validateSave({...snapshot(),buddies:[{...buddySave()[0],name:""}]})'));
console.log('PASS: dog and cat meshes, following, waiting, recall, no landing, separate save and validation');
`;
new Function('require','__dirname',setup+'\n'+tests)(require,__dirname);
