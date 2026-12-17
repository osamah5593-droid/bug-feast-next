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
    // Each fragment keeps the launch interval of its original colour.
    const totals=new Uint16Array(24)
    for(const [color,n] of c.flat())totals[color]+=n
    const cols=c.map((col,k)=>col.map(([c,n,tag])=>({
      c,n,left:n,col:k,fly:0,cool:0,pace:totals[c],linked:tag==='link'
    })))
    if(r.duo!=null){
      const [k,j]=r.duo
      const col=cols[k]
      col[j].next=col.splice(j+1,1)[0]
    }
    const slots=Array(s).fill(null)
    const p={L,N,grid,cols,slots,left,sc:s,r,done:0,key:false,hive:false,
      armor:new Set(r.armor),seen:new Uint8Array(left),
      edge:Array.from({length:24},()=>[]),moves:[],royal:0,bugs:[]}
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
    if(!b.linked)return [b]
    const pair=p.cols.map(col=>col[0]).filter(x=>x?.linked)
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
    const i=p.slots.findIndex(b=>b&&!b.fly&&!ready(p,b)&&!b.linked)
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
      const q=p.edge[b.c], n=Math.min(budget,q.length,b.left)
      if(p.priority)q.sort((a,b)=>p.priority[b]-p.priority[a])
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
  // Use the mobile game's logical board size regardless of browser zoom.
  function step(p,dt,on){
    const width=366, cell=330/p.N, hx=183, hy=404.48
    const x=i=>18+(i%p.N+.5)*cell, y=i=>18+(Math.floor(i/p.N)+.5)*cell
    const random=p.random||Math.random
    function send(b,queen=false){
      const q=p.edge[b.c]
      if(!q.length)return false
      let best=Infinity,at=0
      for(let k=0;k<q.length;k++){
        const d=Math.hypot(x(q[k])-hx,y(q[k])-hy)+random()*cell*3
        if(d<best){at=k;best=d}
      }
      const [i]=q.splice(at,1)
      b.fly++
      p.bugs.push({b,i,c:b.c,queen,x:hx+random()*20-10,y:hy,sp:260+random()*80,w:random()*6,a:0})
      return true
    }
    for(const b of p.slots){
      if(!b)continue
      b.cool-=dt
      for(let k=0;k<8&&b.cool<=0&&b.left>b.fly;k++){
        if(send(b))b.cool+=Math.max(.006,Math.min(.07,4/b.pace))
        else b.cool=.15
      }
      if(b.cool<-.1)b.cool=0
    }
    if(p.royal>0){
      p.royal=Math.max(0,p.royal-dt)
      p.royalCool=(p.royalCool||0)-dt
      if(p.royalCool<=0){
        p.royalCool=.07
        const sent=new Set()
        for(const box of [...p.slots,...p.cols.flat()]){
          if(!box)continue
          for(const b of [box,box.next]){
            if(b&&!sent.has(b.c)&&b.left-b.fly>1&&send(b,true))sent.add(b.c)
          }
        }
      }
    }
    p.bugs=p.bugs.filter(f=>{
      const tx=f.back?hx:x(f.i),ty=f.back?hy:y(f.i)
      const dx=tx-f.x,dy=ty-f.y,d=Math.hypot(dx,dy),mv=f.sp*dt*(1+width/600)
      f.a=Math.atan2(dy,dx);f.w+=30*dt
      if(d>mv){f.x+=dx*mv/d;f.y+=dy*mv/d;return true}
      if(f.back)return false
      f.x=tx;f.y=ty;f.back=true
      const b=f.b
      b.fly--
      if(!p.armor.has(f.i))b.left--
      bite(p,f.i,on)
      if(!b.left){
        const j=p.slots.indexOf(b)
        if(j<0)throw Error('Lost active box')
        p.slots[j]=b.next||null;p.done++;p.freeze=.07
        on?.('clear',j,b.c)
      }
      return true
    })
    return p.bugs.length?'busy':status(p)
  }
  function verify(L,moves){
    if(!Array.isArray(moves)||moves.length>L.c.reduce((sum,col)=>sum+col.length,0))return false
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
