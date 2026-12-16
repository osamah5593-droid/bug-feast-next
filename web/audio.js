/* ---------- sound ---------- */
let ac=null;
function audio(){try{ac??=new (window.AudioContext||window.webkitAudioContext)();if(ac.state=='suspended')ac.resume()}catch(e){}return ac}
// gentle looping tune: pentatonic melody over a slow bass
const MEL=[72,null,76,79,null,76,74,null, 72,null,69,72,null,74,76,null, 79,null,81,79,null,76,74,null, 72,74,76,null,74,null,72,null];
const BASS=[48,45,41,43,48,45,41,43];
let mT=0,mI=0,mTimer=0,mGain=null;
function note(m,t,d,v,type){const o=ac.createOscillator(),g=ac.createGain();o.type=type;o.frequency.value=440*2**((m-69)/12);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+.03);g.gain.exponentialRampToValueAtTime(.0001,t+d);o.connect(g).connect(mGain);o.start(t);o.stop(t+d+.05)}
function sched(){if(!mGain)return;while(mT<ac.currentTime+.5){const m=MEL[mI%32];if(m)note(m,mT,.7,.03,'sine');if(mI%4==0)note(BASS[(mI/4|0)%8],mT,1.3,.045,'triangle');mT+=.3;mI++}}
function musicOn(){if(!opt.music||mTimer||!audio())return;mGain=ac.createGain();mGain.gain.value=1;mGain.connect(ac.destination);mT=ac.currentTime+.1;mTimer=setInterval(sched,120);sched()}
function musicOff(){clearInterval(mTimer);mTimer=0;if(mGain){const g=mGain;g.gain.setTargetAtTime(0,ac.currentTime,.08);setTimeout(()=>g.disconnect(),600);mGain=null}}
addEventListener('pointerdown',()=>{audio();musicOn()},{once:true});
document.addEventListener('visibilitychange',()=>{if(!ac)return;document.hidden?ac.suspend():ac.resume()});
function beep(f,d){if(!opt.sfx)return;try{audio();const o=ac.createOscillator(),g=ac.createGain();o.type='triangle';o.frequency.value=f;g.gain.setValueAtTime(.06,ac.currentTime);g.gain.exponentialRampToValueAtTime(.0001,ac.currentTime+d);o.connect(g).connect(ac.destination);o.start();o.stop(ac.currentTime+d)}catch(e){}}

function buzz(){
 if(!opt.sfx||reduced)return
 if(window.webkit?.messageHandlers?.haptic)window.webkit.messageHandlers.haptic.postMessage('tap')
 else navigator.vibrate?.(12)
}
