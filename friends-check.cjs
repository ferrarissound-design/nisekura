const fs=require('node:fs');
const setup=fs.readFileSync(__dirname+'/check.cjs','utf8').split('// ---- New GRAND')[0]
 .replace("pathname:'/jocraft/'","search:prefs.query||(prefs.wide?'?wide=1':''),pathname:'/jocraft/'");
const tests=String.raw`
const key='nisekura-trail-v1',prefs={query:'?regions=6','nisekura-quest-v1':'old'},f=boot(null,{},prefs),R=c=>run(f,c);
assert(R('friendId===-1&&!trailPet&&!snapshot().trailFriends'));
R('feedFriend(1);chooseFriend(1)');
assert(R('friendId===-1&&bonds.every(b=>!b)'));
R('visitVillage(1);lifeMode="off";feedFriend(1);lifeMode="all";feedFriend(2)');
assert(R('bonds.every(b=>!b)'));
R('feedFriend(1);chooseFriend(1)');
assert(R('friendId===-1&&bonds[1]===1'));
R('feedFriend(1);feedFriend(1);feedFriend(1);chooseFriend(1)');
assert(R('friendId===1&&bonds[1]===3&&buddies.length===0&&!feedingSpot()'));
R('while(chunkQueue.length)streamChunks();pkX=1e9;trailFriendTick(.05)');
assert(R('trailPet&&trailPet.y===77&&trailPet.ground'));
R('player.z-=6;for(let j=0;j<150;j++)trailFriendTick(.04)');
assert(R('Math.hypot(trailPet.x-player.x,trailPet.z-player.z)<3'));
R('player.y=165;trailFriendTick(1)');
assert(R('!trailPet&&friendId===1'));
for(let i=0;i<12;i++){
 if(i===1)continue;
 R('visitVillage('+i+');for(let n=0;n<3;n++)feedFriend('+i+')');
 assert.equal(R('bonds['+i+']'),3)
}
R('chooseFriend(11)');
assert(R('friendId===11&&bonds.every(n=>n===3)&&!trailPet&&items.coin===12'));
assert(f.api.save());
const re=boot(null,{},{query:'?regions=6',[key]:f.storage[key]});
assert(run(re,'!storageBlocked&&friendId===11&&snapshot().trailFriends.bonds.every(n=>n===3)'));
assert(run(re,'chooseFriend(-1);friendId===-1&&snapshot().trailFriends.active===-1&&!trailPet'));
const b=Array(12).fill(0);
for(const data of [null,{}, {bonds:b,active:1},{bonds:b,active:12},{bonds:b,active:-2},{bonds:b,active:1.5},
 {bonds:b.slice(1),active:-1},...[4,-1,1.5,"2",null].map(n=>({bonds:[n,...b.slice(1)],active:-1}))]){
 assert.throws(()=>R('validateSave({...snapshot(),trailFriends:'+JSON.stringify(data)+'})'))
}
console.log('PASS: village feeding, twelve bonds, friend recall, walking, switching, journal and reload');
`;
new Function('require','__dirname',setup+'\n'+tests)(require,__dirname);
