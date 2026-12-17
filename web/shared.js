const PAL=['#ff4757','#ff9f1a','#ffd32a','#2ed573','#1fc8f5','#3b5bfd','#9c55f2','#ff5fb0','#a0612f','#ffffff','#2f3542','#00c2a0','#ffc8a2','#a8e6ff','#a4b0be','#1f8a45','#9b1d2a','#b8f03c','#1e2a78','#f5d98f','#d4b8ff','#ffc2dc','#5c3317','#b6f5d8'];
let LEVELS=[],ALL=0;
const store={get(k,d){try{const v=localStorage.getItem(k);return v==null?d:JSON.parse(v)}catch(e){return d}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}};
let coins=store.get('bf-coins',0),stars=store.get('bf-stars',{}),owned=store.get('bf-owned',['classic','wood']),skin=store.get('bf-skin','classic'),frame=store.get('bf-frame','wood');
/* ---------- language: English is the base, Arabic is an option ---------- */
let lang=store.get('bf-lang','en');
const TX={
 en:{title:'Bug Feast Next',paused:'Paused',speed:'Double speed',board:'Game board',mapA:'Level map',tapHint:'Tap a box to send out the bugs',settings:'Settings',shop:'Shop',heroes:'Characters',
  level:n=>`Level ${n}`,locked:n=>`Level ${n}, locked`,playLv:n=>`Play level ${n}`,allDone:'All levels done',boxA:n=>`Box of ${n} bugs`,
  full:'All slots are full! Wait for the bugs to finish',none:'None left! Find more in the treasure chest or the shop',shdInfo:'The shield works by itself: if you get stuck, it gives you an extra slot',
  x2on:'Coins ×2 this level!',magNone:'The magnet sends a stuck box back, but no box is stuck right now',magOk:'Box sent back!',saved:'The shield saved you! Extra slot',
  tipNo:'Win without help to get ⭐⭐⭐',tipYes:'Smart play!',champ:'Champion!',allDoneP:n=>`You finished all ${n} levels. New levels coming soon.`,map:'Map',
  wellDone:'Well done!',ate:n=>`The bugs ate the whole ${n}.`,next:'Next level',again:'Replay for stars',stuck:'Stuck!',stuckP:'Every slot holds a sleeping box 💤 that can\'t eat yet. Think about the order!',
  more:'Add an extra slot',retry:'Try again',resume:'Resume',restart:'Restart level',
  dailyT:'Daily gift',dailyP:'Come back every day. The gift grows until day 7.',dailyGot:'You got today\'s gift. Come back tomorrow!',day:n=>`Day ${n}`,claim:n=>`Claim ${n}`,back:'Back',use:'Use',
  pu:'Power-ups',frames:'Frames',chestT:'Treasure chest',chestP:'Finish a level with ⭐⭐⭐ to get a key. 3 keys open the chest.',open:'Open',wow:'Wow!',nice:'Nice!',
  music:'Music',sounds:'Sounds',langBtn:'العربية',intro:'Tap a box. Its bugs eat their colour from the edges of the picture.',go:'Let\'s go',
  loadErr:'Couldn\'t load',loadP:'Couldn\'t load the levels. Check your connection and open the game again.',
  mag:'Magnet',shd:'Shield',x2:'Coins ×2',classic:'Ladybug',bee:'Bee',star:'Stars',ninja:'Ninja',crown:'King',
  wood:'Wood',ocean:'Ocean',candy:'Candy',mint:'Mint',night:'Night',gold:'Gold',
  w0:'Forest',w1:'Desert',w2:'Candy Town',w3:'Deep Sea',w4:'Space'},
 ar:{title:'وليمة الخنافس',paused:'إيقاف مؤقت',speed:'سرعة مضاعفة',board:'لوحة اللعب',mapA:'خريطة المراحل',tapHint:'اضغط على صندوق لإطلاق الخنافس',settings:'الإعدادات',shop:'المتجر',heroes:'الشخصيات',
  level:n=>`المرحلة ${n}`,locked:n=>`المرحلة ${n} مقفلة`,playLv:n=>`العب المرحلة ${n}`,allDone:'خلصت كل المراحل',boxA:n=>`صندوق ${n} خنفساء`,
  full:'الخانات ممتلئة! انتظر حتى تنتهي الخنافس',none:'خلصت! تلقاها في صندوق الكنز أو المتجر',shdInfo:'الدرع يشتغل لحاله: لو علقت يعطيك خانة إضافية',
  x2on:'عملات هالمرحلة ×2!',magNone:'المغناطيس يرجّع صندوق عالق، وما فيه صندوق عالق الحين',magOk:'رجّعنا الصندوق مكانه!',saved:'الدرع أنقذك! خانة إضافية',
  tipNo:'حلها بدون مساعدات وتاخذ ⭐⭐⭐',tipYes:'لعب ذكي!',champ:'بطل!',allDoneP:n=>`خلصت كل المراحل الـ ${n}. مراحل جديدة قريباً.`,map:'الخريطة',
  wellDone:'أحسنت!',ate:n=>`الخنافس أكلت «${n}» كاملة.`,next:'المرحلة التالية',again:'أعد المرحلة للنجوم',stuck:'علقت الخنافس!',stuckP:'كل الخانات فيها صناديق نايمة 💤 ما تقدر تاكل. فكّر بالترتيب!',
  more:'أضف خانة إضافية',retry:'أعد المرحلة',resume:'متابعة',restart:'إعادة المرحلة',
  dailyT:'الهدية اليومية',dailyP:'ارجع كل يوم، والهدية تكبر لين اليوم السابع.',dailyGot:'استلمت هدية اليوم. ارجع بكرة!',day:n=>`اليوم ${n}`,claim:n=>`استلم ${n}`,back:'رجوع',use:'اختر',
  pu:'المساعدات',frames:'البراويز',chestT:'صندوق الكنز',chestP:'خلّص مرحلة بـ ⭐⭐⭐ وتاخذ مفتاح. 3 مفاتيح تفتح الصندوق.',open:'افتح',wow:'وااو!',nice:'حلو!',
  music:'موسيقى',sounds:'أصوات',langBtn:'English',intro:'اضغط صندوق، وخنافسه تاكل لونها من أطراف الصورة.',go:'يلا نبدأ',
  loadErr:'تعذّر التحميل',loadP:'ما قدرت أحمّل المراحل. تأكد من الإنترنت وافتح اللعبة مرة ثانية.',
  mag:'مغناطيس',shd:'درع',x2:'عملات ×2',classic:'الدعسوقة',bee:'النحلة',star:'النجوم',ninja:'النينجا',crown:'الملك',
  wood:'خشب',ocean:'بحر',candy:'حلاوة',mint:'نعناع',night:'ليل',gold:'ذهب',
  w0:'الغابة',w1:'الصحراء',w2:'مدينة الحلوى',w3:'أعماق البحر',w4:'الفضاء'}};
const t=(k,...a)=>{const v=TX[lang][k]??TX.en[k];return typeof v=='function'?v(...a):v};
function applyLang(){const h=document.documentElement;h.lang=lang;h.dir=lang=='ar'?'rtl':'ltr';document.title=t('title');
 document.querySelectorAll('[data-t]').forEach(e=>e.textContent=t(e.dataset.t));document.querySelectorAll('[data-ta]').forEach(e=>e.setAttribute('aria-label',t(e.dataset.ta)))}
const tr=(ar,en)=>lang==='ar'?ar:en
Object.assign(TX.ar,{queen:'الخنفساء الملكية',aurora:'الشفق',jade:'اليشم',stuckP:'ما بقيت حركة متاحة. جرّب ترتيبًا ثانيًا أو افتح خانة.',intro:'ابدأ بلون على الحافة. الخنافس تكشف لك الألوان اللي تحتها.'})
Object.assign(TX.en,{queen:'Royal bug',aurora:'Aurora',jade:'Jade',stuckP:'No moves left. Try a different order or open a slot.'})
applyLang();
let keys=store.get('bf-keys',0),pu=store.get('bf-pu',{mag:1,shd:1,x2:1}),opt=store.get('bf-opt',{music:true,sfx:true});
const PU=[['mag','',60,'<svg viewBox="0 0 24 24"><path d="M4 3h5v9a3 3 0 0 0 6 0V3h5v9a8 8 0 0 1-16 0z" fill="#ff4757" stroke="#2f3542" stroke-width="1.6" stroke-linejoin="round"/><path d="M4 3h5v4H4zM15 3h5v4h-5z" fill="#dfe4ea" stroke="#2f3542" stroke-width="1.6"/></svg>'],
 ['shd','',80,'<svg viewBox="0 0 24 24"><path d="M12 2l8 3v6c0 5-3.5 9-8 11-4.5-2-8-6-8-11V5z" fill="#1fc8f5" stroke="#2f3542" stroke-width="1.6" stroke-linejoin="round"/><path d="M8 12l3 3 5-6" stroke="#fff" stroke-width="2.6" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg>'],
 ['x2','',50,'<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="10" fill="#ffc61a" stroke="#c27c00" stroke-width="2"/><text x="12" y="16.2" text-anchor="middle" font-size="10.5" font-weight="800" fill="#7a4a00" font-family="sans-serif">×2</text></svg>']];
const SKINS=[['classic','',0],['bee','',150],['star','',250],['ninja','',300],['crown','',400]];
const FRAMES=[['wood','',0,['#dc9a5a','#a9652f','#7a431c','#e9b27a']],['ocean','',200,['#8fe3ff','#2b86d9','#1b4f8f','#e0f7ff']],['candy','',200,['#ffc2dc','#ff5fb0','#c9287f','#fff']],['mint','',250,['#c9fbe4','#21c08b','#0f7a56','#fff']],['night','',300,['#6b7bd6','#2a2f6e','#151838','#ffd43b']],['gold','',500,['#ffe680','#e0a800','#8a6200','#fff6c4']]];
const setCoins=v=>{coins=v;store.set('bf-coins',v);const e=document.getElementById('coins');if(e)e.textContent=v};
const $=id=>document.getElementById(id);
const cv=$('cv'),ctx=cv.getContext('2d');
let S={};let speed=1,paused=false,level=1;
try{level=+localStorage.getItem('bf-level')||1}catch(e){}

/* ---------- random ---------- */
let seed=1;const rnd=()=>{seed=(seed*16807)%2147483647;return(seed-1)/2147483646};
const ri=(a,b)=>a+Math.floor(rnd()*(b-a+1));
const pick=a=>a[Math.floor(rnd()*a.length)];
function shuffle(a){for(let i=a.length-1;i>0;i--){const j=Math.floor(rnd()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}

/* ---------- level setup ---------- */
const BUG_ICON='<svg viewBox="0 0 24 24"><g stroke="#2f3542" stroke-width="1.6" stroke-linecap="round"><path d="M7 11l-4-2M7 15H2.5M7 19l-4 2M17 11l4-2M17 15h4.5M17 19l4 2M10 4L8 1.5M14 4l2-2.5"/></g><circle cx="12" cy="6.5" r="3.6" fill="#2f3542"/><ellipse cx="12" cy="15" rx="6" ry="7.5" fill="#fff" stroke="#2f3542" stroke-width="1.6"/><path d="M12 8v14" stroke="#2f3542" stroke-width="1.6"/><circle cx="9.3" cy="14" r="1.4" fill="#2f3542"/><circle cx="14.7" cy="17" r="1.4" fill="#2f3542"/></svg>';
const HAND='<svg class="hand" viewBox="0 0 48 48"><path d="M18 22V8a3.5 3.5 0 0 1 7 0v12l9.5 1.6a4 4 0 0 1 3.3 4.6L36 37a7 7 0 0 1-7 6H24a8 8 0 0 1-6.3-3.1l-7.4-9.6a3 3 0 0 1 4.5-3.9z" fill="#fff" stroke="#2f3542" stroke-width="2.5" stroke-linejoin="round"/><path d="M25 21v7M30 22v6" stroke="#2f3542" stroke-width="2" stroke-linecap="round"/></svg>';
/* ---------- overlays ---------- */
function show(html){$('panel').innerHTML=html;$('ov').classList.add('show')}
function hide(){$('ov').classList.remove('show')}
function confetti(){for(let k=0;k<90;k++)S.crumbs.push({x:W/2+(rnd()-.5)*W*.5,y:W*.45,vx:(rnd()-.5)*420,vy:-160-rnd()*320,l:1.3+rnd()*.6,c:PAL[k%8],r:rnd()*6,s:2.5+rnd()*3})}
const starRow=n=>`<div class="stars">${[1,2,3].map(k=>`<i class="star${k>n?' o':''}"></i>`).join('')}</div>`;

pu.queen??=1
PU.push(['queen','',110,'<svg viewBox="0 0 24 24"><path d="M3 6l5 5 4-8 4 8 5-5-2 13H5Z" fill="#ffc93c" stroke="#803a2a" stroke-width="1.7"/><circle cx="12" cy="14" r="2" fill="#f34578"/></svg>'])
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches
let mode='story'

Object.assign(TX.en,{cap:'Sky cap',lilac:'Lilac',nova:'Nova',peach:'Peach',sunset:'Sunset'})
