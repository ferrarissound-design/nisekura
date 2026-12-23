const fs=require('node:fs');
const setup=fs.readFileSync(__dirname+'/check.cjs','utf8').split('// ---- New GRAND')[0]
 .replace("pathname:'/jocraft/'","search:'?flat=1',pathname:'/jocraft/'");
const tests=String.raw`
const key='nisekura-flat-v1';
for(const level of [85,SEA0,51]){
 const tank=boot(),T=c=>run(tank,c);
 T('play();setLifeMode("off");player.x=1024.5;player.z=1024.5;player.y='+level+';flying=true;yaw=0;pitch=-.42;streamChunks(true)');
 T('for(let x=1022;x<=1026;x++)for(let z=1024;z<=1029;z++){edit(x,player.y-1,z,7);edit(x,player.y,z,10);edit(x,player.y+1,z,0);edit(x,player.y+2,z,0)}');
 T('eggSp=LIFE_BY_ID.ayu.i;placeEgg(viewDir())');
 const wet='life.some(c=>c.manual&&c.sp.id==="ayu"&&Math.floor(c.y)==='+level+'&&peek(c.x,c.y,c.z)===10)';
 assert(T(wet),'fish must start in the selected water');
 T('for(let i=0;i<300;i++)updateLife(.016,player)');
 assert(T(wet+'&&save()'));
 const re=boot(null,{},{[key]:tank.storage[key]});
 assert(run(re,'streamChunks(true);for(let i=0;i<90;i++)updateLife(.016,player);'+wet));
}
const d=boot(),R=c=>run(d,c);
R('play();setLifeMode("off");player.y=80;player.x=1.5;player.z=1024.5;flying=true;streamChunks(true);eggSp=LIFE_BY_ID.eagle.i');
R('placeEgg([1,0,0])');
assert.equal(R('lifeSave().eggs.length'),1);
assert(R('save()'));
for(const pos of ['1.5,80,1024,-1,0,0','W-1,80,1024,1,0,0','1024,80,1,0,0,-1','1024,80,W-1,0,0,1','1024,H-4,1024,0,1,0','W-8.001,80,1024,1,0,0']){
 R('[player.x,player.y,player.z,...window.dir]=['+pos+'];placeEgg(dir)');
 assert(R('save() && lifeSave().eggs.length===1'),pos);
}
R('for(let i=0;i<600;i++)updateLife(.016,player)');
assert(R('save()'));
assert(run(boot(null,{},{[key]:d.storage[key]}),'!storageBlocked&&lifeSave().eggs[0][0]==="eagle"'));
console.log('PASS: egg placement at four edges, serialization rounding and ceiling');
`;
new Function('require','__dirname',setup+'\n'+tests)(require,__dirname);
