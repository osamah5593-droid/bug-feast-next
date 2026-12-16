const assert=require('node:assert/strict')
const {makeServer}=require('../server')
const F=require('../tools/solver'),levels=require('../mobile/levels.json'),{analyze}=require('../tools/balance')
const server=makeServer(':memory:')
server.listen(0,'127.0.0.1',async()=>{
 try{
  const base='http://127.0.0.1:'+server.address().port
  const post=(route,data={},key='')=>fetch(base+'/api/'+route,{method:'POST',headers:{'content-type':'application/json',authorization:'Bearer '+key},body:JSON.stringify(data)})
  assert.equal((await fetch(base+'/')).status,200)
  assert.equal((await fetch(base+'/server.js')).status,404)
  const {key}=await (await post('new')).json()
  const save={level:2,stars:{1:3},log:{run:3,cup:{}},pu:{mag:1,x2:1,shd:1,queen:1}}
  assert.equal((await post('load')).status,401)
  assert.equal((await post('save',{rev:0,save},key)).status,200)
  assert.deepEqual(await (await post('load',{},key)).json(),{save,rev:1})
  assert.equal((await post('save',{rev:0,save},key)).status,409)
  assert.equal((await post('save',{rev:1,save:{coins:'bad'}},key)).status,400)
  const week=F.week(),n=F.cup()[0],entry={week,rounds:{[n]:analyze(levels[n-1]).path}}
  assert.equal((await post('score',{week,rounds:{[n]:[]}},key)).status,422)
  for(let i=0;i<2;i++){
   const result=await (await post('score',entry,key)).json()
   assert.equal(result.top[0].points,1)
  }
  console.log('Save, restore, conflict detection and weekly replay checks passed.')
 }finally{server.close()}
})
