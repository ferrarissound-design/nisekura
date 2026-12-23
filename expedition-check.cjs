const fs=require('node:fs');
const setup=fs.readFileSync(__dirname+'/check.cjs','utf8').split('// ---- New GRAND')[0]
 .replace("pathname:'/jocraft/'","search:prefs.query||(prefs.wide?'?wide=1':''),pathname:'/jocraft/'");
const tests=String.raw`
const f=boot(null,{},{query:'?flat=1'}),R=c=>run(f,c);
assert(R('!snapshot().expedition'));
R('toggleStar(7);showSlot(7);showSlot(8);showSlot(7)');
assert(R('trip.recent.join()==="7,8"&&trip.stars[0]===7&&save()'));
assert.throws(()=>R('validateSave({...snapshot(),expedition:{recent:[7,7]}})'));
assert.throws(()=>R('validateSave({...snapshot(),expedition:{stars:[999]}})'));
const re=boot(null,{},f.storage);
assert(run(re,'trip.stars[0]===7&&trip.recent.length===2'));
console.log('PASS: item search preferences and recent selection');
`;
new Function('require','__dirname',setup+'\n'+tests)(require,__dirname);
