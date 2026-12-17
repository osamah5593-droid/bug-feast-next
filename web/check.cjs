const assert=require('node:assert/strict')
const F=require('./engine'), levels=require('../mobile/levels.json'),paths=require('../build/paths.json')
const first=F.create(levels[0])
F.launch(first,2)
F.step(first,1/60)
assert.equal(first.bugs.length,2)
assert(first.bugs.every(b=>b.sp>=260&&b.sp<=340))
for(const speed of [1,2])for(const [idx,l] of levels.entries()){
 const p=F.create(l),path=paths[idx]
 let seed=idx*7919+13
 p.random=()=>((seed=seed*16807%2147483647)-1)/2147483646
 let state
 for(let i=0;i<14400&&state!=='win';i++){
  if(i%18===0&&p.moves.length<path.length)F.launch(p,path[p.moves.length])
  if(p.freeze>0){p.freeze-=1/60;continue}
  for(let k=0;k<speed;k++)state=F.step(p,1/60)
 }
 assert.equal(state,'win','stage '+(idx+1))
 assert(!p.armor.size&&!p.left)
}
console.log('200 campaign replays passed at original and optional double speed')
