const DAILY=[20,30,40,50,60,80,150];
const dayStr=d=>d.toLocaleDateString('en-CA');
function dailyState(){const d=store.get('bf-daily',{last:'',streak:0}),today=dayStr(new Date()),y=new Date();y.setDate(y.getDate()-1);
 const ready=d.last!=today,next=ready?(d.last==dayStr(y)?d.streak%7+1:1):d.streak;return{d,today,ready,next}}
function showDaily(){const{today,ready,next}=dailyState();const extra=vipActive()?catalog.vipGift:0;
 show(`<h2>${t('dailyT')}</h2><p>${ready?t('dailyP'):t('dailyGot')}</p><div class="days">${DAILY.map((v,i)=>`<div class="day${i+1==next&&ready?' now':''}${i+1<next||(!ready&&i+1==next)?' got':''}">${t('day',i+1)}<b class="coin">${v+extra}</b></div>`).join('')}</div>${ready?`<button class="big" id="claim">${t('claim',DAILY[next-1]+extra)}</button>`:''}<button class="big alt" id="close">${t('back')}</button>`);
 $('close').insertAdjacentHTML('beforebegin','<p>3 stages • Sky cap &nbsp; / &nbsp; 2 gifts • Lilac</p><button class="big dailySpin" id="wheel">Daily spin</button>')
 $('wheel').onclick=wheel
 if(ready)$('claim').onclick=()=>{store.set('bf-daily',{last:today,streak:next});family.days++;saveFamily();refreshFamily();setCoins(coins+DAILY[next-1]+extra);jingle();dailyDot();showDaily()};$('close').onclick=hide}
function dailyDot(){const b=$('dailyBtn');b.querySelector('i')?.remove();if(dailyState().ready)b.insertAdjacentHTML('beforeend','<i></i>')}
FRAMES.push(["sunset","",0,["#ffbf60","#f9717c","#9c3460","#fcc567"]])
let shopTab='bugs';
const PLAY='<svg viewBox="0 0 24 24"><path d="M7 4.5v15a1 1 0 0 0 1.5.9l12-7.5a1 1 0 0 0 0-1.8l-12-7.5A1 1 0 0 0 7 4.5z" fill="#fff"/></svg>';
function showShop(){const T={bugs:[...SKINS,...[["jade","",0],["aurora","",0],["cap","",0],["lilac","",0],["nova","",0],["peach","",0]].filter(([id])=>owned.includes(id))],frames:FRAMES.filter(([id])=>id!=="sunset"||owned.includes(id)),pu:PU}[shopTab],cur=shopTab=='bugs'?skin:frame;
 const card=([id,n,price,col])=>{if(shopTab=='pu')return`<div class="item">${col.replace('<svg','<svg width="56" height="56"')}<b>${t(id)} · ${pu[id]}</b><button data-pu="${id}" data-p="${price}" ${coins<price?'disabled':''}>+1 <span class="coin">${price}</span></button></div>`;
  const pic=shopTab=='bugs'?hero('idle','',id):`<div class="sw" style="background:linear-gradient(${col[0]},${col[1]});box-shadow:inset 0 0 0 6px ${col[2]},inset 0 0 0 14px ${col[3]}"></div>`;
  return`<div class="item${id==cur?' on':''}">${pic}<b>${t(id)}</b>${id==cur?'<button class="own" disabled>✓</button>':owned.includes(id)?`<button class="own" data-use="${id}">${t('use')}</button>`:`<button data-buy="${id}" data-p="${price}" ${coins<price?'disabled':''}><span class="coin">${price}</span></button>`}</div>`};
 show(`<h2>${shopTab=='bugs'?t('heroes'):t('shop')}</h2><p><span class="coin">${coins}</span></p><div class="tabs"><button id="tb" class="${shopTab=='bugs'?'on':''}" aria-label="${t('heroes')}">${hero('idle','',skin).replace('<svg','<svg width="28" height="28" style="vertical-align:-8px"')}</button><button id="tp" class="${shopTab=='pu'?'on':''}" aria-label="${t('pu')}">${PU[0][3].replace('<svg','<svg width="22" height="22"')}</button><button id="tf" class="${shopTab=='frames'?'on':''}" aria-label="${t('frames')}"><svg viewBox="0 0 24 24"><rect x="2" y="2" width="20" height="20" rx="4" fill="#b8743c"/><rect x="6" y="6" width="12" height="12" rx="1" fill="#fff6ea"/></svg></button></div>
 <div class="items">${T.map(card).join('')}</div><button class="big alt" id="close">${t('back')}</button>`);
 $('tb').onclick=()=>{shopTab='bugs';showShop()};$('tf').onclick=()=>{shopTab='frames';showShop()};$('tp').onclick=()=>{shopTab='pu';showShop()};$('close').onclick=()=>{hide();drawMap(true)};
 $('panel').querySelectorAll('[data-buy],[data-use],[data-pu]').forEach(b=>b.onclick=()=>{
  if(!b.dataset.use){
   if(family.school)return
   return askParent(()=>spend(b),showShop)
  }
  spend(b)
 })
 function spend(b){
  if(b.dataset.pu){const p=+b.dataset.p;if(coins<p)return;setCoins(coins-p);pu[b.dataset.pu]++;store.set('bf-pu',pu);beep(880,.1);showShop();return}
  const id=b.dataset.buy||b.dataset.use;
  if(b.dataset.buy){const p=+b.dataset.p;if(coins<p)return;setCoins(coins-p);owned.push(id);store.set('bf-owned',owned);beep(880,.1)}
  if(shopTab=='bugs'){skin=id;store.set('bf-skin',id)}else{frame=id;store.set('bf-frame',id)}showShop()}}
const CHEST=o=>`<svg viewBox="0 0 130 100">${o?'<g fill="#ffe066" opacity=".75"><path d="M65 52L35 0h18zM65 52L77 0h18zM65 52L5 20v14zM65 52l60-32v14z"/></g><g transform="rotate(-28 30 44)"><path d="M30 44q35-28 70 0z" fill="#c98446" stroke="#5e3314" stroke-width="4" stroke-linejoin="round"/></g><circle cx="52" cy="46" r="7" fill="#ffd43b" stroke="#b07d00" stroke-width="2"/><circle cx="72" cy="44" r="7" fill="#ffd43b" stroke="#b07d00" stroke-width="2"/><circle cx="62" cy="38" r="7" fill="#ffd43b" stroke="#b07d00" stroke-width="2"/>':'<path d="M30 50q35-30 70 0z" fill="#c98446" stroke="#5e3314" stroke-width="4" stroke-linejoin="round"/><rect x="60" y="22" width="10" height="28" fill="#e0a800"/>'}<rect x="30" y="50" width="70" height="40" rx="6" fill="#b8743c" stroke="#5e3314" stroke-width="4"/><rect x="60" y="50" width="10" height="40" fill="#e0a800"/><rect x="57" y="56" width="16" height="16" rx="3" fill="#ffd43b" stroke="#8a6200" stroke-width="3"/></svg>`;
function showChest(){
 if(family.school)return
 if(keys<3){show(`${CHEST(0)}<h2>${t('chestT')}</h2><div class="gain"><span class="keyi">${keys} / 3</span></div><p>${t('chestP')}</p><button class="big alt" id="close">${t('back')}</button>`);$('close').onclick=hide;return}
 show(`${CHEST(0)}<h2>${t('chestT')}!</h2><div class="gain"><span class="keyi">3 / 3</span></div><p>90 coins + 1 magnet</p><button class="big" id="open">${t('open')}</button><button class="big alt" id="close">Back</button>`);
 $('close').onclick=hide;
 $('open').onclick=()=>{keys-=3;store.set('bf-keys',keys);const c=90,p=PU[0];setCoins(coins+c);pu[p[0]]++;store.set('bf-pu',pu);
  [523,659,784,1046].forEach((f,i)=>setTimeout(()=>beep(f,.15),i*110));
  show(`${CHEST(1)}<h2>${t('wow')}</h2><div class="gain"><span class="coin">+${c}</span> &nbsp; ${p[3].replace('<svg','<svg width="30" height="30" style="vertical-align:-8px"')} +1</div><button class="big" id="close">${t('nice')}</button>`);$('close').onclick=()=>{hide();drawMap(true)}}}
const MUS='<svg viewBox="0 0 24 24"><path d="M9 18V5l11-2v13" stroke="currentColor" stroke-width="2.4" fill="none" stroke-linejoin="round"/><circle cx="6.5" cy="18" r="3" fill="currentColor"/><circle cx="17.5" cy="16" r="3" fill="currentColor"/></svg>';
const SND='<svg viewBox="0 0 24 24"><path d="M3 9h4l5-4v14l-5-4H3z" fill="currentColor"/><path d="M15.5 8.5a5 5 0 0 1 0 7M18.5 5.5a9 9 0 0 1 0 13" stroke="currentColor" stroke-width="2.2" fill="none" stroke-linecap="round"/></svg>';
function showSet(){show(`<h2>${t('settings')}</h2><div class="tog"><button id="tMus" class="${opt.music?'on':''}" aria-pressed="${opt.music}">${MUS}${t('music')}</button><button id="tSfx" class="${opt.sfx?'on':''}" aria-pressed="${opt.sfx}">${SND}${t('sounds')}</button></div><button class="big" id="parents">Grown-ups</button><button class="big" id="tLang" lang="${lang=='ar'?'en':'ar'}">🌐 ${t('langBtn')}</button><button class="big alt" id="close">${t('back')}</button>`);
 $('parents').onclick=()=>askParent(familyMenu,showSet)
 $('tLang').onclick=()=>{lang=lang=='ar'?'en':'ar';store.set('bf-lang',lang);applyLang();if(S.L){S.name=lang=='ar'?S.L.n:S.L.e||S.L.n;$('lvl').textContent=t('level',S.lv)}hint(t('tapHint'));renderPU();if(!$('map').classList.contains('hide'))drawMap(true);showSet()};
 $('tMus').onclick=()=>{opt.music=!opt.music;store.set('bf-opt',opt);opt.music?musicOn():musicOff();showSet()};
 $('tSfx').onclick=()=>{opt.sfx=!opt.sfx;store.set('bf-opt',opt);beep(880,.08);showSet()};$('close').onclick=hide}
$('setBtn').onclick=showSet;$('chestBtn').onclick=showChest;$('heroBtn').onclick=()=>{shopTab='bugs';showShop()};
$('shopBtn').onclick=()=>{if(shopTab=='bugs')shopTab='pu';showShop()};$('dailyBtn').onclick=showDaily;
