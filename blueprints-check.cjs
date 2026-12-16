const fs=require('node:fs');
const setup=fs.readFileSync(__dirname+'/check.cjs','utf8').split('// ---- New GRAND')[0]
 .replace("pathname:'/jocraft/'","search:prefs.flat?'?flat=1':'',pathname:'/jocraft/'");
const tests=String.raw`
const src=boot(null,{},{flat:true}),S=code=>run(src,code);
S('editMany([[10,69,10,7],[11,69,10,SIGN],[12,69,10,NOTE],[13,69,10,BED],[13,69,11,PILLOW],[14,69,10,PAINTING],[15,69,10,B_DOOR],[15,70,10,B_DOOR+1]])');
S('signNotes.set(idx(11,69,10),"森の家");tuned.set(idx(12,69,10),6);photoFrames.set(idx(14,69,10),3)');
S('buildArea=areaBetween([10,69,10],[15,70,11]);runBulk("copy");library.add(library.capture("森の家",blueprint))');
assert(S('blueprint.cells[4][4]===3&&library.read()[0].doc.cells[4][4]===null'));
const example=S('library.decode('+JSON.stringify(fs.readFileSync(__dirname+'/docs/examples/cabin.json','utf8'))+')');
assert.equal(example.cells.length,117);
assert(S('library.capture("上限",{size:[32,4,32],cells:Array.from({length:4096},(_,i)=>[i%32,i>>10,i>>5&31,7])}).cells.length===4096'));
const dst=boot(null,{},src.storage),D=code=>run(dst,code);
D('setGameMode("creative");window.entry=library.read()[0];blueprint=library.decode(library.current(entry))');
assert.equal(D('blueprint.name'),'森の家');
assert.match(D('runBulk("paste",7,[40,170,40])'),/8個/);
assert(D('get(40,170,40)===7&&signNotes.get(idx(41,170,40))==="森の家"&&tuned.get(idx(42,170,40))===6&&!photoFrames.size'));
assert.match(D('runBulk("paste",7,[39,170,40])'),/貼り付け先/);
assert(!D('get(39,170,40)'));
assert.match(D('runBulk("undo")'),/戻し/);
assert(D('!get(40,170,40)&&!signNotes.size&&!tuned.size'));
assert.match(D('runBulk("redo")'),/やり直し/);
assert(dst.api.save());
const reload=boot(null,{},dst.storage);
assert(run(reload,'get(40,170,40)===7&&library.read().length===1&&signNotes.get(idx(41,170,40))==="森の家"'));
assert.throws(()=>D('library.add(blueprint)'),/同じ名前/);
for(const change of ['d.kind="world"','d.version=2','d.size=[33,1,1]','d.size=[32,32,32]','d.cells=[]','d.cells.pop()',
 'd.cells[0][0]=-1','d.cells[0][2]=.5','d.cells[0][4]=1','d.cells[1][4]="a".repeat(17)','d.cells[2][4]=8',
 'd.cells.push(d.cells[0])','d.cells[4][4]=1','d.name=""','d.cells[3][3]=7',
 ...[0,11,17,34,35,190,198,208,216,220,222,256].map(t=>'d.cells[0][3]='+t)]){
 assert.throws(()=>D('(()=>{const d=JSON.parse(entry.raw);'+change+';library.decode(JSON.stringify(d))})()'),/設計図/,change)
}
D('localStorage.setItem("jocraft2-blueprint-v1-0","broken")');
assert.throws(()=>D('library.remove(entry)'),/別の画面/);
D('for(let n=1;n<8;n++)library.add(library.capture("塔"+n,blueprint))');
assert.throws(()=>D('library.add(blueprint)'),/8件/);
assert(D('library.read()[0].raw==="broken"&&!library.read()[0].doc'));
D('library.remove(library.read()[2]);window.write=localStorage.setItem;localStorage.setItem=()=>{throw Error("quota")}');
assert.throws(()=>D('library.add(blueprint)'),/quota/);
assert(D('library.read().length===7&&library.read()[0].raw==="broken"'));
console.log('PASS: cross-world paste, metadata, undo/redo, malformed files, capacity, failed writes and stale deletions');
`;
new Function('require','__dirname',setup+'\n'+tests)(require,__dirname);
