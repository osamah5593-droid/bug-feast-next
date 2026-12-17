let tutorials=[]
const F=Feast
const label=k=>({
 ice:tr('❄ أنْهِ صندوقين لفك التجميد','❄ Finish two boxes to thaw the ice'),
 lockedBox:tr('🔑 اكشف المفتاح داخل الصورة','🔑 Eat the key in the picture'),
 two:tr('🔗 الصندوقان يحتاجان خانتين','🔗 Two free slots needed'),
 pair:tr('انتظر الصندوق المرتبط','Wait for the linked box'),
 full:tr('انتظر خانة فارغة','Full tray · wait for a slot'),
 one:tr('باقي خانة واحدة، اختر بحذر','One slot left · choose carefully'),
 queen:tr('الخنفساء الملكية تأكل كل الألوان','The royal bug eats every colour'),
 hive:tr('فتحت الخلية خانة لهالمرحلة!','Hive opened a slot for this level!'),
 key:tr('فتحت القفل!','Unlocked!'),
 cup:tr('البطولة بدون مساعدات','No helpers during the cup')
})[k]
function build(lv){
 const L=LEVELS[lv-1]
 seed=lv*7919+13
 S={...F.create(L),lv,state:'play',name:lang==='ar'?L.n:L.e,random:rnd,crumbs:[],shk:0,
    t:0,stuck:0,combo:0,stamp:-2,sound:-2,notice:'',until:0,day:F.day(),week:F.week(),
    guide:mode==='story'&&lv<=3&&!stars[lv]?tutorials[lv-1]:null}
 document.body.dataset.w=Math.floor((lv-1)/20)
 $('lvl').textContent=(lv%10===0?'✦ ':'')+(mode==='trial'?'Practice '+lv:t('level',lv))
 $('app').classList.remove('arrive')
 void $('app').offsetWidth
 $('app').classList.add('arrive')
 renderPU();renderUI();resize();draw()
}
function rules(){
 const r=S.r,lines=[]
 if(r.mystery)lines.push(tr('؟ يظهر اللون في المقدمة','? Colours appear on the front row'))
 if(r.lock!=null)lines.push(label('lockedBox'))
 if(r.link)lines.push(label('two'))
 if(r.duo!=null)lines.push(tr('◒ صندوق بلونين يبدّل لونه بعد الأول','◒ A two-tone box switches colours when empty'))
 if(r.ice!=null)lines.push(label('ice'))
 if(r.armor)lines.push(tr('◇ البكسل المدرع يحتاج قضمتين','◇ Armoured pixels take two bites'))
 if(r.hive!=null)lines.push(tr('⬡ التهم الخلية لخانة إضافية','⬡ Eat the hive for an extra slot'))
 return lines
}
function hint(text){S.notice=text;S.until=S.t+2.1;$('hint').textContent=text}
function advice(){
 if(S.notice&&S.t<S.until)return S.notice
 if(S.royal>0)return label('queen')+' '+Math.ceil(S.royal)
 if(!F.countFree(S))return label('full')
 if(F.countFree(S)===1)return label('one')
 if(S.guide){
  if(S.lv===1&&!S.moves.length)return tr('اضغط السماوي، هو لون الحافة','Tap sky blue on the edge')
  if(S.lv===1)return tr('اتبع اليد وشاهد كيف تتفتح الصورة','Follow the hand to uncover the picture')
  if(S.lv===2)return tr('الصندوق النائم ينتظر ظهور لونه','A sleeping box waits for its colour')
  return tr('خلّ خانة فاضية للون اللي تحتاجه','Save a slot for the colour you need')
 }
 const lines=rules()
 return lines.length?lines[Math.floor(S.t/4)%lines.length]:t('tapHint')
}
function box(b,k,front){
 const r=S.r,hidden=!front&&r.mystery
 const mark=hidden?'':b.linked?'🔗':r.lock===b.c&&!S.key?'🔒':r.ice===b.c&&S.done<2?'❄':''
 const color=hidden?'#8172ae':PAL[b.c]
 const duo=!hidden&&b.next?'background:linear-gradient(115deg,'+color+' 52%,'+PAL[b.next.c]+' 53%)':''
 return '<button class="box" style="--c:'+color+';'+duo+'" data-col="'+k+'" '+(front?'aria-label="'+mark+' '+t('boxA',b.left)+'"':'disabled aria-hidden="true"')+'><b>'+(hidden?'?':b.left)+'</b>'+(mark?'<small>'+mark+'</small>':front?BUG_ICON:'')+'</button>'
}
function renderUI(){
 $('slots').style.setProperty('--sc',S.sc)
 $('slots').innerHTML=S.slots.map(b=>'<div class="slot">'+(b?'<div class="box '+(b.fresh?'new':'')+'" style="--c:'+PAL[b.c]+'"><b>'+b.left+'</b></div><div class="bar"><i></i></div>':BUG_ICON)+'</div>').join('')
 S.slots.forEach(b=>{if(b)b.fresh=false})
 const target=S.guide?.[S.moves.length]
 $('queue').innerHTML=S.cols.map((col,k)=>'<div class="col">'+(col.length?col.slice(0,3).map((b,j)=>box(b,k,!j)).join(''):'<div class="empty"></div>')+(target===k&&!F.reason(S,k)?HAND:'')+'</div>').join('')
 updateHud()
}
function updateHud(){
 const els=$('slots').children,free=F.countFree(S)
 $('slots').classList.toggle('warn',free===1)
 $('slots').classList.toggle('rush',free===0)
 S.slots.forEach((b,i)=>{
  if(!b)return
  els[i].classList.toggle('zz',!b.fly&&!F.ready(S,b))
  els[i].querySelector('b').textContent=b.left
  els[i].querySelector('i').style.width=b.left/b.n*100+'%'
 })
 const percent=Math.floor(100*(1-S.left/(S.N*S.N)))
 $('meter').firstElementChild.style.width=percent+'%'
 $('score').textContent=(S.combo>=12&&S.t-S.stamp<.35?'×'+S.combo+' · ':'')+percent+'%'
 const mood=free<=1?'sad':S.combo>=12?'happy':'idle'
 if(S.mood!==mood){$('mood').innerHTML=hero(mood);S.mood=mood}
 $('hint').textContent=advice()
}
function send(k){
 if(S.state!=='play'||paused||!S.cols[k]?.length)return
 if(S.guide&&S.guide[S.moves.length]!==k){hint(tr('جرّب الصندوق عند اليد','Try the box under the hand'));return}
 const why=F.reason(S,k)
 if(why){hint(label(why));beep(220,.06);return}
 const group=F.group(S,k)
 F.launch(S,k)
 S.notice='';S.stuck=0
 for(const b of group)b.fresh=true
 beep(490,.05);renderUI()
 if(!reduced)for(const b of group){
  const from=$('queue').children[b.col].getBoundingClientRect()
  const to=$('slots').children[S.slots.indexOf(b)].getBoundingClientRect()
  for(let i=0;i<4;i++){
   const dot=document.createElement('i')
   dot.className='courier';dot.style.backgroundColor=PAL[b.c]
   dot.style.left=from.left+from.width*.5-6+i*2+'px';dot.style.top=from.top+8+'px'
   document.body.append(dot)
   const dx=to.left+to.width*.5-from.left-from.width*.5,dy=to.top-from.top+12
   dot.animate?.([{transform:'translate(0,0)'},{transform:'translate('+(dx*.6+14)+'px,'+dy*.7+'px)'},{transform:'translate('+dx+'px,'+dy+'px)'}],{duration:260,delay:i*25,fill:'both'})
   setTimeout(()=>dot.remove(),390)
  }
 }
}
$('queue').onclick=e=>{const b=e.target.closest('button');if(b&&!b.disabled)send(+b.dataset.col)}
function renderPU(){
 $('pu').innerHTML=PU.map(([id,,,ic])=>'<button class="pu '+(pu[id]?'':'zero ')+(id==='x2'&&S.x2||id==='shd'&&pu.shd&&!S.shielded?'on':'')+'" data-pu="'+id+'" aria-label="'+t(id)+': '+pu[id]+'">'+ic+'<b>'+(id==='x2'&&S.x2?'✓':pu[id])+'</b></button>').join('')
}
function usePU(id){pu[id]--;store.set('bf-pu',pu);renderPU()}
$('pu').onclick=e=>{
 const id=e.target.closest('button')?.dataset.pu
 if(!id||S.state!=='play'||paused)return
 if(mode==='sprint')return hint('Sprint uses no helpers')
 if(mode==='trial'||family.school)return hint('Practice · helpers are saved for story mode')
 if(mode==='cup')return hint(label('cup'))
 if(!pu[id])return hint(t('none'))
 if(id==='shd')return hint(t('shdInfo'))
 if(id==='x2'){if(S.x2)return;S.x2=true;hint(t('x2on'))}
 if(id==='queen'){if(S.royal>0)return;S.royal=3;S.help=true;hint(label('queen'))}
 if(id==='mag'){
  if(!F.wake(S))return hint(t('magNone'))
  S.help=true;S.guide=null;S.stuck=0;hint(t('magOk'));renderUI()
 }
 usePU(id);beep(910,.08)
}
function effect(kind,i,c){
 if(kind==='eat')erasePixel(i)
 if(kind==='clear'){
  S.refresh=true;S.shk=reduced?0:.08
  if(!reduced)sparks(holeX,holeY-15,15,[PAL[c],'#fff','#ffd43b'])
  beep(1046,.07);buzz();return
 }
 const x=ox+(i%S.N+.5)*cell,y=oy+((i/S.N|0)+.5)*cell
 if(kind==='key'||kind==='hive'){
  S.refresh=true;hint(label(kind));beep(1350,.16)
  if(!reduced)sparks(x,y,18,['#ffd43b','#fff'])
  return
 }
 S.combo=S.t-S.stamp<.35?S.combo+1:1;S.stamp=S.t
 if(S.t-S.sound>.12){
  S.sound=S.t;beep(410*Math.pow(2,Math.min(2,Math.log2(S.combo+1)/4)),.045)
 }
 if(reduced)return
 if(S.crumbs.length<120)S.crumbs.push({x,y,vx:0,vy:0,l:.22,c:kind==='crack'?'#fff':PAL[c],r:0,s:cell/2,pop:1})
}
function advance(dt){
 S.t+=dt;S.spawn=0
 const wasRoyal=S.royal
 const status=F.step(S,dt,effect)
 if(wasRoyal&&(S.t>=(S.queenUi||0)||!S.royal)){S.refresh=true;S.queenUi=S.t+.25}
 if(S.refresh){S.refresh=false;renderUI()}
 else if(S.t>=(S.nextUi||0)){S.nextUi=S.t+.09;updateHud()}
 if(status==='win'){win();return}
 S.stuck=status==='stuck'?S.stuck+dt:0
 if(S.stuck>.6){
  if(mode!=='sprint'&&mode!=='trial'&&mode!=='cup'&&pu.shd&&!S.shielded){
   S.shielded=true;usePU('shd');F.expand(S);S.stuck=0;renderUI();hint(t('saved'))
  }else lose()
 }
}
function drawMarkers(c){
 c.save();c.textAlign='center';c.textBaseline='middle'
 const mark=(i,s,size)=>{
  if(i==null||S.grid[i]<0)return
  const x=ox+(i%S.N+.5)*cell,y=oy+((i/S.N|0)+.5)*cell
  c.fillStyle='#372550';c.beginPath();c.arc(x,y,size*.67,0,7);c.fill()
  c.fillStyle='#fff';c.font='bold '+size+'px sans-serif';c.fillText(s,x,y)
 }
 for(const i of S.armor)mark(i,'◇',Math.max(9,cell))
 mark(S.r.key,'🔑',17);mark(S.r.hive,'🍯',17)
 c.restore()
}
let sprintTime=0,last=performance.now()
function loop(now){
 const dt=Math.max(0,Math.min(.05,(now-last)/1000));last=now
 if(!paused&&S.state!=='map'){
  if(mode==='sprint'&&S.state==='play'){
   sprintTime+=dt*speed
   $('lvl').textContent='Sprint '+S.lv+'/3 • '+sprintTime.toFixed(1)+'s'
  }
  if(S.freeze>0)S.freeze-=dt
  else for(let tick=0;tick<speed&&S.state==='play';tick++)advance(dt)
  crumbsStep(dt);draw()
 }
 requestAnimationFrame(loop)
}
const button=(id,text,alt=true)=>'<button class="big '+(alt?'alt':'')+'" id="'+id+'">'+text+'</button>'
function win(){
 S.state='win'
 const story=mode==='story'
 let st=S.extra||S.shielded?1:S.help?2:3
 const prev=stars[S.lv]||0,gotKey=story&&st===3&&prev<3
 let gain=0
 if(story){
  family.clears++;saveFamily()
  if(gotKey)store.set('bf-keys',++keys)
  stars[S.lv]=Math.max(st,prev);store.set('bf-stars',stars)
  while(level<=ALL&&stars[level])level++
  store.set('bf-level',level)
  gain=5+Math.max(0,st-prev)*10+Math.floor(S.lv/10)*5+(!prev&&S.lv%10===0?75:0)
 }
 const reward=recordWin(st)
 if(mode==='sprint'){
  reward.note=sprintTime.toFixed(1)+' s'
  if(S.lv===3){
   st=sprintTime<=60?3:sprintTime<=90?2:1
   family.best=Math.min(family.best||Infinity,sprintTime)
   reward.note+=' • Best '+family.best.toFixed(1)+' s'
   if(family.sprintDay!==Feast.day()){family.sprintDay=Feast.day();gain=30}
   saveFamily()
  }
 }
 gain=(gain+reward.bonus)*(S.x2?2:1)
 setCoins(coins+gain);updateHud();if(!reduced)confetti()
 beep(660,.1);setTimeout(()=>beep(990,.2),130)
 const next=mode==='sprint'?S.lv<3:story&&S.lv<ALL&&openLevel(S.lv+1)
 setTimeout(()=>{
  show('<div class="rays"></div>'+hero('happy','jump')+'<h2>'+t(story&&!next?'champ':'wellDone')+'</h2>'+starRow(st)+'<p>'+t('ate',S.name)+' '+reward.note+'</p><div class="gain"><span class="coin">+'+gain+'</span>'+(gotKey?' <span class="keyi">+1</span>':'')+'</div>'+button('next',next?t('next'):story?t('map'):tr('التحديات','Challenges'),false)+(st<3?button('again',t('again')):'')+button('invite',tr('تحدَّ صديقًا','Challenge a friend'))+(next?button('tomap',t('map')):''))
  const proceed=()=>{if(next)play(S.lv+1,mode);else {const modeBefore=mode;openMap();if(modeBefore==='trial')showTrials();else if(!story)hub()}}
  $('next').onclick=()=>{
   if(story&&family.ads&&!noBreaks()&&!S.rewarded&&family.clears%catalog.breakEvery===0)videoDemo('break',proceed)
   else proceed()
  }
  if(story&&family.ads&&!family.school&&!S.x2&&!S.rewarded){
   $('next').insertAdjacentHTML('afterend',button('double','Optional clip • Double coins'))
   rewarded('double','double',()=>{setCoins(coins+gain);$('panel').querySelector('.gain .coin').textContent='+'+gain*2})
  }
  if($('again'))$('again').onclick=()=>{
   if(mode==='sprint'){sprintTime=0;play(1,mode)}
   else play(S.lv,mode)
  }
  if($('tomap'))$('tomap').onclick=openMap
  if(family.school)$('invite').remove()
  else $('invite').onclick=()=>invite(S.lv)
 },500)
}
function lose(){
 S.state='lose';beep(200,.24);resetRun()
 const extra=!S.extra&&mode!=='cup'
 show(hero('sad','wob')+'<h2>'+t('stuck')+'</h2><p>'+t('stuckP')+'</p>'+(extra?button('more',t('more'),false):'')+button('retry',t('retry'),extra)+button('tomap',t('map')))
 if(extra){
  const resume=()=>{S.extra=true;F.expand(S);S.state='play';S.stuck=0;hide();renderUI()}
  if(family.ads&&!family.school&&mode==='story'){
   $('more').textContent='Optional clip • Extra slot'
   rewarded('more','retry',resume)
  }else $('more').onclick=resume
 }
 $('retry').onclick=()=>play(S.lv,mode);$('tomap').onclick=openMap
}
$('pause').onclick=()=>{
 if(S.state!=='play')return
 paused=true
 show('<h2>'+t('paused')+'</h2><p>'+[t('level',S.lv),...rules()].join('<br>')+'</p>'+button('res',t('resume'),false)+button('rst',t('restart'))+button('home',t('map')))
 $('res').onclick=()=>{paused=false;hide()};$('rst').onclick=()=>{paused=false;play(S.lv,mode)};$('home').onclick=openMap
}
$('spd').onclick=()=>{speed=speed===1?2:1;$('spd').classList.toggle('on',speed>1)}
document.addEventListener('visibilitychange',()=>{if(document.hidden&&S.state==='play'&&!paused)$('pause').click()})
async function start(){
 catalog=await fetch('family.json').then(r=>r.json())
 refreshFamily()
 LEVELS=await fetch('levels.json?v=split30').then(r=>r.json())
 tutorials=await fetch('guide.json?v=split30').then(r=>r.json())
 ALL=LEVELS.length;level=Math.max(1,Math.min(ALL+1,level||1))
 build(Math.min(level,ALL));openMap()
 const friend=Number(new URLSearchParams(location.search).get('challenge'))
 if(Number.isInteger(friend)&&friend>=1&&friend<=ALL)play(friend,'friend')
 else {
  const pick=new URLSearchParams(location.search).get('try')
  if(pick==='all')showTrials()
  else if(trials.some(t=>t[0]===Number(pick)))play(Number(pick),'trial')
 }
 requestAnimationFrame(loop)
}
start().catch(err=>{console.error(err);show('<h2>'+t('loadErr')+'</h2><p>'+t('loadP')+'</p>')})
