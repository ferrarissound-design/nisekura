const fs=require('node:fs');
const setup=fs.readFileSync(__dirname+'/check.cjs','utf8').split('// ---- New GRAND')[0]
 .replace("pathname:'/jocraft/'","search:prefs.flat?'?flat=1':'',pathname:'/jocraft/'");
const tests=String.raw`
const f=boot(null,{},{flat:true,'nisekura-v1':'untouched'}),R=c=>run(f,c);
R('paused=false;player.y=69;yaw=0;window.prompt=()=>"星の宿"');
for(let t=223;t<=255;t++){
 R('opaqueW.n=0;emitPart('+t+',1024,69,1027,500,1,false)');
 assert(R('opaqueW.n>0&&opaqueW.a.subarray(0,opaqueW.n).every(Number.isFinite)'));
}
for(let d=0;d<4;d++){
 R('yaw='+d+'*Math.PI/2');
 assert.equal(R('partCells(SIGN,1024,69,1027).cells[0][3]'),224+d);
 assert.equal(R('partCells(POT,1024,69,1027).cells[0][3]'),223);
 assert.equal(R('partCells(RUG+15,1024,69,1027).cells[0][3]'),255);
}
R('yaw=0;window.src=idx(1024,69,1027);window.dest=idx(1027,69,1027)');
assert(R('placePart(SIGN,1024,69,1027)&&signNotes.get(src)==="星の宿"'));
R("buildArea=areaBetween([1024,69,1027],[1024,69,1027]);runBulk('copy');runBulk('paste',7,[1027,69,1027])");
assert(R('signNotes.get(src)===signNotes.get(dest)'));
R("runBulk('undo')");assert(!R('signNotes.has(dest)'));
R("runBulk('redo')");assert.equal(R('signNotes.get(dest)'),'星の宿');
R('window.prompt=()=>"新しい名前";useDecoration({x:1027,y:69,z:1027,t:SIGN})');
assert.match(R("runBulk('undo')"),/看板/);
R("runBulk('clear');runBulk('undo')");assert.equal(R('signNotes.get(src)'),'星の宿');
R('window.prompt=()=>null');assert(!R('placePart(SIGN,1024,69,1028)'));
assert(R('placePart(DRAPE,1026,70,1028)&&useDecoration({x:1026,y:70,z:1028,t:DRAPE})&&get(1026,70,1028)===DRAWN'));
assert(R('decorFacing(PAINTING,{x:4,z:5,prev:[3,1,5]})===1'));
R('placePart(RUG+15,1025,69,1027)');
assert(f.api.save());
const re=boot(null,{},{flat:true,'nisekura-flat-v1':f.storage['nisekura-flat-v1']});
assert(run(re,'signNotes.get(idx(1027,69,1027))==="新しい名前"&&get(1026,70,1028)===DRAWN&&get(1025,69,1027)===255'));
assert.throws(()=>R('validateSave({...snapshot(),signNotes:[[src,"a".repeat(17)]]})'));
assert.throws(()=>R('validateSave({...snapshot(),signNotes:[[123,"a"]]})'));
R('breakPart({x:1024,y:69,z:1027,t:SIGN})');assert(!R('signNotes.has(src)'));
console.log('PASS: decor meshes, rotation, sign edits, copy/undo, curtains, reload and cleanup');
`;
new Function('require','__dirname',setup+'\n'+tests)(require,__dirname);
