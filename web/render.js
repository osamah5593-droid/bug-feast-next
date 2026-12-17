/* ---------- hero ---------- */
const HCOL={cap:'#28c4ae',nova:'#5647c9',peach:'#ff8869',lilac:'#c57de6',jade:'#13aa96',aurora:'#8a5aff',classic:'#ff4757',bee:'#ffd32a',star:'#3b5bfd',ninja:'#2ed573',crown:'#ff9f1a'};let hid=0;
function hero(mood='idle',cls='',sk=skin){const col=HCOL[sk]||HCOL.classic,k='#2f3542',id='hc'+(++hid);let eyes,mouth,deco='',top='';
 if(mood=='happy'){eyes=`<path d="M30 52q8-10 16 0M54 52q8-10 16 0" stroke="${k}" stroke-width="4.5" fill="none" stroke-linecap="round"/>`;mouth=`<path d="M37 61q13 20 26 0z" fill="${k}" stroke="${k}" stroke-width="2" stroke-linejoin="round"/><path d="M44 69q6 4 12 0" stroke="#ff7a8a" stroke-width="4" stroke-linecap="round"/>`}
 else if(mood=='sad'){eyes=`<circle cx="38" cy="50" r="10" fill="#fff" stroke="${k}" stroke-width="3"/><circle cx="62" cy="50" r="10" fill="#fff" stroke="${k}" stroke-width="3"/><circle cx="38" cy="52" r="3.6" fill="${k}"/><circle cx="62" cy="52" r="3.6" fill="${k}"/><path d="M28 35l12 3M72 35l-12 3" stroke="${k}" stroke-width="3.5" stroke-linecap="round"/>`;mouth=`<ellipse cx="50" cy="70" rx="5.5" ry="7" fill="${k}"/>`}
 else{eyes=`<g class="eye"><circle cx="38" cy="50" r="8.5" fill="#fff" stroke="${k}" stroke-width="3"/><circle cx="62" cy="50" r="8.5" fill="#fff" stroke="${k}" stroke-width="3"/><circle cx="39.5" cy="51" r="4.6" fill="${k}"/><circle cx="63.5" cy="51" r="4.6" fill="${k}"/><circle cx="41" cy="49" r="1.7" fill="#fff"/><circle cx="65" cy="49" r="1.7" fill="#fff"/></g>`;mouth=`<path d="M42 64q8 8 16 0" stroke="${k}" stroke-width="4" fill="none" stroke-linecap="round"/>`}
 const clip=`<clipPath id="${id}"><ellipse cx="50" cy="60" rx="31" ry="33"/></clipPath>`;
 if(sk=='classic')deco=`<g fill="${k}" opacity=".6"><circle cx="30" cy="79" r="5"/><circle cx="70" cy="79" r="5"/><circle cx="50" cy="87" r="4.5"/></g>`;
 if(sk=='bee'||sk=='jade')deco=`${clip}<g clip-path="url(#${id})" fill="${k}" opacity=".85"><rect x="0" y="75" width="100" height="6"/><rect x="0" y="86" width="100" height="6"/></g>`;
 if(['star','aurora','nova','peach','lilac'].includes(sk))deco=`<g fill="#fff">${[[28,79,5],[72,80,5],[50,88,4]].map(([x,y,r])=>`<path d="${spath(x,y,r,r*.45)}"/>`).join('')}</g>`;
 if(sk=='ninja')deco=`${clip}<rect x="0" y="33" width="100" height="9" fill="#ff4757" clip-path="url(#${id})"/><path d="M80 36l14-5M80 39l13 4" stroke="#ff4757" stroke-width="4" stroke-linecap="round"/>`;
 if(sk==='cap')top='<path d="M26 31Q42 4 72 21L73 31Z" fill="#315aff" stroke="#283055" stroke-width="3"/><rect x="17" y="29" width="54" height="7" rx="3" fill="#ffcb43"/>'
 if(sk==='nova')top='<path d="M50 9L56 22L70 23L59 32L62 45L50 38L38 45L41 32L30 23L44 22Z" fill="#ffca3f" stroke="#503786" stroke-width="3"/>'
 if(sk=='crown')top=`<path d="M36 30V16l7 7 7-11 7 11 7-7v14z" fill="#ffd43b" stroke="#b07d00" stroke-width="2.5" stroke-linejoin="round"/><circle cx="50" cy="22" r="2.4" fill="#ff4757"/>`;
 return`<svg class="hero ${cls}" viewBox="0 0 100 100" aria-hidden="true"><ellipse cx="50" cy="95" rx="26" ry="4.5" fill="rgba(0,0,0,.2)"/>
<g stroke="${k}" stroke-width="4" stroke-linecap="round" fill="none"><path d="M21 62l-10-5M21 75l-11 3M79 62l10-5M79 75l11 3M40 29q-5-15-15-17M60 29q5-15 15-17M38 90l-4 5M62 90l4 5"/></g>
<circle cx="24" cy="12" r="5.5" fill="${col}" stroke="${k}" stroke-width="3"/><circle cx="76" cy="12" r="5.5" fill="${col}" stroke="${k}" stroke-width="3"/>
<ellipse cx="50" cy="60" rx="31" ry="33" fill="${col}" stroke="${k}" stroke-width="4"/>${deco}
<ellipse cx="35" cy="37" rx="9" ry="5" fill="#fff" opacity=".45" transform="rotate(-25 35 37)"/>
<circle cx="27" cy="63" r="5" fill="#ff7a9a" opacity=".6"/><circle cx="73" cy="63" r="5" fill="#ff7a9a" opacity=".6"/>${eyes}${mouth}${top}</svg>`}
function spath(x,y,R,r){const p=[];for(let k=0;k<10;k++){const a=k*Math.PI/5-Math.PI/2,d=k%2?r:R;p.push((x+Math.cos(a)*d).toFixed(1)+' '+(y+Math.sin(a)*d).toFixed(1))}return'M'+p.join('L')+'z'}
function sparks(x,y,n,cols){for(let k=0;k<n;k++){const a=rnd()*7,v=120+rnd()*220;S.crumbs.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v-120,l:.7+rnd()*.4,c:cols[k%cols.length],r:rnd()*6,s:4+rnd()*4,st:1})}}

/* ---------- canvas ---------- */
let W=0,H=0,cell=0,ox=0,oy=0,bw=0,holeX=0,holeY=0,dpr=1,cloth=null;
let pixelLayer
const FRAME=14,HOLE=74;
function resize(){
 if(!S.N)return;
 const st=$('stage');const aw=st.clientWidth-24,ah=st.clientHeight;
 W=Math.max(180,Math.min(aw,ah-HOLE));H=W+HOLE;dpr=Math.min(devicePixelRatio||1,3);
 cv.width=W*dpr;cv.height=H*dpr;cv.style.width=W+'px';cv.style.height=H+'px';
 bw=W-FRAME*2-8;cell=bw/S.N;ox=FRAME+4;oy=FRAME+4;holeX=W/2;holeY=W+HOLE*.52;
 // picnic cloth revealed under eaten pixels
 cloth=document.createElement('canvas');cloth.width=Math.ceil(bw*dpr);cloth.height=Math.ceil(bw*dpr);
 const c=cloth.getContext('2d');c.scale(dpr,dpr);c.fillStyle='#fff6ea';c.fillRect(0,0,bw,bw);
 const s=Math.max(10,bw/10);c.fillStyle='rgba(255,80,110,.28)';
 for(let k=0;k<bw;k+=s*2){c.fillRect(k,0,s,bw);c.fillRect(0,k,bw,s)}
 paintPixels()
}
function erasePixel(i){
 const c=pixelLayer.getContext('2d'),d=pixelLayer.width/S.N
 const x=i%S.N,y=i/S.N|0
 c.clearRect(Math.round(x*d),Math.round(y*d),Math.round((x+1)*d)-Math.round(x*d),Math.round((y+1)*d)-Math.round(y*d))
}
function paintPixels(){
 pixelLayer=document.createElement('canvas')
 const N=S.N,g=S.grid,c=pixelLayer.getContext('2d')
 pixelLayer.width=pixelLayer.height=Math.ceil(bw*dpr)
 c.save()
 c.scale(pixelLayer.width/bw,pixelLayer.height/bw)
 // pixels as glossy blocks
 const gap=cell>9?1.2:cell>5?.6:.3,hl=Math.max(1,cell*.2),sh=Math.max(1,cell*.18);
 for(let i=0;i<N*N;i++){const v=g[i];if(v<0)continue;const x=(i%N)*cell+gap/2,y=(i/N|0)*cell+gap/2,s=cell-gap;
  c.fillStyle=PAL[v];
  if(cell>8){c.beginPath();c.roundRect?c.roundRect(x,y,s,s,s*.24):c.rect(x,y,s,s);c.fill();
   c.fillStyle='rgba(0,0,0,.16)';c.fillRect(x+s*.15,y+s*.8,s*.7,s*.14);c.fillStyle='rgba(255,255,255,.45)';c.fillRect(x+s*.18,y+s*.1,s*.5,s*.16);c.fillStyle='rgba(255,255,255,.8)';c.fillRect(x+s*.16,y+s*.3,s*.14,s*.14);continue}
  c.fillRect(x,y,s,s);
  if(cell>3.5){c.fillStyle='rgba(255,255,255,.35)';c.fillRect(x,y,s,hl);c.fillStyle='rgba(0,0,0,.18)';c.fillRect(x,y+s-sh,s,sh);
   if(cell>9){c.fillStyle='rgba(255,255,255,.55)';c.fillRect(x+s*.18,y+s*.3,s*.16,s*.16)}}
 }
 c.restore()
}
const ro=new ResizeObserver(()=>{resize();if(!$('map').classList.contains('hide'))drawMap(true)});ro.observe($('stage'));
function crumbsStep(dt){if(S.shk>0)S.shk-=dt;for(const c of S.crumbs){c.x+=c.vx*dt;c.y+=c.vy*dt;c.vy+=(c.pop?0:c.dust?40:300)*dt;if(c.dust){c.vx*=.95;c.s+=dt*8}c.l-=dt;c.r+=dt*8}S.crumbs=S.crumbs.filter(c=>c.l>0)}

function rr(c,x,y,w,h,r){c.beginPath();if(c.roundRect)c.roundRect(x,y,w,h,r);else c.rect(x,y,w,h)}
function draw(){
 const c=ctx;c.setTransform(dpr,0,0,dpr,0,0);c.clearRect(0,0,W,H);if(S.shk>0){const m=S.shk*24;c.translate((Math.random()-.5)*m,(Math.random()-.5)*m)}
 if(!S.N)return;
 const N=S.N,g=S.grid;
 // anthill mound
 const mg=c.createRadialGradient(holeX,holeY-10,4,holeX,holeY,W*.3);mg.addColorStop(0,'#c58a55');mg.addColorStop(1,'#8f5a32');
 c.fillStyle='rgba(0,0,0,.18)';c.beginPath();c.ellipse(holeX,holeY+18,W*.3,16,0,0,7);c.fill();
 c.fillStyle=mg;c.beginPath();c.ellipse(holeX,holeY+6,W*.28,30,0,Math.PI,0);c.ellipse(holeX,holeY+6,W*.28,14,0,0,Math.PI);c.fill();
 c.fillStyle='#6e4225';for(let k=0;k<14;k++){const a=k*2.4,r=(k%5+2)/7;c.beginPath();c.arc(holeX+Math.cos(a)*W*.24*r,holeY+Math.sin(a)*12*r-4,1.8,0,7);c.fill()}
 c.fillStyle='#3a2212';c.beginPath();c.ellipse(holeX,holeY,30,11,0,0,7);c.fill();
 c.fillStyle='#1b0f07';c.beginPath();c.ellipse(holeX,holeY+2,22,7,0,0,7);c.fill();
 // wooden frame
 c.fillStyle='rgba(0,0,0,.22)';rr(c,4,10,W-8,W-4,22);c.fill();
 const F=(FRAMES.find(f=>f[0]==frame)||FRAMES[0])[3];const wg=c.createLinearGradient(0,0,0,W);wg.addColorStop(0,F[0]);wg.addColorStop(1,F[1]);
 c.fillStyle=wg;rr(c,0,0,W,W,22);c.fill();
 c.strokeStyle=F[2];c.lineWidth=3;rr(c,1.5,1.5,W-3,W-3,21);c.stroke();
 c.strokeStyle=F[2];c.globalAlpha=.3;c.lineWidth=1.5;
 for(let k=0;k<5;k++){const y=4+k*2.6;c.beginPath();c.moveTo(20,y);c.quadraticCurveTo(W/2,y+3,W-20,y);c.stroke();c.beginPath();c.moveTo(20,W-y);c.quadraticCurveTo(W/2,W-y-3,W-20,W-y);c.stroke()}
 c.globalAlpha=1;c.fillStyle=F[3];for(const[x,y]of[[9,9],[W-9,9],[9,W-9],[W-9,W-9]]){c.beginPath();c.arc(x,y,3.5,0,7);c.fill()}
 c.fillStyle=F[2];rr(c,ox-4,oy-4,bw+8,bw+8,8);c.fill();
 c.drawImage(cloth,ox,oy,bw,bw);
 c.drawImage(pixelLayer,ox,oy,bw,bw);
 c.strokeStyle='rgba(0,0,0,.25)';c.lineWidth=2;c.strokeRect(ox-1,oy-1,bw+2,bw+2);
 for(const k of S.crumbs){c.save();c.globalAlpha=Math.max(0,Math.min(1,k.l*2));c.translate(k.x,k.y);c.rotate(k.r);c.fillStyle=k.c;
  if(k.pop){const f=k.l/.22,z=k.s*(1+(1-f)*.6);c.globalAlpha=f;c.fillRect(-z,-z,z*2,z*2);c.fillStyle='rgba(255,255,255,.7)';c.fillRect(-z,-z,z*2,z*.5)}
  else if(k.st){c.fill(new Path2D(spath(0,0,k.s,k.s*.45)))}else if(k.dust){c.beginPath();c.arc(0,0,k.s,0,7);c.fill()}else c.fillRect(-k.s,-k.s,k.s*2,k.s*2);c.restore()}
 if(S.state!=='map')drawMarkers(c)
 const sz=Math.max(4.8,Math.min(10,cell*.68));
 for(const b of S.bugs){
   bug(c,ox+(b.x-18)*bw/330,holeY+(b.y-404.48)*bw/330+(oy+386.48*bw/330-holeY)*Math.max(0,Math.min(1,(404.48-b.y)/40)),b.a,sz,PAL[b.c],b.w,b.queen?'crown':skin)
 }
}
function bug(c,x,y,a,s,col,w,sk=skin){
 c.save();c.translate(x,y);c.rotate(a+Math.PI/2);
 c.fillStyle='rgba(36,15,49,.20)';c.beginPath();c.ellipse(1,2,s*.84,s*1.12,0,0,7);c.fill()
 c.fillStyle='rgba(228,252,255,.68)'
 for(const side of [-1,1]){c.beginPath();c.ellipse(side*s*.65,0,s*.38,s*(.64+Math.sin(w)*.24),side*.6,0,7);c.fill()}
 const ink='#2f3542';c.strokeStyle=ink;c.lineWidth=Math.max(1,s*.17);c.lineCap='round';const l=Math.sin(w)*s*.28;
 c.beginPath();for(const k of[-1,0,1]){c.moveTo(-s*.5,k*s*.42);c.lineTo(-s*1.08,k*s*.42+l*(k?1:-1));c.moveTo(s*.5,k*s*.42);c.lineTo(s*1.08,k*s*.42-l*(k?1:-1))}
 c.moveTo(-s*.2,-s*1.1);c.lineTo(-s*.45,-s*1.5);c.moveTo(s*.2,-s*1.1);c.lineTo(s*.45,-s*1.5);c.stroke();
 c.fillStyle=ink;c.beginPath();c.arc(0,-s*.9,s*.42,0,7);c.fill();
 c.fillStyle=col;c.beginPath();c.ellipse(0,s*.1,s*.66,s*.84,0,0,7);c.fill();c.stroke();
 c.beginPath();c.moveTo(0,-s*.72);c.lineTo(0,s*.94);c.stroke();
 if(sk=='bee'||sk=='jade'){c.save();c.beginPath();c.ellipse(0,s*.1,s*.66,s*.84,0,0,7);c.clip();c.fillStyle='rgba(30,30,40,.8)';c.fillRect(-s,-s*.2,s*2,s*.22);c.fillRect(-s,s*.3,s*2,s*.22);c.restore()}
 else if(['star','aurora','nova','peach','lilac'].includes(sk)){c.fillStyle='#fff';for(const[px,py]of[[-.3,.2],[.28,-.1],[.25,.45],[-.2,-.35]]){c.beginPath();c.arc(s*px,s*py,s*.1,0,7);c.fill()}}
 else if(s>6&&sk=='classic'){c.fillStyle='rgba(0,0,0,.45)';c.beginPath();c.arc(-s*.3,s*.25,s*.13,0,7);c.arc(s*.3,s*.05,s*.13,0,7);c.fill()}
 if(sk=='ninja'){c.fillStyle='#ff4757';c.fillRect(-s*.45,-s*1.02,s*.9,s*.2);c.fillRect(s*.3,-s*1.02,s*.4,s*.12);c.fillStyle='#fff';c.fillRect(-s*.25,-s*1.0,s*.14,s*.08);c.fillRect(s*.1,-s*1.0,s*.14,s*.08)}
 if(sk=='crown'){c.fillStyle='#ffd43b';c.beginPath();c.moveTo(-s*.38,-s*1.05);c.lineTo(-s*.38,-s*1.45);c.lineTo(-s*.15,-s*1.25);c.lineTo(0,-s*1.55);c.lineTo(s*.15,-s*1.25);c.lineTo(s*.38,-s*1.45);c.lineTo(s*.38,-s*1.05);c.fill()}
 c.fillStyle='rgba(255,255,255,.75)';c.beginPath();c.ellipse(-s*.3,-s*.25,s*.12,s*.2,-.4,0,7);c.fill();
 c.restore();
}
