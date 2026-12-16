// One rules engine for the player, level builder and tournament verifier.
const Feast = (() => {
  function decode(t,N) {
    const grid=new Int8Array(N*N)
    let i=0
    for(const m of t.matchAll(/([A-X])(\d*)/g)){
      const count=Number(m[2]||1)
      grid.fill(m[1].charCodeAt(0)-65,i,i+count)
      i+=count
    }
    if(i!==grid.length)throw Error("Invalid artwork")
    return grid
  }
  function create(L) {
    const {N,g,c,s,rule:r={}}=L
    const grid=decode(g,N), left=grid.length
    const cols=c.map((col,k)=>col.map(([c,n])=>({c,n,left:n,col:k})))
    if(r.duo!=null){
      const col=cols[r.duo], [next]=col.splice(1,1)
      col[0].next=next
    }
    const slots=Array(s).fill(null)
    const p={L,N,grid,cols,slots,left,sc:s,r,done:0,key:false,hive:false,
      armor:new Set(r.armor),seen:new Uint8Array(left),
      edge:Array.from({length:24},()=>[]),moves:[],royal:0}
    for(let i=0;i<N;i++){
      expose(p,i); expose(p,left-1-i); expose(p,i*N); expose(p,i*N+N-1)
    }
    return p
  }
  function expose(p,i){
    if(p.seen[i]||p.grid[i]<0)return
    p.seen[i]=1
    p.edge[p.grid[i]].push(i)
  }
  const ready=(p,b)=>!!b&&p.edge[b.c].length>0
  const countFree=p=>p.slots.filter(x=>!x).length
  function group(p,k){
    const b=p.cols[k]?.[0]
    if(!b)return []
    if(!p.r.link?.includes(b.c))return [b]
    const pair=p.cols.map(col=>col[0]).filter(x=>x&&p.r.link.includes(x.c))
    return pair.length===2?pair:[]
  }
  function reason(p,k){
    const a=group(p,k)
    if(!a.length)return 'pair'
    if(a.length>countFree(p))return a.length>1?'two':'full'
    if(a.some(b=>b.c===p.r.lock)&&!p.key)return 'lockedBox'
    if(a.some(b=>b.c===p.r.ice)&&p.done<2)return 'ice'
    return ''
  }
  function launch(p,k){
    if(reason(p,k))return false
    const a=group(p,k)
    for(const b of a){
      p.cols[b.col].shift()
      p.slots[p.slots.indexOf(null)]=b
    }
    p.moves.push(k)
    p.idle=0
    return true
  }
  function expand(p){p.slots.push(null);p.sc++}
  function wake(p){
    // Move an inactive box to its original column. Paired boxes stay together.
    const i=p.slots.findIndex(b=>b&&!ready(p,b)&&!p.r.link?.includes(b.c))
    if(i<0)return false
    const b=p.slots[i]
    p.cols[b.col].unshift(b)
    p.slots[i]=null
    return true
  }
  function bite(p,i,on){
    const {grid,N,r}=p, c=grid[i]
    if(p.armor.delete(i)){
      p.edge[c].unshift(i)
      on?.('crack',i,c)
      return
    }
    grid[i]=-1;p.left--
    on?.('eat',i,c)
    if(i===r.key){p.key=true;on?.('key',i,c)}
    if(i===r.hive){p.hive=true;expand(p);on?.('hive',i,c)}
    if(i%N)expose(p,i-1)
    if(i%N!==N-1)expose(p,i+1)
    if(i>=N)expose(p,i-N)
    if(i+N<grid.length)expose(p,i+N)
  }
  function wave(p,budget,on){
    let hits=0
    // Snapshot each front so an armoured pixel needs two distinct waves.
    for(let j=0;j<p.slots.length;j++){
      const b=p.slots[j]
      if(!b)continue
      const q=p.edge[b.c], n=Math.min(budget,q.length)
      for(let u=0;u<n;u++){
        const i=q.pop()
        if(!p.armor.has(i))b.left--
        bite(p,i,on);hits++
      }
      if(!b.left){
        p.done++
        p.slots[j]=b.next||null
        on?.('clear',j,b.c)
      }
    }
    return hits
  }
  function queen(p,on){
    // Wildcards consume real pixels and reconcile the waiting boxes too.
    for(const c of p.edge.keys()){
      if(!p.edge[c].length)continue
      const all=[...p.slots,...p.cols.flat()].filter(Boolean)
      const b=all.find(x=>x.c===c)||all.find(x=>x.next?.c===c)?.next
      if(!b||b.left<=1)continue // leave the final hit to the box itself
      const i=p.edge[c].pop()
      if(!p.armor.has(i))b.left--
      bite(p,i,on)
    }
  }
  function status(p){
    if(!p.left)return 'win'
    if(p.royal>0||p.slots.some(b=>ready(p,b)))return 'busy'
    return p.cols.some((col,k)=>col.length&&!reason(p,k))?'choose':'stuck'
  }
  function settle(p){while(wave(p,Infinity)){}return status(p)}
  function copy(p){
    const clone=b=>b&&({...b,next:b.next&&{...b.next}})
    return {...p,grid:p.grid.slice(),seen:p.seen.slice(),armor:new Set(p.armor),
      edge:p.edge.map(q=>q.slice()),slots:p.slots.map(clone),
      cols:p.cols.map(col=>col.map(clone)),moves:p.moves.slice()}
  }
  function step(p,dt,on){
    const blocked=!p.cols.some((col,k)=>col.length&&!reason(p,k))
    const rate=blocked?Math.min(32,4+(p.block||0)*10):Math.min(6,1+Math.max(0,(p.idle||0)-1.1)*3)
    p.idle=(p.idle||0)+dt
    p.block=blocked?(p.block||0)+dt:0
    p.acc=(p.acc||0)+dt*rate
    if(p.royal>0){
      p.royal=Math.max(0,p.royal-dt)
      queen(p,on)
    }
    while(p.acc>=.052){
      p.acc-=.052
      const n=wave(p,blocked?24:Math.max(2,Math.ceil(p.N/7)),on)
      if(!n){p.acc=0;break}
    }
    return status(p)
  }
  function verify(L,moves){
    if(!Array.isArray(moves)||moves.length>24)return false
    const p=create(L)
    for(const k of moves){
      if(!Number.isInteger(k)||k<0||k>3||!launch(p,k))return false
      settle(p)
    }
    return !p.left
  }
  const day=(t=Date.now())=>Math.floor(t/86400000)
  const week=(t=Date.now())=>Math.floor((day(t)+3)/7)
  const daily=(d=day())=>1+(d*37+19)%100
  const cup=(w=week())=>Array.from({length:7},(_,i)=>1+(w*23+i*37)%100)
  return {create,copy,ready,launch,reason,group,wake,wave,step,expand,countFree,status,
    settle,verify,decode,day,week,daily,cup}
})()
if(typeof module!=='undefined')module.exports=Feast
