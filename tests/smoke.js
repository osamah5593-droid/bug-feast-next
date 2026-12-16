// Exercise the bundled document, its event handlers and UI state without a GPU.
const vm=require('node:vm'),fs=require('node:fs'),assert=require('node:assert/strict')
const {analyze}=require('../tools/balance')
const html=fs.readFileSync(__dirname+'/../ios/BugFeastNext.html','utf8')
const scripts=[...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m=>m[1])
assert.equal(scripts.length,10)
function sandbox(language){
 const noop=()=>{},els={},timers=[],storage=new Map()
 const ctx=new Proxy({createLinearGradient:()=>({addColorStop:noop}),createRadialGradient:()=>({addColorStop:noop})},{get:(o,k)=>o[k]||noop})
 function el(){
  const classes=new Set()
  return {style:{setProperty:noop},classList:{add:n=>classes.add(n),remove:n=>classes.delete(n),contains:n=>classes.has(n),toggle:noop},
   dataset:{},scrollHeight:4500,scrollTop:0,clientWidth:390,clientHeight:400,getContext:()=>ctx,
   getBoundingClientRect:()=>({left:10,top:15,width:30,height:40}),setAttribute:noop,querySelectorAll:()=>[],querySelector:()=>el(),
   append:noop,addEventListener:noop,remove:noop,insertAdjacentHTML:noop,animate:noop,
   get firstElementChild(){return el()},get children(){return Array.from({length:9},el)}}
 }
 const parse=s=>{for(const match of s.matchAll(/ id="([^"]+)"/g))els[match[1]]=el()}
 parse(html.split('<script>')[0])
 let content=''
 Object.defineProperty(els.panel,'innerHTML',{set:s=>{content=s;parse(s)},get:()=>content})
 const doc={getElementById:id=>els[id],body:el(),documentElement:el(),createElement:el,addEventListener:noop,querySelectorAll:()=>[]}
 const context=vm.createContext({console:{error:e=>{throw e}},document:doc,window:{},navigator:{language},devicePixelRatio:2,matchMedia:()=>({matches:false}),
   performance,URLSearchParams,location:{protocol:'file:',search:''},requestAnimationFrame:noop,
   addEventListener:noop,ResizeObserver:class{observe(){}},Path2D:class{},setTimeout:f=>timers.push(f),
   localStorage:{getItem:k=>storage.get(k)??null,setItem:(k,v)=>storage.set(k,v),removeItem:k=>storage.delete(k)}})
 for(const s of scripts)vm.runInContext(s,context)
 const run=s=>vm.runInContext(s,context)
 const flush=()=>{while(timers.length)timers.shift()()}
 return {run,flush,els,storage}
}
for(const lang of ['ar-SA','en']){
 const {run,flush,els,storage}=sandbox(lang)
 assert.equal(run('lang'),lang.slice(0,2))
 els.go.onclick()
 assert.equal(run('S.lv'),1)
 run('send(0)');assert.equal(run('S.moves.length'),0)
 for(const lv of [1,2,3,10,25,42,58,70,82,97,100]){
  const path=analyze(run('LEVELS['+(lv-1)+']')).path
  run('play('+lv+',"'+(lv<4?'story':'friend')+'")')
  els.pause.onclick();els.res.onclick()
  run('draw()')
  const state=run('S')
  let k=0
  const advance=run('advance'),send=run('send')
  for(let frame=0;frame<6000&&state.state==='play';frame++){
   if(frame%9===0&&k<path.length){send(path[k]);k=state.moves.length}
   advance(1/30)
  }
  assert.equal(state.state,'win','lv '+lv)
  flush()
  run('draw()')
  assert.ok(els.panel.innerHTML.includes('id="next"'))
 }
 assert.equal(storage.get('bf-level'),'4')
 run('openMap();hub();album();showSet();showShop();showDaily();showChest();invite(3)')
 els.code.value='BF-99';els.join.onclick()
 assert.equal(run('S.lv'),99)
 assert.equal(run('mode'),'friend')
}
console.log('Bundled scripts, tutorials, story isolation, pause/resume, overlays and challenge codes passed in both languages.')
