const fs=require('node:fs');
const setup=fs.readFileSync(__dirname+'/check.cjs','utf8').split('// ---- New GRAND')[0]
 .replace("pathname:'/jocraft/'","search:prefs.flat?'?flat=1':'',pathname:'/jocraft/'");
const tests=String.raw`
const f=boot(null,{},{flat:true,'nisekura-v1':'untouched'}),R=c=>run(f,c);
R("paused=false;player.y=69;yaw=0;pitch=-.55;hit=ray();beginHunt(true)");
assert(R('!hunt.spot&&items.coin===0'));
R("items.coin=5;beginHunt(true);beginHunt(false)");
assert(R("hunt.spot?.custom&&!hunt.guide&&items.coin===0"));
assert(f.api.save());
const re=boot(null,{},{flat:true,'nisekura-flat-v1':f.storage['nisekura-flat-v1']}),T=c=>run(re,c);
assert(T("hunt.spot.custom&&items.coin===0"));
T('paused=false;cancelHunt();cancelHunt()');
assert(T('!hunt.spot&&items.coin===5'));
assert(R("openChest(...hit.prev)&&!openChest(...hit.prev)&&items.coin===5&&!hunt.found"));
R("hit=ray();beginHunt(true);edit(...hit.prev,3)");
assert(R("!hunt.spot&&items.coin===5&&get(...hit.prev)===3"));
for(let i=0;i<3;i++){
 R("beginHunt(false);huntCompass();window.p=hunt.spot");
 assert(R("p&&!p.custom&&huntOffset().d>17&&get(p.x,p.y,p.z)===B_CHEST&&!openChest(p.x,p.y,p.z)"));
 assert.throws(()=>R("validateSave({...snapshot(),hunt:{...hunt,spot:{...p,y:-1}}})"));
 R("player.x=p.x+.5;player.z=p.z-1;player.y=p.y");
 assert(R("openChest(p.x,p.y,p.z)&&!openChest(p.x,p.y,p.z)&&!hunt.spot"));
}
assert(R("hunt.found===3&&items.coin===21&&items.crystal===1&&items.chests===3"));
R("beginHunt(false)");
assert(f.api.save());
const last=boot(null,{},{flat:true,'nisekura-flat-v1':f.storage['nisekura-flat-v1']});
assert(run(last,"hunt.found===3&&hunt.guide&&hunt.spot&&!storageBlocked"));
assert(run(last,"cancelHunt();items.coin===21&&!hunt.spot"));
const legacy=boot(null,{},{flat:true,'nisekura-flat-v1':R('JSON.stringify({...snapshot(),hunt:undefined,changes:[]})')});
assert(run(legacy,'!storageBlocked&&!hunt.spot&&hunt.found===0'));
assert(run(legacy,'setGameMode("survival");beginHunt(false);!hunt.spot'));
const g=boot();
assert(run(g,'setGameMode("creative");beginHunt(false);!!hunt.spot'));
console.log("PASS: maps, rewards, handoff, reload, overwrite, cancellation and normal terrain");
`;
new Function('require','__dirname',setup+'\n'+tests)(require,__dirname);
