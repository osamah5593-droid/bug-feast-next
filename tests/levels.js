const fs=require('node:fs'),assert=require('node:assert/strict')
const F=require('../tools/solver'),{CAP}=require('../tools/balance')
const levels=require('../mobile/levels.json'),original=require('../upstream/levels.json')
const paths=require('../tools/routes.json'),rules=require('../tools/rules.json')
assert.equal(levels.length,100)
assert.equal(paths.length,levels.length)
let boxes=0
for(const [i,l] of levels.entries()){
 const stage='Level '+(i+1)
 assert.equal(l.g,original[i].g)
 assert.equal(l.N,original[i].N)
 assert.equal(l.e,original[i].e)
 assert.equal(l.s,rules[i].s)
 assert.deepEqual(Object.keys(l.rule).sort(),Object.keys(rules[i].rule).sort())
 for(const key of ['key','lock','ice','hive','armor','mystery'])assert.deepEqual(l.rule[key],rules[i].rule[key])
 const target=Array(24).fill(0),actual=Array(24).fill(0)
 for(const color of F.decode(l.g,l.N))target[color]++
 assert.equal(l.c.length,4)
 assert.ok(new Set(l.c.map(col=>col[0][0])).size>1,stage+' opening colours')
 const layout=F.create(l)
 const lengths=layout.cols.map(a=>a.length)
 assert.ok(Math.max(...lengths)-Math.min(...lengths)<=1,stage+' queue balance')
 for(const col of layout.cols)for(const b of col){
  boxes++
  assert.ok(b.n+(b.next?.n||0)<=CAP,stage+' combined box')
  if(b.next)assert.notEqual(b.c,b.next.c)
 }
 for(const [color,n] of l.c.flat()){
  assert.ok(Number.isInteger(n)&&n>=1&&n<=CAP,stage+' count')
  actual[color]+=n
 }
 assert.deepEqual(actual,target,stage+' pixels')
 for(const color of target.keys()){
  const counts=l.c.map(col=>col.filter(b=>b[0]===color).length)
  if(counts.reduce((x,y)=>x+y)>1)assert.ok(counts.filter(Boolean).length>=2,stage+' colour '+color)
 }
 assert.equal(layout.cols.flat().filter(b=>b.linked).length,l.rule.link?2:0)
 assert.ok(F.verify(l,paths[i]),stage+' solution')
 assert.equal(F.verify(l,paths[i].slice(1)),false)
}
fs.mkdirSync('build',{recursive:true})
fs.writeFileSync('build/paths.json',JSON.stringify(paths))
if(process.argv.includes('--generate'))fs.writeFileSync('mobile/guide.json',JSON.stringify(paths.slice(0,3))+'\n')
assert.deepEqual(paths.slice(0,3),require('../mobile/guide.json'))
console.log('100 original pictures, '+boxes+' boxes, 4 balanced columns each, 100 solutions, three tutorials')
