// Competitive play never changes the story unlock counter.
function journal(){
 const j=store.get('bf-log',{})
 if(j.day!==Feast.day())Object.assign(j,{day:Feast.day(),daily:false,wins:[],claimed:false})
 if(j.week!==Feast.week())Object.assign(j,{week:Feast.week(),perfect:[],cup:{},weekly:false})
 j.run??=0
 return j
}
function resetRun(){
 if(mode!=='story')return
 const j=journal();j.run=0;store.set('bf-log',j)
}
function recordWin(st){
 const j=journal(),notes=[]
 let bonus=0
 if(mode==='story'){
  j.run++
  if(Object.keys(stars).length===3&&!owned.includes('cap')){unlockHero('cap');notes.push('Sky cap unlocked!')}
  if(!j.wins.includes(S.lv))j.wins.push(S.lv)
  if(st===3&&!j.perfect.includes(S.lv))j.perfect.push(S.lv)
  if(j.wins.length>=3&&!j.claimed){j.claimed=true;bonus+=45;notes.push(tr('مهمة اليوم +45','Daily quest +45'))}
  if(j.perfect.length>=7&&!j.weekly){j.weekly=true;bonus+=150;notes.push(tr('مهمة الأسبوع +150','Weekly quest +150'))}
  if(S.lv%10===0&&!store.get('bf-milestones',[]).includes(S.lv)){
   notes.push(tr('مرحلة خاصة +75','Special stage +75'))
   store.set('bf-milestones',[...store.get('bf-milestones',[]),S.lv])
  }
  for(const [id,earned] of [['jade',j.run>=5],['aurora',Object.values(stars).filter(x=>x===3).length>=25]]){
   if(earned&&!owned.includes(id)){owned.push(id);store.set('bf-owned',owned);notes.push('✦ '+t(id))}
  }
  notes.push(tr('سلسلة الفوز ','Win streak ')+j.run)
 }
 if(mode==='daily'&&S.day===j.day&&!j.daily){j.daily=true;bonus=60;notes.push(tr('تحدي اليوم +60','Daily puzzle +60'))}
 if(mode==='cup'&&S.week===j.week&&!j.cup[S.lv]){
  j.cup[S.lv]=S.moves.slice();bonus=25
  notes.push(tr('جولة البطولة ','Cup round ')+Object.keys(j.cup).length+'/7')
 }
 store.set('bf-log',j)
 return {bonus,note:notes.join(' · ')}
}
function hub(){
 const j=journal()
 show('<h2>'+tr('التحديات','Challenges')+'</h2><p class="note">'+tr('سلسلة الفوز ','Win streak ')+j.run+'</p>'+
 '<p>'+tr('اليوم · فز بثلاث مراحل مختلفة','Today · clear 3 distinct stages')+' '+Math.min(3,j.wins.length)+'/3 · +45</p>'+
 '<p>'+tr('الأسبوع · ٧ مراحل بثلاث نجوم','Week · master 7 distinct stages')+' '+Math.min(7,j.perfect.length)+'/7 · +150</p>'+
 (family.school?'':button('sprint','3-puzzle sprint '+(family.sprintDay===Feast.day()?'✓':'+30'))+'<p>3 stars in 60s • 2 in 90s • Finish for 1'+(family.best?' · Best '+family.best.toFixed(1)+' s':'')+'</p>')+
 button('puzzle',tr('تحدي اليوم','Daily puzzle')+(j.daily?' ✓':' +60'),false)+button('cup',tr('بطولة الأسبوع','Weekly cup')+' · '+Object.keys(j.cup).length+'/7')+
 button('friend',tr('تحدي صديق','Friend challenge'))+(remote&&!family.school?button('cloud','Cloud saves'):'')+button('back',t('back')))
 if($('sprint'))$('sprint').onclick=()=>{sprintTime=0;play(1,'sprint')}
 $('puzzle').onclick=()=>play(Feast.daily(),'daily')
 $('cup').onclick=cupView;$('friend').onclick=()=>invite(Math.min(ALL,level));if($('cloud'))$('cloud').onclick=()=>askParent(cloud);$('back').onclick=hide
}
$('hubBtn').onclick=hub
$('albumBtn').onclick=()=>album()
function album(page=0){
 const start=page*12
 show('<h2>'+tr('ألبوم الصور','Album')+'</h2><p>'+Object.keys(stars).length+' / '+ALL+'</p><div class="shelf album">'+LEVELS.slice(start,start+12).map((l,k)=>{
  const n=start+k+1
  return stars[n]?'<button data-n="'+n+'"><canvas width="'+l.N+'" height="'+l.N+'"></canvas>'+(lang==='ar'?l.n:l.e)+'<br>'+'★'.repeat(stars[n])+'</button>':'<button disabled>♧ '+n+'</button>'
 }).join('')+'</div><div class="shelf"><button id="prev" '+(!page?'disabled':'')+'>'+tr('السابق','Previous')+'</button><button id="later" '+(start+12>=ALL?'disabled':'')+'>'+tr('التالي','Next')+'</button></div><p>'+tr('اليشم · ٥ انتصارات متتالية<br>الشفق · ٢٥ مرحلة بثلاث نجوم','Jade · 5 wins in a row<br>Aurora · master 25 stages')+'</p>'+button('back',t('back')))
 $('panel').querySelectorAll('[data-n]').forEach(b=>{
  const n=+b.dataset.n,l=LEVELS[n-1],c=b.querySelector('canvas').getContext('2d')
  Feast.decode(l.g,l.N).forEach((v,i)=>{c.fillStyle=PAL[v];c.fillRect(i%l.N,i/l.N|0,1,1)})
  b.onclick=()=>play(n)
 })
 $('prev').onclick=()=>album(page-1);$('later').onclick=()=>album(page+1);$('back').onclick=hide
}
function invite(n){
 const online=location.protocol==='https:'&&!location.hostname.endsWith('localhost')
 const code='BF-'+n
 show('<h2>'+tr('تحدي صديق','Friend challenge')+'</h2><p>'+tr('شارك الرمز أو أدخل رمز صديقك. النتيجة منفصلة عن الخريطة.','Share this code or enter one. Story progress stays separate.')+'</p><input id="code" aria-label="Challenge" value="'+code+'">'+button('copy',tr('نسخ التحدي','Copy challenge'))+button('join',tr('العب','Play'),false)+'<p id="msg"></p>'+button('back',t('map')))
 if(family.school)$('copy').hidden=true
 $('copy').onclick=()=>askParent(async()=>{try{await navigator.clipboard.writeText(code);hide()}catch{invite(n)}},()=>invite(n))
 $('join').onclick=()=>{
  const value=$('code').value.trim().match(/(?:^BF-|[?&]challenge=|^)(\d{1,3})$/i),num=Number(value?.[1])
  if(num>=1&&num<=ALL)play(num,'friend');else $('msg').textContent=tr('أدخل رمزًا من BF-1 إلى BF-100','Enter BF-1 through BF-100')
 }
 $('back').onclick=openMap
}
const remote=false // GitHub Pages has no game API.
async function api(action,data={},key=store.get('bf-token','')){
 if(!remote)throw Error('offline')
 const res=await fetch('/api/'+action,{method:'POST',cache:'no-store',headers:{'Content-Type':'application/json',...(key?{Authorization:'Bearer '+key}:{})},body:JSON.stringify(data)})
 if(!res.ok)throw Error(String(res.status))
 return res.json()
}
function failure(err){
 if(err.message==='409')return tr('توجد نسخة أحدث. استعدها قبل الحفظ.','A newer save exists. Restore it first.')
 if(err.message==='401')return tr('رمز الاستعادة غير صحيح','Invalid recovery code')
 return tr('الخدمة غير متصلة. تقدمك محفوظ على الجهاز.','Service unavailable. Your progress is on this device.')
}
function cupView(){
 const j=journal(),rounds=Feast.cup()
 show('<h2>'+tr('بطولة الأسبوع','Weekly cup')+'</h2><p>'+tr('٧ ألغاز بدون مساعدات. نقطة لكل لغز مختلف. تبدأ الإثنين بتوقيت UTC.','7 unassisted puzzles. One point per puzzle. Resets Monday UTC.')+'</p><div class="shelf">'+rounds.map(n=>'<button data-round="'+n+'">'+t('level',n)+(j.cup[n]?' ✓':'')+'</button>').join('')+'</div><div id="ranks" class="board"></div>'+button('rank',tr('تسجيل النتيجة باسم عشوائي','Submit with random alias'),false)+button('back',t('back')))
 for(const b of $('panel').querySelectorAll('[data-round]'))b.onclick=()=>play(+b.dataset.round,'cup')
 if(!remote||family.school){$('rank').remove();$('back').onclick=hub;return}
 const out=$('ranks')
 function ranks(r){
  out.textContent=(r.me?tr('أنت ','You ')+r.me+' · ':'')+(r.top.map(x=>x.name+' '+x.points+'/7').join(' · ')||tr('لا توجد نتائج بعد','No scores yet'))
 }
 $('rank').onclick=async()=>{
  if(!Object.keys(j.cup).length){out.textContent=tr('أكمل جولة أولًا','Complete a round first');return}
  try{
   await identity()
   ranks(await api('score',{week:j.week,rounds:j.cup}))
  }catch(err){out.textContent=failure(err)}
 }
 $('back').onclick=hub
 api('ranks').then(ranks).catch(e=>{out.textContent=failure(e)})
}
const savedKeys=['level','coins','owned','skin','frame','stars','log','keys','pu','opt','daily','lang','milestones']
async function identity(){
 let key=store.get('bf-token','')
 if(!key){key=(await api('new')).key;store.set('bf-token',key);store.set('bf-rev',0)}
 return key
}
function cloud(){
 show('<h2>'+tr('الحفظ السحابي','Cloud saves')+'</h2><p>'+tr('ارفع تقدمك يدويًا واحتفظ بالرمز سرًا. من يملكه يقدر يستعيد حفظك. الاستعادة تستبدل تقدم الجهاز.','Back up manually. Keep your code secret. Anyone with it can access your save. Restoring replaces this device’s progress.')+'</p>'+
 button('save',tr('حفظ الآن','Back up now'),false)+'<p id="msg"></p><input aria-label="Recovery code" autocomplete="off" type="password" id="token">'+button('reveal',tr('إظهار الرمز أو إخفاؤه','Show or hide code'))+button('load',tr('استعادة نسخة','Restore save'))+button('back',t('back')))
 const input=$('token'),out=$('msg')
 input.value=store.get('bf-token','')
 $('reveal').onclick=()=>{input.type=input.type==='password'?'text':'password';input.select()}
 $('save').onclick=async()=>{
  try{
   input.value=await identity()
   const save=Object.fromEntries(savedKeys.map(k=>[k,store.get('bf-'+k,null)]))
   const r=await api('save',{save,rev:store.get('bf-rev',0)},input.value)
   store.set('bf-rev',r.rev);out.textContent=tr('تم الحفظ. انسخ الرمز لمكان آمن.','Saved. Copy your code somewhere safe.')
  }catch(err){out.textContent=failure(err)}
 }
 $('load').onclick=async()=>{
  try{
   const key=input.value.trim(),r=await api('load',{},key)
   if(!r.save){out.textContent=tr('لا يوجد حفظ','No backup');return}
   if(!confirm(tr('استبدال تقدم هذا الجهاز بنسخة السحابة؟','Replace local progress with this backup?')))return
   for(const k of savedKeys)if(r.save[k]!=null)store.set('bf-'+k,r.save[k]);else localStorage.removeItem('bf-'+k)
   store.set('bf-token',key);store.set('bf-rev',r.rev);location.reload()
  }catch(err){out.textContent=failure(err)}
 }
 $('back').onclick=hub
}
