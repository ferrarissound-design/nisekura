const fs=require('node:fs');
const setup=fs.readFileSync(__dirname+'/check.cjs','utf8').split('// ---- New GRAND')[0]
 .replace("pathname:'/jocraft/'","search:prefs.flat?'?flat=1':'',pathname:'/jocraft/'");
const tests=String.raw`
const world=boot(null,{},{flat:true}),R=c=>run(world,c);
R('Object.assign(player,{x:50.5,y:69,z:50.5});yaw=0;setGameMode("creative")');
for(const name of ['house','hotel','school','castle']){
 R('window.plan=buildingPlan("'+name+'");library.capture("test",plan)');
 assert.match(R('buildAhead(plan)'),/個のブロック/);
 assert(R('isDoor(get(50,70,53))'));
 assert.doesNotMatch(R('buildAhead(plan)'),/個のブロック/);
 R('runBulk("undo");runBulk("redo");runBulk("undo")');
 assert.equal(R('get(50,70,53)'),0)
}
assert.match(R('surveyBuildings()'),/家.*花の温室.*馬小屋/);
assert.equal(R('bulkUndo.length'),0);
for(const kind of ['stable','glasshouse'])for(let i=0;i<4;i++){
 R('yaw='+i+'*Math.PI/2;window.newPlan=buildingPlan("'+kind+'");library.capture("test",newPlan)');
 assert.match(R('buildAhead(newPlan)'),/個のブロック/);
 assert.doesNotMatch(R('surveyBuildings()'),/温室|馬小屋/);
 R('$("autoundo").onclick()');
 assert(R('bulkUndo.length===0&&!$("autoredo").disabled'));
 R('$("autoredo").onclick();$("autoundo").onclick()');
 assert.equal(R('bulkUndo.length'),0)
}
assert.match(R('surveyBuildings()'),/病院.*駅.*商業施設.*タワーマンション/);
for(const [kind,features] of Object.entries({hospital:'t===BED',mall:'t===MARKET',tower:'t===BED',station:'isRail(t)'})){
 for(let i=0;i<4;i++){
  R('yaw='+i+'*Math.PI/2;window.urban=buildingPlan("'+kind+'");library.capture("test",urban)');
  assert.equal(R('urban.cells.filter(([x,y,z,t])=>'+features+').length'),{hospital:4,mall:3,tower:7,station:15}[kind]);
  assert.match(R('buildAhead(urban)'),/個のブロック/);
  assert.doesNotMatch(R('buildAhead(urban)'),/個のブロック/);
  R('validateSave(snapshot());runBulk("undo");runBulk("redo");runBulk("undo")');
  assert(R('!bulkUndo.length&&!townBeds.size&&!kitchens.size&&!signNotes.size'))
 }
}
R('yaw=0;editMany([[50,71,56,3]])');
assert.match(R('buildAhead(plan)'),/空き地/);
assert.equal(R('get(50,70,53)'),0);
R('blueprint={size:[4,2,2],cells:[[0,0,0,BED],[0,0,1,PILLOW],[1,0,0,B_DOOR],[1,1,0,B_DOOR+1],[2,0,0,SIGN,"家"],[3,0,0,83]]}');
const before=R('JSON.stringify(blueprint)');
for(let i=0;i<4;i++)R('blueprint=transformPlan(blueprint);library.capture("t",blueprint)');
assert.equal(R('JSON.stringify(blueprint)'),before);
R('blueprint=transformPlan(blueprint,true)');
assert(R('blueprint.cells[2][3]===B_DOOR+16'));
R('blueprint=transformPlan(blueprint,true)');
assert.equal(R('JSON.stringify(blueprint)'),before);
assert.match(R('runBulk("paste",7,[80,69,80],repeatPlan(transformPlan(blueprint),3))'),/18個/);
assert(R('get(84,69,83)===BED+1&&get(85,69,83)===PILLOW+1&&signNotes.get(idx(84,69,81))==="家"'));
assert(R('repeatPlan(plan,3)===null'));
console.log('PASS: building templates, clearance, rotation, reflection, batch copies and undo');
`;
new Function('require','__dirname',setup+'\n'+tests)(require,__dirname);
