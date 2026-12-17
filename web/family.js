// The browser edition is always a local preview. Never initiate real payments here.
const family=Object.assign({orders:[],vip:0,days:0,spin:-1,ads:false,school:false,clears:0},store.get('bf-family-v1',{}))
const saveFamily=()=>store.set('bf-family-v1',family)
let catalog,cancelParent=null,stopVideo=null
const vipActive=()=>family.vip>Date.now()
const noBreaks=()=>family.school||vipActive()||family.orders.includes('no_ads')
const openLevel=n=>n>=1&&n<=100&&(n<=level||family.school||
 ((family.orders.includes('all_worlds')||family.orders.includes('world_'+Math.ceil(n/20)))&&((n-1)%20===0||stars[n-1])))
function unlockHero(id){
 if(owned.includes(id))return
 owned.push(id)
 store.set('bf-owned',owned)
}
function refreshFamily(){
 if(vipActive())unlockHero('nova')
 else{
  if(owned.includes('nova')){owned=owned.filter(k=>k!=='nova');store.set('bf-owned',owned)}
  if(skin==='nova'){skin='classic';store.set('bf-skin',skin)}
 }
 if(Object.keys(stars).length>=3)unlockHero('cap')
 if(family.days>=2)unlockHero('lilac')
}
function jingle(){
 if(!reduced)buzz()
 ;[659,784,988,1318].forEach((f,i)=>setTimeout(()=>beep(f,.09),i*76))
}
function popup(title,tip,content){
 show('<div class="family"><div class="ftop"><strong>'+title+'</strong><button id="dismiss" aria-label="Close">×</button></div><p>'+tip+'</p>'+content+'</div>')
 $('panel').scrollTop=0
 $('dismiss').onclick=hide
}
function askParent(ok,back=hide){
 const n=()=>crypto.getRandomValues(new Uint16Array(1))[0]
 const a=12+n()%8,b=4+n()%6,c=3+n()%9
 const answer=a*b+c,expiry=Date.now()+60000
 popup('Grown-ups','Ask a grown-up to solve this.','<div class="sum">'+a+' × '+b+' + '+c+'</div><form id="parentForm"><input id="answer" required inputmode="numeric" pattern="[0-9]{2,3}" autocomplete="off" aria-label="Answer" maxlength="3"><button class="big">Continue</button></form><p>One action only • No personal information</p>')
 const form=$('parentForm')
 const finish=pass=>{
  if(cancelParent!==cancel)return
  cancelParent=null
  clearTimeout(timer)
  if(pass)ok()
  else back()
 }
 const cancel=()=>finish(false)
 const timer=setTimeout(cancel,60000)
 cancelParent=cancel
 $('dismiss').onclick=cancel
 form.onsubmit=e=>{
  e.preventDefault()
  if(Date.now()>=expiry||Number($('answer').value)!==answer){
   finish(false);return
  }
  finish(true)
 }
}
document.addEventListener('visibilitychange',()=>{
 if(document.hidden){
  if(stopVideo)stopVideo()
  else if(cancelParent){cancelParent();hide()}
  else if($('panel').querySelector('[data-family-private]'))hide()
 }else refreshFamily()
})
function activeProduct(id){
 return family.orders.includes(id)||(id==='vip'&&vipActive())||(id.startsWith('world_')&&family.orders.includes('all_worlds'))
}
function previewOrder(id){
 if(!Object.hasOwn(catalog.products,id)||family.school||activeProduct(id))return
 if(id.startsWith('coins_'))setCoins(coins+Number(id.split('_')[1]))
 else if(id==='vip'){
  family.vip=Date.now()+30*86400000
  refreshFamily()
  skin='nova';store.set('bf-skin',skin)
 }else{
  family.orders.push(id)
  if(id==='sunset'){
   unlockHero('peach');unlockHero('sunset')
   skin='peach';frame='sunset';store.set('bf-skin',skin);store.set('bf-frame',frame)
  }
 }
 saveFamily()
 jingle()
 openMap()
 const n=id==='all_worlds'?21:id.startsWith('world_')?(Number(id.at(-1))-1)*20+1:0
 if(n)lobbyView(false)
 if(n)$('mapScroll').scrollTop=mpos(n).y-$('mapScroll').clientHeight*.6
 popup('Preview applied','No money was charged.',button('ok','Done',false))
 $('ok').onclick=hide
}
function showOrder(id){
 const [name,price,info]=catalog.products[id]
 popup(name,'Local test • No payment or renewal','<div data-family-private class="offer">'+hero('happy','',id==='vip'?'nova':'peach')+'<strong>'+price+(id==='vip'?' / month':'')+'</strong><p>'+info+'</p>'+(id==='vip'?'<p>Nova outfit, 50 extra coins per daily gift and no ad breaks.</p>':'')+'</div>'+button('accept','Apply test • Pay nothing',false))
 $('dismiss').onclick=familyMenu
 $('accept').onclick=()=>askParent(()=>previewOrder(id))
}
function familyMenu(){
 const school=family.school
 let list='<div data-family-private>'
 if(!school){
  list+='<button id="testAds" class="switch">Local ad demos <b>'+(family.ads?'On':'Off')+'</b></button>'
  list+='<div class="offerlist">'+Object.entries(catalog.products).map(([key,[label,price]])=>'<button data-product="'+key+'" '+(activeProduct(key)?'disabled':'')+'>'+label+'<b>'+(activeProduct(key)?'Active':price)+'</b></button>').join('')+'</div>'
  if(catalog.nextGame)list+=button('nextGame','Our other game')
 }else list+='<p>All 100 puzzles are open for practice. Spending, sharing and ads are off.</p>'
 if(catalog.schools)list+=button('schools','School licensing')
 popup('Family settings','Store preview • No real payments', '<button id="classroom" class="switch">Classroom mode <b>'+(school?'On':'Off')+'</b></button>'+list+'</div>')
 $('classroom').onclick=()=>{
  family.school=!family.school
  if(family.school)family.ads=false
  saveFamily();drawMap(true);familyMenu()
 }
 if($('testAds'))$('testAds').onclick=()=>{family.ads=!family.ads;saveFamily();familyMenu()}
 document.querySelectorAll('[data-product]').forEach(el=>el.onclick=()=>showOrder(el.dataset.product))
 for(const k of ['schools','nextGame'])if($(k))$(k).onclick=()=>askParent(()=>{
  hide()
  if(/^https:\/\//.test(catalog[k]))location.assign(catalog[k])
 })
}
function wheel(){
 const prizes=catalog.wheel
 const used=family.spin>=Feast.day()
 popup('Daily spin','One free spin per day. No paid attempts.',
  '<div class="spinner"><div id="disk">'+prizes.map((x,i)=>'<b style="--turn:'+45*i+'deg">'+x+'</b>').join('')+'</div><div class="wheelHero">'+hero('happy')+'</div></div>'+
  (used?'<p>Collected today</p>':button('spin','Spin for free',false))+'<p id="spinResult" aria-live="polite"></p>')
 if(!used)$('spin').onclick=()=>{
  if(family.spin>=Feast.day())return
  const i=crypto.getRandomValues(new Uint8Array(1))[0]%8
  family.spin=Feast.day()
  saveFamily()
  setCoins(coins+prizes[i])
  const el=$('spin'),out=$('spinResult')
  el.disabled=true
  $('disk').style.transform='rotate('+(1800-45*i)+'deg)'
  setTimeout(()=>{if(out.isConnected){el.textContent='+'+prizes[i]+' coins';out.textContent='Collected today';jingle()}},reduced?0:2400)
 }
}
function videoDemo(kind,finish){
 if(!family.ads||family.school||mode!=='story'||stopVideo||kind==='break'&&noBreaks())return finish(false)
 const start=performance.now()
 popup('Local demo','No advertiser • No tracking','<div class="shortFilm">'+hero('happy','jump','bee')+'<b>Follow the colours!</b></div><progress id="watch" max="4000" value="0"></progress>'+button('skip',kind==='break'?'Close':'Skip without reward'))
 const end=completed=>{
  if(!stopVideo)return
  stopVideo=null
  hide()
  finish(completed)
 }
 stopVideo=()=>end(false)
 $('skip').onclick=$('dismiss').onclick=stopVideo
 function next(){
  if(!stopVideo)return
  if(document.hidden)return end(false)
  const t=performance.now()-start
  $('watch').value=t
  if(t>=4000)return end(true)
  requestAnimationFrame(next)
 }
 requestAnimationFrame(next)
}
function rewarded(id,kind,award){
 if(!$(id)||family.school||!family.ads||mode!=='story'||S.rewarded)return
 const saved=Array.from($('panel').childNodes)
 $(id).onclick=()=>videoDemo(kind,complete=>{
  $('panel').replaceChildren(...saved)
  $('ov').classList.add('show')
  if(complete&&!S.rewarded){
   S.rewarded=true
   $(id).remove()
   award()
   jingle()
  }
 })
}
