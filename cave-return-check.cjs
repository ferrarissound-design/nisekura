const assert=require('node:assert/strict');
const {boot,run}=require('./tests/harness.cjs');
const world=boot(),R=code=>run(world,code);
// Use a real cave entrance and revisit it after altering the landing column.
R('window.tour={};for(const _ of scanCaveSpots(tour)){};caveList=[tour.spots[0]];nextCave()');
assert(R('!paused&&!collides(player)'));
R('window.origin=[Math.floor(player.x),Math.floor(player.y),Math.floor(player.z)];spawn();edit(...origin,7);paused=true;nextCave()');
assert(R('!paused&&!collides(player)&&get(...origin)===7'),'revisit must find safe footing');
// Fill every candidate column, including the two blocks above the original anchor.
R('spawn();paused=true;window.home={...player};const p0=caveList[0];for(const [a,b] of CAVE_OFFS)for(let y=Math.floor(p0.y)-14;y<=Math.floor(p0.y)+4;y++)edit(Math.floor(p0.x)+a,y,Math.floor(p0.z)+b,3);nextCave()');
assert(R('paused&&JSON.stringify(player)===JSON.stringify(home)'),'no safe spot must leave the tour paused');
console.log('PASS: cave return after construction and fully blocked landing');
