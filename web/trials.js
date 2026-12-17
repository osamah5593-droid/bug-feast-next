// Practice is available on a fresh save and does not advance the campaign.
const trials=[
 [10,'Honey hive','Eat the hive for an extra slot'],
 [21,'Hidden colours','Reveal each box at the front'],
 [25,'Key hunt','Clear the key to unlock a box'],
 [41,'Linked pair','Keep two slots free'],
 [46,'Split colours','One box switches colours'],
 [61,'Deep freeze','Clear two boxes to melt ice'],
 [65,'Armour','Break hard pixels in two hits'],
 [100,'Final feast','Combine five special rules']
]
function showTrials(){
 show('<div class="trials"><div class="trialTitle"><strong>Try new stages</strong><button id="leave" aria-label="Back to map">×</button></div><p>Practice freely. Your story progress stays safe.</p>'+
 trials.map(([n,name,rule])=>'<button class="trial" data-trial="'+n+'"><canvas width="'+LEVELS[n-1].N+'" height="'+LEVELS[n-1].N+'"></canvas><span><b>'+name+'</b><small>'+rule+'</small></span><em>'+n+'</em></button>').join('')+'</div>')
 $('panel').scrollTop=0
 $('leave').onclick=hide
 document.querySelectorAll('[data-trial]').forEach(el=>{
  const n=Number(el.dataset.trial),l=LEVELS[n-1],ctx=el.querySelector('canvas').getContext('2d')
  Feast.decode(l.g,l.N).forEach((v,i)=>{ctx.fillStyle=PAL[v];ctx.fillRect(i%l.N,i/l.N|0,1,1)})
  el.onclick=()=>play(n,'trial')
 })
}
$('tryStages').onclick=showTrials
