/* ---------- level map: a winding trail through worlds ---------- */
const BIOMES=[
 {n:'w0',pat:'grass',face:'#8a5a33',lip:'#6fd36a'},
 {n:'w1',pat:'sand',face:'#c98a3e',lip:'#ffe3a0'},
 {n:'w2',pat:'candy',face:'#d9669c',lip:'#fff'},
 {n:'w3',pat:'sea',face:'#14548c',lip:'#8fe3ff'},
 {n:'w4',pat:'space',face:'#2a1f66',lip:'#b9a8ff'}];
const WORLD=20;
const STEP=112,SKY=360,BOT=210;
let mapTotal=0,mapH=0,mapW=0;
const mpos=i=>({x:Math.round(mapW*(.5+.3*Math.sin(i*.95))),y:mapH-BOT-(i-1)*STEP});
function mrand(s){return()=>{s=(s*16807)%2147483647;return(s-1)/2147483646}}
const DECOR={
 grass:(x,y,r)=>{const t=r();
  if(t<.45){const s=.8+r()*.6;return`<g transform="translate(${x} ${y}) scale(${s})"><ellipse cx="6" cy="30" rx="30" ry="8" fill="rgba(0,0,0,.22)"/><rect x="-5" y="0" width="10" height="30" rx="3" fill="url(#trunk)"/><circle cx="-14" cy="-2" r="17" fill="url(#leaf)"/><circle cx="14" cy="-2" r="17" fill="url(#leaf)"/><circle cx="0" cy="-18" r="21" fill="url(#leaf)"/><ellipse cx="-8" cy="-27" rx="7" ry="4" fill="#fff" opacity=".25"/></g>`}
  if(t<.7)return`<circle cx="${x-10}" cy="${y}" r="11" fill="#2f9a3c"/><circle cx="${x+10}" cy="${y}" r="11" fill="#2f9a3c"/><circle cx="${x}" cy="${y-7}" r="12" fill="#3fae49"/><circle cx="${x+4}" cy="${y-9}" r="3" fill="#ff4757"/>`;
  const c=['#fff','#ffd32a','#ff5fb0','#9c55f2'][Math.floor(r()*4)];
  return[0,1,2,3,4].map(k=>`<circle cx="${(x+Math.cos(k*1.256)*5).toFixed(1)}" cy="${(y+Math.sin(k*1.256)*5).toFixed(1)}" r="4" fill="${c}"/>`).join('')+`<circle cx="${x}" cy="${y}" r="3" fill="#ffb400"/>`},
 sand:(x,y,r)=>{const t=r();
  if(t<.45){const s=.8+r()*.5;return`<g transform="translate(${x} ${y}) scale(${s.toFixed(2)})"><ellipse cx="3" cy="22" rx="17" ry="4" fill="rgba(0,0,0,.18)"/><path d="M-6 22V-14a6 6 0 0 1 12 0V22z" fill="#2fa34a" stroke="#1b6a28" stroke-width="2.5"/><path d="M-6 6h-6a4 4 0 0 1-4-4v-9a3.5 3.5 0 0 1 7 0v6h3M6 0h6a4 4 0 0 0 4-4v-7a3.5 3.5 0 0 0-7 0v4H6" fill="#2fa34a" stroke="#1b6a28" stroke-width="2.5" stroke-linejoin="round"/><path d="M-2-12v26M2-14v30" stroke="#5fd36f" stroke-width="1.5"/><circle cx="0" cy="-21" r="3.5" fill="#ff5fb0"/></g>`}
  if(t<.7){const w=10+r()*10;return`<ellipse cx="${x}" cy="${y}" rx="${w}" ry="${w*.6}" fill="#c98a52"/><ellipse cx="${x-w*.25}" cy="${y-w*.2}" rx="${w*.5}" ry="${w*.25}" fill="#e3ad75"/><ellipse cx="${x+14}" cy="${y+6}" rx="5" ry="3.5" fill="#b8763f"/>`}
  return`<path d="M${x-34} ${y}q34-20 68 0" stroke="#e0b25a" stroke-width="4" fill="none" stroke-linecap="round"/><path d="M${x-16} ${y+10}q16-9 32 0" stroke="#fff0c4" stroke-width="3" fill="none" stroke-linecap="round"/>`},
 candy:(x,y,r)=>{const t=r(),c=['#ff5fb0','#1fc8f5','#ffd32a','#9c55f2','#2ed573'][Math.floor(r()*5)];
  if(t<.35)return`<rect x="${x-2.5}" y="${y}" width="5" height="30" rx="2.5" fill="#fff" stroke="#e7c9d6" stroke-width="1"/><circle cx="${x}" cy="${y}" r="15" fill="${c}" stroke="#fff" stroke-width="3"/><path d="M${x} ${y}m-9 0a9 9 0 0 1 18 0a6 6 0 0 1-12 0a3 3 0 0 1 6 0" stroke="#fff" stroke-width="3" fill="none"/>`;
  if(t<.65)return`<path d="M${x-12} ${y}h24l-3.5 16h-17z" fill="${c}"/><path d="M${x-7} ${y}v16M${x} ${y}v16M${x+7} ${y}v16" stroke="rgba(0,0,0,.15)" stroke-width="2"/><circle cx="${x-7}" cy="${y-2}" r="7.5" fill="#fff"/><circle cx="${x+7}" cy="${y-2}" r="7.5" fill="#fff"/><circle cx="${x}" cy="${y-9}" r="8.5" fill="#fff"/><circle cx="${x}" cy="${y-18}" r="4" fill="#ff4757"/>`;
  return`<path d="M${x-20} ${y}l6-6v12zM${x+20} ${y}l-6-6v12z" fill="${c}"/><ellipse cx="${x}" cy="${y}" rx="12" ry="9" fill="${c}"/><path d="M${x-6} ${y-5}q6 5 0 10M${x+2} ${y-6}q6 6 0 12" stroke="#fff" stroke-width="2" fill="none" opacity=".7"/>`},
 sea:(x,y,r)=>{const t=r();
  if(t<.25)return`<path d="M${x} ${y+14}c-9-8 9-14 0-22s7-12 0-18M${x+9} ${y+14}c-6-6 6-10 0-16" stroke="#2fbf71" stroke-width="5" fill="none" stroke-linecap="round"/>`;
  if(t<.45)return`<path d="M${x} ${y+14}v-14m0 4l-9-9v-6m9 11l9-11v-5m-9 10v-12" stroke="#ff7a8a" stroke-width="5.5" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`;
  if(t<.65)return`<path d="${spath(x,y,15,6)}" fill="#ff8a4c" stroke="#e0602a" stroke-width="2" stroke-linejoin="round"/><circle cx="${x}" cy="${y}" r="2" fill="#ffd0a8"/>`;
  if(t<.85){const c=['#ffd32a','#ff9f1a','#ff5fb0'][Math.floor(r()*3)];return`<path d="M${x+20} ${y}l7-7v14z" fill="${c}"/><ellipse cx="${x}" cy="${y}" rx="15" ry="10" fill="${c}"/><path d="M${x+4} ${y-9}v18" stroke="#fff" stroke-width="3" opacity=".7"/><circle cx="${x-8}" cy="${y-2}" r="2.6" fill="#2f3542"/><circle cx="${x-20}" cy="${y-12}" r="3" fill="none" stroke="#bfefff" stroke-width="1.5"/><circle cx="${x-24}" cy="${y-22}" r="2" fill="none" stroke="#bfefff" stroke-width="1.2"/>`}
  return`<path d="M${x} ${y+10}l-13-16a17 17 0 0 1 26 0z" fill="#ffd6e0" stroke="#e08ea0" stroke-width="2" stroke-linejoin="round"/><path d="M${x} ${y+10}l-6-17M${x} ${y+10}v-19M${x} ${y+10}l6-17" stroke="#e08ea0" stroke-width="1.6"/>`},
 space:(x,y,r)=>{const t=r();
  if(t<.3){const s=10+r()*10,c=['#ff9f6b','#7fd4ff','#b6f5d8','#ff8cc6'][Math.floor(r()*4)];return`<circle cx="${x}" cy="${y}" r="${s}" fill="${c}"/><circle cx="${x-s*.3}" cy="${y-s*.3}" r="${s*.3}" fill="#fff" opacity=".3"/><ellipse cx="${x}" cy="${y}" rx="${s*1.75}" ry="${s*.42}" fill="none" stroke="#ffe680" stroke-width="3" transform="rotate(-18 ${x} ${y})"/>`}
  if(t<.6)return`<path d="${spath(x,y,9+r()*5,4)}" fill="#ffe680"/>`;
  if(t<.8)return`<ellipse cx="${x}" cy="${y}" rx="16" ry="7" fill="#3a2d80"/><ellipse cx="${x}" cy="${y-1.5}" rx="11" ry="4.5" fill="#1a1446"/>`;
  return`<g transform="translate(${x} ${y}) rotate(35)"><path d="M0-20c7 6 8 18 6 26H-6c-2-8-1-20 6-26z" fill="#fff" stroke="#2f3542" stroke-width="2"/><circle cx="0" cy="-6" r="3.5" fill="#1fc8f5" stroke="#2f3542" stroke-width="1.5"/><path d="M-6 2l-6 8h6zM6 2l6 8H6z" fill="#ff4757"/><path d="M-3 7l3 9 3-9z" fill="#ffd32a"/></g>`}
};
function drawMap(keep){
 $('hubBtn').textContent=tr('التحديات','Challenges');$('albumBtn').textContent=tr('الألبوم','Album');const wrap=$('trail'),sc=$('mapScroll');const fromBot=sc.scrollHeight-sc.scrollTop;
 mapTotal=family.school||family.orders.some(id=>id.includes("world"))?ALL:Math.min(ALL,Math.max(30,Math.ceil((level+12)/10)*10));mapH=SKY+mapTotal*STEP+BOT-STEP/2;wrap.style.height=mapH+'px';mapW=wrap.clientWidth||360;
 const P=[];for(let i=0;i<=mapTotal+1;i++)P.push(mpos(Math.max(1,i)));
 P[0]={x:mapW*.5,y:mapH+40};P[mapTotal+1]={x:mapW*.5,y:mpos(mapTotal).y-STEP*1.2};
 // trail segments (Catmull-Rom → Bézier)
 const seg=i=>{const p0=P[Math.max(0,i-1)],p1=P[i],p2=P[i+1],p3=P[Math.min(P.length-1,i+2)];
  return`M${p1.x} ${p1.y}C${(p1.x+(p2.x-p0.x)/6).toFixed(1)} ${(p1.y+(p2.y-p0.y)/6).toFixed(1)} ${(p2.x-(p3.x-p1.x)/6).toFixed(1)} ${(p2.y-(p3.y-p1.y)/6).toFixed(1)} ${p2.x} ${p2.y}`};
 let all='',done='';for(let i=0;i<=mapTotal;i++){const d=seg(i);all+=d;if(i<level)done+=d}
 // world bands
 const bands=Math.ceil(mapTotal/WORLD);let svg=`<defs>
<linearGradient id="shade" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#000" stop-opacity=".18"/><stop offset=".25" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#fff" stop-opacity=".06"/></linearGradient>
<linearGradient id="cliff" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".12"/><stop offset="1" stop-color="#000" stop-opacity=".35"/></linearGradient>
<linearGradient id="road" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#f3d39c"/><stop offset="1" stop-color="#dcae6c"/></linearGradient>
<radialGradient id="leaf" cx=".35" cy=".3" r=".75"><stop offset="0" stop-color="#7fe07a"/><stop offset=".55" stop-color="#2f9a3c"/><stop offset="1" stop-color="#1b6a28"/></radialGradient>
<radialGradient id="stone" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="#e6ddd2"/><stop offset=".6" stop-color="#a3917f"/><stop offset="1" stop-color="#76665a"/></radialGradient>
<linearGradient id="trunk" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#a97447"/><stop offset="1" stop-color="#6a4221"/></linearGradient>
<linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3aa8f5"/><stop offset="1" stop-color="#bfeaff"/></linearGradient>
<pattern id="candy" width="60" height="60" patternUnits="userSpaceOnUse"><rect width="60" height="60" fill="#ffc2dc"/><rect x="8" y="10" width="9" height="3.5" rx="1.75" fill="#fff" transform="rotate(30 12 11)"/><rect x="38" y="30" width="9" height="3.5" rx="1.75" fill="#1fc8f5" transform="rotate(-25 42 31)"/><rect x="20" y="46" width="9" height="3.5" rx="1.75" fill="#ffd32a" transform="rotate(60 24 47)"/><rect x="46" y="8" width="9" height="3.5" rx="1.75" fill="#2ed573"/></pattern>
<pattern id="sea" width="80" height="80" patternUnits="userSpaceOnUse"><rect width="80" height="80" fill="#1b8fd0"/><path d="M0 20q10-6 20 0t20 0 20 0 20 0" stroke="#3fb0ea" stroke-width="3" fill="none" opacity=".6"/><circle cx="60" cy="56" r="4" fill="none" stroke="#bfefff" stroke-width="1.5" opacity=".7"/><circle cx="14" cy="62" r="2.5" fill="none" stroke="#bfefff" stroke-width="1.2" opacity=".7"/></pattern>
<pattern id="space" width="90" height="90" patternUnits="userSpaceOnUse"><rect width="90" height="90" fill="#24195e"/><circle cx="12" cy="18" r="1.4" fill="#fff"/><circle cx="60" cy="10" r="1" fill="#fff"/><circle cx="40" cy="50" r="1.8" fill="#ffe680"/><circle cx="78" cy="70" r="1.2" fill="#fff"/><circle cx="20" cy="76" r="1" fill="#b9a8ff"/></pattern>
<pattern id="grass" width="48" height="40" patternUnits="userSpaceOnUse"><rect width="48" height="40" fill="#5cbf4f"/><path d="M6 22l2-7 2 7M28 10l2-7 2 7M38 34l2-6 2 6M16 38l2-6 2 6" stroke="#49a83f" stroke-width="2" fill="none" stroke-linecap="round"/><path d="M20 18l2-6 2 6" stroke="#79d46a" stroke-width="2" fill="none" stroke-linecap="round"/></pattern>
<pattern id="sand" width="56" height="56" patternUnits="userSpaceOnUse"><rect width="56" height="56" fill="#f5d98f"/><circle cx="8" cy="10" r="1.6" fill="#e2bd6c"/><circle cx="36" cy="22" r="1.4" fill="#fff0c4"/><circle cx="22" cy="44" r="1.8" fill="#e2bd6c"/><circle cx="48" cy="48" r="1.3" fill="#fff0c4"/></pattern>
</defs><rect width="${mapW}" height="${mapH}" fill="url(#sky)"/>`;
 // sky decor
 const sr=mrand(77);
 svg+=`<g transform="translate(${mapW*.8} 120)"><circle r="56" fill="#ffe066" opacity=".35"/><circle r="38" fill="#ffd43b"/><circle r="30" fill="#ffe680"/></g>`;
 for(let k=0;k<7;k++){const x=sr()*mapW,y=60+sr()*(SKY+STEP*2),s=.6+sr()*.8;svg+=`<g transform="translate(${x.toFixed(0)} ${y.toFixed(0)}) scale(${s.toFixed(2)})" fill="#fff" opacity=".95"><ellipse cx="0" cy="0" rx="46" ry="18"/><circle cx="-16" cy="-10" r="18"/><circle cx="12" cy="-16" r="22"/></g>`}
 for(let k=0;k<4;k++){const x=sr()*mapW,y=80+sr()*SKY;svg+=`<path d="M${x-10} ${y}q5-6 10 0q5-6 10 0" stroke="#2f3542" stroke-width="2.5" fill="none" stroke-linecap="round"/>`}
 // bands from top to bottom so lower waves overlap upper ones
 const pts=[];for(let i=1;i<=mapTotal;i++){pts.push(P[i]);pts.push({x:(P[i].x+P[i+1].x)/2,y:(P[i].y+P[i+1].y)/2})}
 const signs=[];
 for(let k=bands-1;k>=0;k--){
  const B=BIOMES[k%BIOMES.length],yTop=mpos(Math.min(WORLD*k+WORLD,mapTotal)).y-STEP*.55,yBot=k?mpos(WORLD*k+1).y+STEP*.5+30:mapH;
  let d=`M0 ${yBot}V${yTop}`;for(let x=0;x<=mapW+20;x+=20)d+=`L${x} ${(yTop+Math.sin(x/mapW*Math.PI*4+k)*9).toFixed(1)}`;d+=`V${yBot}Z`;
  svg+=`<path d="${d}" fill="url(#${B.pat})"/><path d="${d}" fill="url(#shade)"/>`;
  if(k<bands-1){const U=BIOMES[(k+1)%BIOMES.length],wy=x=>(yTop+Math.sin(x/mapW*Math.PI*4+k)*9).toFixed(1);
   let f=`M0 ${wy(0)}`;for(let x=20;x<=mapW+20;x+=20)f+=`L${x} ${wy(x)}`;for(let x=mapW+20;x>=0;x-=20)f+=`L${x} ${(wy(x)-24).toFixed(1)}`;f+='Z';
   let rim=`M0 ${(wy(0)-24).toFixed(1)}`;for(let x=20;x<=mapW+20;x+=20)rim+=`L${x} ${(wy(x)-24).toFixed(1)}`;
   svg+=`<path d="${f}" fill="${U.face}"/><path d="${f}" fill="url(#cliff)"/><path d="${rim}" stroke="${U.lip}" stroke-width="6" fill="none" stroke-linecap="round"/>`;
   for(let x=10;x<mapW;x+=34)svg+=`<path d="M${x} ${(wy(x)-20).toFixed(1)}v14" stroke="rgba(0,0,0,.15)" stroke-width="3" stroke-linecap="round"/>`}
  const r=mrand(1000+k*97);let placed=0;
  for(let t=0;t<240&&placed<30;t++){const x=r()*mapW,y=yTop+30+r()*(yBot-yTop-60);
   if(pts.some(p=>Math.hypot(p.x-x,p.y-y)<62))continue;placed++;svg+=DECOR[B.pat](Math.round(x),Math.round(y),r)}
  const p1=mpos(WORLD*k+1);signs.push({x:p1.x<mapW/2?Math.min(mapW-60,p1.x+110):Math.max(60,p1.x-110),y:p1.y+10,n:B.n});
 }
 // the trail
 svg+=`<path d="${all}" stroke="rgba(0,0,0,.22)" stroke-width="44" fill="none" stroke-linecap="round" transform="translate(4 16)"/>
<path d="${all}" stroke="#6e4521" stroke-width="40" fill="none" stroke-linecap="round" transform="translate(0 11)"/>
<path d="${all}" stroke="#8b5a2c" stroke-width="40" fill="none" stroke-linecap="round" transform="translate(0 6)"/>
<path d="${all}" stroke="#b98447" stroke-width="40" fill="none" stroke-linecap="round"/>
<path d="${all}" stroke="url(#road)" stroke-width="31" fill="none" stroke-linecap="round"/>
<path d="${all}" stroke="#fbe3b4" stroke-width="6" fill="none" stroke-linecap="round" opacity=".55" transform="translate(-6 -3)"/>
<path d="${all}" stroke="#d6a866" stroke-width="3" fill="none" stroke-dasharray="3 22" stroke-linecap="round"/>
<path d="${done}" stroke="#ffe9a8" stroke-width="16" fill="none" stroke-linecap="round" opacity=".9"/>
<path class="ants" d="${done}" stroke="#2f3542" stroke-width="6" fill="none" stroke-linecap="round" stroke-dasharray="0.1 16"/>`;
 const sv=$('world');sv.setAttribute('viewBox',`0 0 ${mapW} ${mapH}`);sv.innerHTML=svg;
 wrap.querySelectorAll('.lv,.me,.sign').forEach(e=>e.remove());
 let h=signs.map(s=>`<div class="sign" style="left:${s.x}px;top:${s.y}px"><span>${t(s.n)}</span><i></i></div>`).join('');
 for(let i=1;i<=mapTotal;i++){const p=mpos(i),c=stars[i]?'done':openLevel(i)?'cur':'lock';
  h+=`<button class="lv ${c} ${i%10===0?'special':''}" style="left:${p.x}px;top:${p.y}px" data-lv="${i}" ${!openLevel(i)?'disabled aria-label="'+t('locked',i)+'"':'aria-label="'+t('level',i)+'"'}>${i}${stars[i]?`<span class="st">${[1,2,3].map(k=>`<i${k>(stars[i]||1)?' class="o"':''}></i>`).join('')}</span>`:''}</button>`}
 const cp=mpos(Math.min(level,ALL));h+=hero('idle','me').replace('class="hero me"',`class="hero me" style="left:${cp.x}px;top:${cp.y-110}px"`);
 wrap.insertAdjacentHTML('beforeend',h);
 $('lobbyHero').innerHTML=hero('idle',reduced?'':'jump');setCoins(coins);const pb=$('playBtn');pb.innerHTML=level>ALL?'🏆':PLAY+' '+(family.school?'Practice':'Play')+' '+level;pb.setAttribute('aria-label',level>ALL?t('allDone'):t('playLv',level));
 const cb=$('chestBtn');cb.textContent=Math.min(keys,3)+'/3';cb.classList.toggle('full',keys>=3);$('heroBtn').innerHTML=hero('idle');
 if(keep)sc.scrollTop=sc.scrollHeight-fromBot;
}
function openMap(){mode='story';if(S)S.state='map';paused=false;hide();$('map').classList.remove('hide');drawMap();dailyDot();
 const sc=$('mapScroll');sc.scrollTop=mpos(Math.min(level,ALL)).y-sc.clientHeight*.6}
function play(n,type='story'){if(type==='story'&&!openLevel(n))return;mode=family.school?'trial':type;hide();$('map').classList.add('hide');build(n)}
$('trail').addEventListener('click',e=>{const b=e.target.closest('.lv');if(b&&!b.disabled)play(+b.dataset.lv)});
$('playBtn').onclick=()=>play(Math.min(level,ALL));

function lobbyView(home){
 $('map').classList.toggle('lobby',home)
 $('worlds').textContent=home?'Map':'Home'
 if(!home)openMap()
}
$('worlds').onclick=()=>lobbyView(!$('map').classList.contains('lobby'))
