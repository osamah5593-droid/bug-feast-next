const F=require('../web/engine'),assert=require('node:assert/strict')
const levels=require('../web/levels.json'),{analyze}=require('../tools/balance')
let p=F.create(levels[0])
assert.equal(F.ready(p,p.cols[0][0]),false)
assert.equal(F.ready(p,p.cols[2][0]),true)
assert.ok(F.launch(p,0));assert.ok(F.wake(p));assert.equal(p.cols[0][0].c,0)
const tiny={N:2,g:'A2B2',c:[[[0,2]],[[1,2]],[],[]],s:1}
p=F.create({...tiny,rule:{link:[0,1]}})
assert.equal(F.reason(p,0),'two');F.expand(p);assert.ok(F.launch(p,0));assert.equal(F.countFree(p),0)
assert.equal(F.settle(p),'win')
p=F.create({...tiny,rule:{lock:1,key:0}})
assert.equal(F.reason(p,1),'lockedBox');F.launch(p,0);F.settle(p);assert.equal(F.reason(p,1),'')
p=F.create({...tiny,rule:{ice:0}})
assert.equal(F.reason(p,0),'ice')
p=F.create({...tiny,rule:{armor:[0,1]}})
F.launch(p,0);F.wave(p,10);assert.equal(p.left,4);F.wave(p,10);assert.equal(p.left,2)
p=F.create({...tiny,c:[tiny.c.flat(),[],[],[]],rule:{duo:0}})
F.launch(p,0);F.wave(p,10);assert.equal(p.slots[0].c,1);assert.equal(F.settle(p),'win')
assert.equal(new Set(F.cup()).size,7)
for(const l of levels){
 const path=analyze(l).path
 p=F.create(l);p.royal=3
 for(let i=0;i<190;i++)F.step(p,1/60)
 assert.ok(p.royal===0&&p.left<l.N*l.N)
 for(const k of path){assert.ok(F.launch(p,k));F.settle(p)}
 assert.equal(p.left,0)
}
console.log('Mechanics, royal helper on all 100 boards, and first tap passed.')
