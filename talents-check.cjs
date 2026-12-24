const fs=require('node:fs');
const setup=fs.readFileSync(__dirname+'/check.cjs','utf8').split('// ---- New GRAND')[0]
 .replace("pathname:'/jocraft/'","search:prefs.query||(prefs.wide?'?wide=1':''),pathname:'/jocraft/'");
const tests=String.raw`
const key='nisekura-trail-v1',query='?regions=6',game=boot(null,{},{query}),R=code=>run(game,code);
R('bonds.fill(3);friendId=0;paused=false;time=1;dayTime=.4;climate.weather=0');
assert(R('talentLevel(0)===1&&!snapshot().trailFriends.training'));
R('trainFriend(0);items.carrot=5;trainFriend(1)');
assert(R('talentLevel(0)===1&&items.carrot===5'));
// Exercise the actual journal button with exactly enough wheat for both upgrades.
{
 const camel=boot(null,{},{query}),C=code=>run(camel,code);
 C('bonds[1]=3;friendId=1;items.wheat=0;journalUI()');
 const train=camel.nodes.talentTrain;
 assert(train.disabled);
 C('items.wheat=4;journalUI()');
 for(const [level,wheat] of [[2,3],[3,0]]){
  assert(!train.disabled&&!train.classList.contains('hidden'));
  train.onclick();
  assert.equal(C('talentLevel(1)'),level);
  assert.equal(C('items.wheat'),wheat);
  assert.equal(train.classList.contains('hidden'),level===3);
 }
 C('items.wheat=4');train.onclick();
 assert(C('talentLevel(1)===3&&items.wheat===4'));
 C('bonds[0]=3;friendId=0;journalUI()');
 assert(!train.classList.contains('hidden'));
 C('friendId=1;journalUI()');
 assert(train.classList.contains('hidden'));
}
for(let i=0;i<12;i++){
 R('friendId='+i+';items[produce[talents[friendId][1]][0]]=5;trainFriend(friendId)');
 assert(R('talentLevel(friendId)===2&&items[produce[talents[friendId][1]][0]]===4'));
 R('trainFriend(friendId);trainFriend(friendId)');
 assert(R('talentLevel(friendId)===3&&items[produce[talents[friendId][1]][0]]===1'));
}
assert(game.api.save());
const re=boot(null,{},{query,[key]:game.storage[key]});
assert(run(re,'!storageBlocked&&friendId===11&&snapshot().trailFriends.training.every(n=>n===2)'));
assert(run(re,'chooseFriend(-1);activeTalent(11)===0&&training[11]===2'));
for(const training of [null,{},[],Array(11).fill(1),...[-1,3,1.2,'1',null].map(n=>[n,...Array(11).fill(0)])]){
 assert.throws(()=>R('validateSave({...snapshot(),trailFriends:{bonds:bonds.slice(),active:-1,training:'+JSON.stringify(training)+'}})'))
}
assert.throws(()=>R('validateSave({...snapshot(),trailFriends:{bonds:Array(12).fill(2),active:-1,training:training.slice()}})'));
R('Object.assign(player,{x:1024.5,y:174,z:1024.5});flying=false;ground=true;friendId=0;jump()');
assert(R('Math.abs(vy-9.1)<.001'));
R('friendId=1;ground=true;edit(1024,173,1024,6)');
assert(R('travelBonus(false)===1.6'));
R('friendId=2;edit(1024,172,1024,10);edit(1024,173,1024,0);castLine([0,-1,0])');
assert(R('floatHook&&floatHook.wait<=1.6'));
R('floatHook=null;friendId=3;pitch=-Math.PI/2;edit(1024,172,1024,3);window.rock=ray();dig={...rock,need:1,p:0,chipT:1};mineHeld=true;digTick(.2)');
assert(R('Math.abs(dig.p-.35)<.001'));
R('mineHeld=false;dig=null;friendId=4;flying=true');
assert(R('travelBonus(false)===1.3'));
assert(R('flying=false;friendId=5;travelBonus(true)===1.75'));
assert(R('friendId=6;ground=true;travelBonus(false)===1.3'));
R('friendId=7;edit(1025,173,1024,1);makePlot(1025,173,1024,0);farmElapsed=0;farmTick(1)');
assert(R('plots.get(idx(1025,173,1024)).age===1.6'));
R('friendId=8;edit(1024,183,1024,4)');
assert(R('ray([0,1,0])?.t===4&&!ray([0,1,0],6)'));
R('friendId=9;items.wheat=0;plots.get(idx(1025,173,1024)).age=30;plantPlot({x:1025,y:173,z:1024,t:1},0)');
assert.equal(R('items.wheat'),5);
R('friendId=10;edit(1026,174,1024,ORE_DIA);scoutOre()');
assert.match(R('$("talentHint").textContent'),/東2/);
R('friendId=11;vy=-12;ground=false;update(.01)');
assert.equal(R('vy'),-4);
assert(R('cart={kind:"saddle"};activeTalent(11)===0'));
console.log('PASS: twelve talents, food costs, cap, validation, recall, riding and reload');
`;
new Function('require','__dirname',setup+'\n'+tests)(require,__dirname);
