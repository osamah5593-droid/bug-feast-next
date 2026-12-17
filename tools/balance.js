// Rebuild queues from the original pixel art and the existing stage mechanics.
const fs=require('node:fs'),F=require('./solver'),levels=require('../upstream/levels.json')
const rules=require('./rules.json')
const CAP=30
function fragments(total,limit=CAP){
 const count=Math.ceil(total/limit)
 return Array.from({length:count},(_,i)=>Math.floor((i+1)*total/count)-Math.floor(i*total/count))
}
// Track several simultaneous exposure orders. Faster or slower taps and random
// flight paths can uncover different parts of the picture at the same count.
function order(L,random,attempt,limit){
 const parts=new Map()
 for(const [c,n] of L.c.flat())parts.set(c,fragments(n,limit))
 const pRule=L.rule
 const keyColor=F.decode(L.g,L.N)[pRule.key]
 const sequence=[]
 const states=Array.from({length:attempt<2?4:attempt<6?6:8},(_,i)=>{
  const p=F.create(L)
  const d=Array.from(p.grid,(_,k)=>Math.hypot(k%p.N-p.N/2,1.17*p.N-Math.floor(k/p.N)))
  p.priority=i===0?null:d.map((v,k)=>i===1?v:i===2?v+random()*3:i===3?v+random()*7:i===4?-k:i===5?Math.min(k%p.N,p.N-1-k%p.N,Math.floor(k/p.N),p.N-1-Math.floor(k/p.N)):i===6?k%p.N:-(k%p.N))
  return p
 })
 const seen=new Uint32Array(L.N**2)
 let pass=0
 function available(p,c,limit){
  const q=p.edge[c].slice()
  if(q.length>=limit)return limit
  pass++
  for(const i of q)seen[i]=pass
  const add=i=>{if(seen[i]!==pass&&p.grid[i]===c){q.push(i);seen[i]=pass}}
  for(let j=0;j<q.length&&q.length<limit;j++){
   const i=q[j],N=p.N
   if(i%N)add(i-1)
   if(i%N!==N-1)add(i+1)
   add(i+N);add(i-N)
  }
  return Math.min(limit,q.length)
 }
 while(states[0].left){
  const candidates=[]
  for(const [c,stack] of parts){
   if(!stack.length||states.some(p=>c===p.r.lock&&!p.key||c===p.r.ice&&p.done<2))continue
   if(states.some(p=>p.slots.some(b=>b?.c===c)))continue
   let n=stack[0], counts=states.map(p=>available(p,c,n))
   let safe=Math.min(...counts),sum=counts.reduce((a,b)=>a+b,0)
   if(!sum)continue
   if(attempt>=15&&safe>0&&safe<n){n=safe;sum=n*states.length}
   // If a level is sensitive to timing, favour the outer shell before
   // introducing a colour in the centre.
   const shell=attempt>=8&&c===L.g.charCodeAt(0)-65 ? 10+attempt*1.25 : 0
   const score=shell+(c===pRule.lock&&parts.get(keyColor)?.length>(attempt>=15?2:0)?-95:0)+(safe===n?100:safe>0?40:0)+8*sum/(states.length*n)+random()*6-
    (sequence.at(-1)?.[0]===c?18:0)+(sequence.length===0&&c===states[0].grid[0]?50:0)
   candidates.push({score,c,n})
  }
  if(!candidates.length||states.some(p=>!F.countFree(p)))return null
  const {c,n}=candidates.sort((a,b)=>b.score-a.score)[0]
  const stack=parts.get(c)
  stack[0]-=n
  if(!stack[0])stack.shift()
  for(const p of states){
   p.slots[p.slots.indexOf(null)]={c,n,left:n}
   if(!p.priority)F.settle(p);else while(F.wave(p,1)){}
  }
  sequence.push([c,n])
 }
 return sequence
}
function arrange(sequence,rule,random){
 // Special rules attach to an individual pair of boxes, never to every copy of a colour.
 const boxes=sequence.map(b=>[b])
 function pair(exclude){
  let i=boxes.findIndex(([a],j)=>j>=exclude&&boxes[j+1]&&a[0]!==boxes[j+1][0][0]&&
   ![a[0],boxes[j+1][0][0]].some(c=>c===rule.ice||c===rule.lock))
  if(i<0)i=boxes.findIndex(([a],j)=>j>=exclude&&boxes[j+1]&&a[0]!==boxes[j+1][0][0])
  return i
 }
 let link=-2
 if(rule.link){
  link=pair(0)
  if(link<0)return null
  rule.link=boxes.slice(link,link+2).map(([b])=>b[0])
  for(const [b] of boxes.slice(link,link+2))b.push('link')
 }
 let duel=-1
 if(rule.duo!=null){
  duel=pair(link+2)
  if(duel<0)return null
  // Keep even the combined two-colour box within the cap.
  const [a,b]=boxes.slice(duel,duel+2).map(([x])=>x)
  const rest=[]
  for(const x of [a,b])if(x[1]>15){
   rest.push([[x[0],x[1]-15]])
   x[1]=15
  }
  boxes.splice(duel,2,[a,b],...rest)
 }
 const c=[[],[],[],[]],used=[0,0,0,0],frequency=Array.from({length:24},()=>[0,0,0,0])
 const path=[]
 const firstChange=boxes.findIndex(([x])=>x[0]!==boxes[0][0][0])
 const reserve=firstChange>=4&&firstChange<=boxes.length*0.7
 const quota=Math.ceil(boxes.length/4)
 let previous=-1
 for(const [j,box] of boxes.entries()){
  const available=[0,1,2,3].filter(k=>!(j===link+1&&k===previous))
  const scores=available.map(k=>{
   let cost=used[k]*3+(k===previous?3:0)+random()
   for(const [color] of box){
    cost+=frequency[color][k]*5
    if(c[k].at(-1)?.[0]===color)cost+=3
   }
   if(j===0&&k===2)cost-=100
   if(reserve&&firstChange>30&&j>firstChange&&k===previous)cost+=52
   if(reserve&&j<firstChange&&k===0)cost+=1000
   if(used[k]>=quota)cost+=200
   return {k,cost}
  })
  const {k}=scores.sort((a,b)=>a.cost-b.cost)[0]
  if(j===duel)rule.duo=[k,c[k].length]
  c[k].push(...box)
  for(const [color] of box)frequency[color][k]++
  used[k]++
  if(j!==link+1)path.push(k)
  previous=k
 }
 return {c,path}
}
function replay(L,path,lv,speed,interval,salt=0){
 const p=F.create(L)
 let seed=lv*7919+13+salt
 p.random=()=>((seed=seed*16807%2147483647)-1)/2147483646
 for(let frame=0;frame<14400;frame++){
  if(frame%interval===0&&p.moves.length<path.length)F.launch(p,path[p.moves.length])
  if(p.freeze>0){p.freeze-=1/60;continue}
  for(let k=0;k<speed;k++){
   const state=F.step(p,1/60)
   if(state==='win')return true
   if(state==='stuck')return false
  }
  if(p.moves.length<path.length&&!p.bugs.length&&F.reason(p,path[p.moves.length])&&!p.slots.some(b=>F.ready(p,b)))return false
 }
 return false
}
function even(L){
 const depth=L.c.map((a,k)=>a.length-(L.rule.duo?.[0]===k?1:0))
 if(Math.max(...depth)-Math.min(...depth)>1)return false
 for(const col of L.c){
  for(const [color] of col){
   if(col.filter(b=>b[0]===color).length>1&&!L.c.some(c=>c!==col&&c.some(b=>b[0]===color)))return false
  }
 }
 return true
}
function tune(original,lv){
 const {e,N,g}=original,{s,rule:base}=rules[lv-1]
 let seed=lv*7919
 const random=()=>((seed=seed*16807%2147483647)/2147483647)
 const start=rules[lv-1].start||0
 for(let attempt=start;attempt<40;attempt++){
  const rule={...base}
  delete rule.duo
  const seq=order({N,g,c:original.c,s,rule},random,attempt,rules[lv-1].limit)
  if(!seq)continue
  if(base.duo!=null)rule.duo=base.duo
  const plan=arrange(seq,rule,random)
  if(!plan)continue
  const {c,path}=plan,L={e,N,g,c,s,rule}
  if(!even(L)||!F.verify(L,path))continue
  if(![[1,18],[2,18],[1,10],[1,40],[1,18,-7919],[2,18,-7919]].every(args=>replay(L,path,lv,...args)))continue
  return {L,path}
 }
 throw Error('unreachable '+lv)
}
if(require.main===module){
 const out=levels.map((l,i)=>tune(l,i+1))
 fs.writeFileSync(__dirname+'/../mobile/levels.json',JSON.stringify(out.map(x=>x.L))+'\n')
 fs.writeFileSync(__dirname+'/routes.json',JSON.stringify(out.map(x=>x.path))+'\n')
}
module.exports={tune,fragments,CAP,replay,even}
