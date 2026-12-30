/* Crown Run: original soundtrack and audio cues. No autoplay before interaction. */
(function(){
  const files={heart:'heart',jump:'jump',slide:'slide',lane:'lane',power:'power',hit:'hit',click:'click',portal:'portal'};
  const clips={}; let musicOn=true, effectsOn=true, mode='menu', unlocked=false, track=null;
  try {const p=JSON.parse(localStorage.getItem('crown-run-audio')||'{}');musicOn=p.music!==false;effectsOn=p.effects!==false}catch{}
  function sync(){if(!track)return;track.volume=mode==='run'?.38:.23;if(musicOn&&unlocked&&!document.hidden&&mode!=='pause')track.play().catch(()=>{});else track.pause()}
  function unlock(){if(unlocked)return;unlocked=true;track=new Audio('assets/audio/adventure.mp3');track.loop=true;track.preload='auto';for(const [id,file] of Object.entries(files)){clips[id]={next:0,pool:Array.from({length:id==='heart'||id==='power'?3:1},()=>{const a=new Audio('assets/audio/'+file+'.mp3');a.preload='auto';return a})}}sync()}
  function play(id){if(!effectsOn||!unlocked||document.hidden||!clips[id])return;const clip=clips[id],a=clip.pool[clip.next++%clip.pool.length];a.volume=id==='heart'?.19:id==='lane'?.22:id==='click'?.32:.60;try{a.currentTime=0;a.play().catch(()=>{})}catch{}}
  function setMode(m){if(m===mode)return;mode=m;sync()}
  function updateButtons(){for(const b of document.querySelectorAll('[data-audio]')){const on=b.dataset.audio==='music'?musicOn:effectsOn;b.setAttribute('aria-pressed',String(on));b.textContent=(b.dataset.audio==='music'?'Musik':'Sounds')+': '+(on?'An':'Aus')}}
  function toggle(kind){unlock();if(kind==='music')musicOn=!musicOn;else effectsOn=!effectsOn;try{localStorage.setItem('crown-run-audio',JSON.stringify({music:musicOn,effects:effectsOn}))}catch{}updateButtons();sync();play('click')}
  document.addEventListener('pointerdown',unlock,{once:true});document.addEventListener('keydown',unlock,{once:true});document.addEventListener('visibilitychange',sync);
  document.querySelectorAll('[data-audio]').forEach(b=>b.addEventListener('click',()=>toggle(b.dataset.audio)));updateButtons();
  window.CrownAudio={unlock,play,setMode};
})();
