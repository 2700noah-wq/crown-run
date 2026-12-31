/* Crown Run: original soundtrack and audio cues. No autoplay before interaction. */
(function(){
  const files={heart:'heart',jump:'jump',slide:'slide',lane:'lane',power:'power',hit:'hit',click:'click',portal:'portal',gateFire:'gate-fire',gateGuard:'gate-guard',kingVoice:'king-voice'};
  const clips={}; const sceneClips=['gateGuard','kingVoice','gateFire'], suspended=new Set(); let musicOn=true, effectsOn=true, mode='menu', unlocked=false, track=null;
  try {const p=JSON.parse(localStorage.getItem('crown-run-audio')||'{}');musicOn=p.music!==false;effectsOn=p.effects!==false}catch{}
  function sync(){if(!track)return;track.volume=mode==='run'?.38:mode==='gateScene'?.10:.23;if(musicOn&&unlocked&&!document.hidden&&mode!=='pause')track.play().catch(()=>{});else track.pause()}
  function unlock(){if(unlocked)return;unlocked=true;track=new Audio('assets/audio/adventure.mp3');track.loop=true;track.preload='auto';for(const [id,file] of Object.entries(files)){clips[id]={next:0,pool:Array.from({length:id==='heart'||id==='power'?3:1},()=>{const a=new Audio('assets/audio/'+file+'.mp3');a.preload='auto';return a})}}sync()}
  function play(id){if(!effectsOn||!unlocked||document.hidden||!clips[id])return;const clip=clips[id],a=clip.pool[clip.next++%clip.pool.length];a.volume=id==='heart'?.075:id==='lane'?.22:id==='click'?.32:id==='gateFire'?.65:(id==='gateGuard'||id==='kingVoice')?.92:.60;try{a.currentTime=0;a.play().catch(()=>{})}catch{}}
  function stop(id){for(const a of clips[id]?.pool||[]){suspended.delete(a);try{a.pause();a.currentTime=0}catch{}}}
  function stopSpeech(){stop('gateGuard');stop('kingVoice')}
  function stopScene(){for(const id of sceneClips)stop(id)}
  function suspendScene(){for(const id of sceneClips)for(const a of clips[id]?.pool||[]){if(!a.paused&&!a.ended){suspended.add(a);a.pause()}}}
  function resumeScene(){for(const a of suspended){if(mode==='gateScene'&&effectsOn&&!document.hidden)a.play().catch(()=>{});}suspended.clear()}
  function setMode(m){if(m===mode)return;if(mode==='gateScene'&&m!=='gateScene')stopScene();mode=m;sync()}
  function updateButtons(){for(const b of document.querySelectorAll('[data-audio]')){const on=b.dataset.audio==='music'?musicOn:effectsOn;b.setAttribute('aria-pressed',String(on));b.textContent=(b.dataset.audio==='music'?'Musik':'Sounds')+': '+(on?'An':'Aus')}}
  function toggle(kind){unlock();if(kind==='music')musicOn=!musicOn;else {effectsOn=!effectsOn;if(!effectsOn){stopScene()}}try{localStorage.setItem('crown-run-audio',JSON.stringify({music:musicOn,effects:effectsOn}))}catch{}updateButtons();sync();play('click')}
  document.addEventListener('pointerdown',unlock,{once:true});document.addEventListener('keydown',unlock,{once:true});document.addEventListener('visibilitychange',()=>{sync();if(document.hidden)suspendScene();else resumeScene()});
  document.querySelectorAll('[data-audio]').forEach(b=>b.addEventListener('click',()=>toggle(b.dataset.audio)));updateButtons();
  window.CrownAudio={unlock,play,setMode,stopSpeech,stop};
})();
