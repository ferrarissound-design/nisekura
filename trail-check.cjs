const fs=require('node:fs');
const setup=fs.readFileSync(__dirname+'/check.cjs','utf8').split('// ---- New GRAND')[0]
 .replace("pathname:'/jocraft/'","search:prefs.query||(prefs.wide?'?wide=1':''),pathname:'/jocraft/'");
const tests=String.raw`
const key='nisekura-trail-v1',prefs={query:'?regions=6','nisekura-quest-v1':'old'},f=boot(null,{},prefs),R=c=>run(f,c);
assert(R('TRAIL&&QUEST&&terrainVersion===18&&creative&&!storageBlocked&&regions.villages.length===12'));
assert(R('!Object.hasOwn(snapshot(),"souvenirs")'));
for(const a of [null,{},[{i:0},{i:0}],[{i:12}],[{i:1.2}],[{i:2,x:3}],[{i:1,x:4096,y:2,z:2}],[{i:0,x:2,y:191,z:2}]]){
 assert.throws(()=>R('validateSave({...snapshot(),souvenirs:'+JSON.stringify(a)+'})'))
}
assert(R('new Set(regions.villages.map(v=>v.animal)).size===12'));
R('items.coin=0;$("trailBuy").onclick()');assert.equal(R('souvenirs.size'),0);
for(let i=0;i<12;i++){
 R('visitVillage('+i+')');
 assert(R('!collides(player)&&localTrader()?.i==='+i),String(i));
 assert(R('get(localTrader().x,localTrader().y+1,localTrader().z-8)===0'));
 if(i===0){
  R('$("trailBuy").onclick();placeSouvenir(0,false)');
  assert(R('items.coin===0&&souvenirs.get(0).x!==undefined'));
 }
 if(i===1){
  R('$("trailBuy").onclick()');assert.equal(R('souvenirs.size'),1);
  R('items.coin=1;$("trailBuy").onclick();$("trailBuy").onclick()');
  assert(R('items.coin===0&&souvenirs.size===2'))
 }
}
assert(R('regions.treasures.length===3&&regions.treasures.every(p=>get(...p)===34)'));
assert(R('regionStamps===4095&&items.coin===12'));
R('placeSouvenir(0,false);placeSouvenir(1,false)');
assert(R('souvenirs.get(1).x===undefined&&souvenirs.get(0).x===player.x-.5'));
assert(R('(()=>{const v=localTrader();edit(v.x,v.y+1,v.z+1,0);return !localTrader()})()'));
assert.equal(fingerprint(f.api,744,770,3196,3222,95),1587470253);
const worker={Uint8Array,Int16Array,Float32Array,Float64Array,ArrayBuffer,Map,Set,Math,JSON,Number,postMessage:m=>worker.result=m};
vm.createContext(worker);vm.runInContext(R('lodWorkerSource()'),worker);
for(const [step,x,z] of [[2,704,3200],[4,896,768],[8,3328,512]]){
 worker.onmessage({data:{id:1,step,x0:x,z0:z}});
 const bytes=R('(()=>{const it=tileMesh('+[step,x,z]+');while(!it.next().done);return lw.u8.slice(0,lw.n*12)})()');
 assert(bytes.length&&Buffer.from(bytes).equals(Buffer.from(worker.result.bytes)));
}
assert(f.api.save());assert.equal(f.storage['nisekura-quest-v1'],'old');
const re=boot(null,{},{query:'?regions=6',[key]:f.storage[key]});
assert(run(re,'!storageBlocked&&souvenirs.size===2&&snapshot().souvenirs[0].x===3417'));
assert(run(re,'placeSouvenir(0,true);snapshot().souvenirs[0].x===undefined'));
assert(run(re,'changeRealm()&&location.href==="/jocraft/?realm=star&home=trail"'));
const star=boot(null,{},{query:'?realm=star&home=trail'});
assert(run(star,'changeRealm()&&location.href==="/jocraft/?regions=6"'));
const old=boot(null,{},{query:'?regions=5'});
assert(run(old,'!TRAIL&&regions.villages.length===0&&terrainVersion===17'));
assert.throws(()=>run(old,'validateSave({...snapshot(),terrainVersion:18})'));
console.log('PASS: twelve villages, trades, miniatures, worker, star and saves');
`;
new Function('require','__dirname',setup+'\n'+tests)(require,__dirname);
