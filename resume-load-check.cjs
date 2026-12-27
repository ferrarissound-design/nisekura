const fs=require('node:fs');
const setup=fs.readFileSync(__dirname+'/check.cjs','utf8').split('// ---- New GRAND')[0]
 .replace('vm.runInContext(script,c)','vm.runInContext(script.replace("function rebuild(cx,cz){","function rebuild(cx,cz){window.meshBuilds=(window.meshBuilds||0)+1;"),c)');
const tests=String.raw`
const f=boot();
run(f,'Object.assign(player,{x:320.5,y:175,z:640.5});flying=true');
assert(f.api.save());
const re=boot(f.storage['nisekura-v1'],{'nisekura-playing':'1'});
console.log('Resume builds',re.c.meshBuilds);
assert.equal(re.c.meshBuilds,9);
assert(run(re,'!paused&&centerCX===20&&centerCZ===40&&readyR>=1'));
`;
new Function('require','__dirname',setup+'\n'+tests)(require,__dirname);
