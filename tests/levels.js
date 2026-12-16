const assert=require('node:assert/strict')
const levels=require('../web/levels.json'),F=require('../web/engine'),{analyze}=require('../tools/balance')
const routes=[],maxDelays=[]
assert.equal(levels.length,100)
for(const [idx,L] of levels.entries()){
 const lv=idx+1, a=analyze(L)
 assert.ok(a.ways,'Level '+lv)
 assert.equal(a.ways,L.w)
 assert.equal(Math.round(a.smart*100),L.sm)
 assert.ok(F.verify(L,a.path))
 assert.equal(F.verify(L,a.path.slice(1)),false)
 routes.push(a.path)
 for(const speed of [1,2]){
  const p=F.create(L)
  let i=0,wait=0,longest=0
  for(let frame=0;frame<60*180&&p.left;frame++){
   if(i<a.path.length&&frame%18===0){
    if(F.launch(p,a.path[i])){i++;wait=0}
   }
   const result=F.step(p,speed/60)
   if(i<a.path.length){wait+=1/60;longest=Math.max(longest,wait)}
   assert.notEqual(result,'stuck','Level '+lv)
  }
  assert.equal(p.left,0,'Level '+lv)
  assert.ok(!p.armor.size)
  if(L.rule.key!=null)assert.ok(p.key)
  if(lv%10===0)assert.ok(p.hive)
  if(speed===1)maxDelays.push(longest)
 }
}
console.log('100 levels finished at both speeds. Longest tap interval:',Math.max(...maxDelays).toFixed(2))
console.log('Over 5s:',maxDelays.map((v,i)=>[i+1,v]).filter(x=>x[1]>5))
if(process.argv.includes('--tutorial'))require('fs').writeFileSync(__dirname+'/../web/tutorial.js','const tutorials='+JSON.stringify(routes.slice(0,3))+'\n')
assert.ok(Math.max(...maxDelays)<=5,'Wait budget exceeded')
if(!process.argv.includes('--tutorial'))assert.equal(require('fs').readFileSync(__dirname+'/../web/tutorial.js','utf8').trim(),'const tutorials='+JSON.stringify(routes.slice(0,3)))
