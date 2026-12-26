// Regression checks for title, autosave and overlay transitions.
const fs=require('node:fs');
const setup=fs.readFileSync(__dirname+'/check.cjs','utf8').split('// ---- New GRAND')[0];
const tests=String.raw`
const key='nisekura-v1';
{
 const first=boot();
 for(const id of ['wideSwitch','trailSwitch','meadowSwitch','flatTitle']){
  first.nodes[id].onclick();
  assert.equal(first.storage[key],undefined,id+' must preserve the initial mode picker')
 }
 first.c.document.onkeydown({code:'Digit1'});first.windowEvents.pagehide();
 assert.equal(first.storage[key],undefined);
 assert(run(first,'!trip.recent'));
 first.nodes.play.onclick();
 assert(run(first,'!modeChosen&&paused&&!$("modePick").classList.contains("hidden")'))
}
{
 const d=boot('bad');
 assert(run(d,'storageBlocked && paused'));
 d.nodes.photoMenu.onclick();
 assert(run(d,'paused && !photoMode'));
 assert.equal(d.storage[key],'bad');
}
{
 const d=boot();
 d.c.onblur();
 d.c.document.hidden=true;d.events.visibilitychange();
 d.windowEvents.pagehide();
 assert.equal(d.storage[key],undefined);
 const re=boot(d.storage[key]);
 re.nodes.play.onclick();
 assert(run(re,'paused && !modeChosen && !$("modePick").classList.contains("hidden")'));
 re.nodes.pickCreative.onclick();
 re.nodes.craftBtn.onclick();
 assert(run(re,'!$("craft").classList.contains("hidden")'));
 re.c.document.onkeydown({code:'Escape'});
 assert(run(re,'paused && $("craft").classList.contains("hidden") && !$("menu").classList.contains("hidden")'));
 assert.equal(JSON.parse(re.storage[key]).gameMode,'creative');
 re.nodes.photoMenu.onclick();
 assert(run(re,'photoMode && !paused'));
 re.nodes.photoExit.onclick();
 assert(run(re,'!photoMode && !paused'));
 run(re,'dayTime=.45');re.windowEvents.pagehide();
 assert.equal(JSON.parse(re.storage[key]).dayTime,.45);
}
console.log('PASS: protected saves, initial mode picker, Escape, photos and gameplay autosave');
`;
new Function('require','__dirname',setup+'\n'+tests)(require,__dirname);
