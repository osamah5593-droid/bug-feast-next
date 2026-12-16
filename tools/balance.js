const fs=require('node:fs'),F=require('./solver'),levels=require('../upstream/levels.json')
function analyze(L){
  const memo=new Map()
  function rec(p){
    if(!p.left)return {ways:1,smart:1,risk:0,depth:0,path:[]}
    const key=p.cols.map(x=>x.length).join(',')
    if(memo.has(key))return memo.get(key)
    const branches=[],seen=new Set()
    for(let k=0;k<4;k++){
      if(!p.cols[k].length||F.reason(p,k))continue
      const group=F.group(p,k)
      if(seen.has(group[0].c))continue
      seen.add(group[0].c)
      const next=F.copy(p)
      F.launch(next,k);F.settle(next)
      branches.push({k,eats:group.some(b=>F.ready(p,b)),...rec(next)})
    }
    const good=branches.filter(m=>m.ways), bad=branches.filter(m=>!m.ways)
    const opts=branches.some(m=>m.eats)?branches.filter(m=>m.eats):branches
    const smart=opts.reduce((s,m)=>s+m.smart,0)/(opts.length||1)
    const best=good.find(m=>m.eats)||good[0]
    const risk=(best?.risk||0)+Number(!!bad.length&&!!good.length)
    const depth=good.length?Math.max(best.depth,...bad.map(m=>m.depth+1)):Math.max(0,...bad.map(m=>m.depth+1))
    const result={ways:branches.reduce((s,m)=>s+m.ways,0),risk,depth,smart,path:best?[best.k,...best.path]:[]}
    memo.set(key,result)
    return result
  }
  return rec(F.create(L))
}
function tune(original,lv){
  const world=Math.floor((lv-1)/20), milestone=lv%10===0
  const target=Math.max(.15,1-Math.max(0,lv-10)*.008-(milestone?.13:0))
  const rules={}
  const needsKey=world===1&&lv>=25&&lv%2===1||world===4&&lv%3!==0
  const needsLink=world===2||world===4&&lv%2===0
  const needsDuo=world===2&&lv>=46||world===4&&lv%2===1
  const needsIce=world===3||world===4
  if(world===1||world===4)rules.mystery=true
  if(world>=3&&lv>=65)rules.armor=Array.from({length:7},(_,i)=>Math.floor(original.N**2*(i+1)/8)+i)
  let best,score=Infinity
  const {e,g,N}=original
  let seed=lv*7919
  const rand=()=>((seed=seed*16807%2147483647)/2147483647)
  for(let i=0;i<(lv<4?1:180);i++){
    const c=original.c.map(col=>col.slice())
    if(i>=5&&i<14){
      const col=c.reduce((a,b)=>a.length>b.length?a:b)
      const j=(lv+i)%(col.length-1)
      ;[col[j],col[j+1]]=[col[j+1],col[j]]
    }
    if(i>=14&&i<22){const col=c.find(a=>a.some(b=>b[0]===g.charCodeAt(0)-65)); col.unshift(...col.splice(col.findIndex(b=>b[0]===g.charCodeAt(0)-65),1))}
    if(i>=22){
      if(best&&Math.abs(best.sm/100-target)<.07)break
      if(i>=68){
        const pile=c.flat()
        for(let j=pile.length-1;j;j--){
          const k=Math.floor(rand()*(j+1))
          ;[pile[j],pile[k]]=[pile[k],pile[j]]
        }
        c.forEach(col=>col.length=0)
        pile.forEach((b,j)=>c[j%4].push(b))
      }
      for(let t=0;t<1+i%4;t++){
        const a=c[Math.floor(rand()*4)],b=c[Math.floor(rand()*4)]
        if(!a.length||!b.length)continue
        const j=Math.floor(rand()*a.length),k=Math.floor(rand()*b.length)
        ;[a[j],b[k]]=[b[k],a[j]]
      }
    }
    const s=i>=22?3+i%3:i>=14?5:Math.min(5,Math.max(3,original.s+[0,1,-1,0,1,0,-1,1,0,1,0,-1,1,0][i]))
    const r={...rules}
    const fronts=c.filter(col=>col.length).map(col=>col[0][0])
    const long=c.map((col,k)=>col.length>=2?k:-1).filter(k=>k>=0)
    if(needsDuo)r.duo=long[i%long.length]
    if(needsLink)r.link=[fronts[i%fronts.length],fronts[(i+1)%fronts.length]]
    const later=c.flatMap((col,k)=>col.slice(k===r.duo?2:1))
    if(needsIce)r.ice=later[(i+later.length-1)%later.length][0]
    if(needsKey)r.lock=later[(i+1)%later.length][0]
    if(needsKey&&r.lock===r.ice)continue
    const L={e,N,g,c,s,rule:r}
    if(needsKey||milestone){
      const grid=F.decode(g,N),first=grid[0]
      const px=Array.from(grid.keys()).filter(x=>grid[x]===first&&x%N&&x%N!==N-1&&x>N&&x<N*(N-1))
      const index=px[Math.floor(px.length*.2)]??grid.indexOf(first)
      if(needsKey)r.key=index
      if(milestone)r.hive=px[Math.floor(px.length*.55)]??Math.floor(N*N*.47)
      if(r.key===r.hive)r.hive=(r.hive+1)%(N*N)
    }
    const a=analyze(L)
    if(!a.ways)continue
    const distance=Math.abs(target-a.smart)+.025*Math.abs(a.risk-lv/22)+.013*Math.abs(a.depth-lv/36)+.00015*i
    if(distance<score){
      best={...L,w:a.ways,sm:Math.round(100*a.smart),risk:a.risk,depth:a.depth}
      score=distance
    }
  }
  // A five-colour puzzle has few permutations. Try a visible ice box
  // instead of burying it below the only long queue.
  if(needsIce && !needsKey && !needsDuo && !needsLink && original.c.flat().length===5){
    const pile=original.c.flat()
    for(const b of pile){
      const rest=pile.filter(v=>v!==b)
      for(const last of rest){
        const L={e,N,g,c:[rest.filter(v=>v!==last),[b],[last],[]],s:3,rule:{...rules,ice:b[0]}}
        const a=analyze(L),distance=Math.abs(a.smart-target)+.025*Math.abs(a.risk-lv/22)+.013*Math.abs(a.depth-lv/36)
        if(a.ways&&distance<score){best={...L,w:a.ways,sm:Math.round(100*a.smart),risk:a.risk,depth:a.depth};score=distance}
      }
    }
  }
  if(!best)throw Error('unreachable '+lv)
  return best
}
if(require.main===module){
 const out=levels.map((l,i)=>tune(l,i+1))
 fs.writeFileSync(__dirname+'/../mobile/levels.json',JSON.stringify(out)+'\n')
}
module.exports={analyze,tune}
