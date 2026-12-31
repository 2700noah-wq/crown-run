/* Crown Run 1.3 — animated cinematic, independent clock; gameplay is frozen. */
const gateSceneDuration=9.6;
let gateScene=null,gateBackdrop=null,gateGuardArt=null,gateLastCaption='';
const gateGuardLine='Halt! Niemand darf hier hinein!';
const gateHeroLine='Feuerball!';
const gateEase=(x)=>{x=Math.max(0,Math.min(1,x));return x*x*(3-2*x)};
const gateMix=(a,b,t)=>a+(b-a)*t;
function gateFrames(t,dragon){
 const charge=gateEase((t-3.72)/.66),release=gateEase((t-4.45)/.19),hit=dragon?4.95:5.16;
 return {t,charge:charge*(1-gateEase((t-(dragon?6.28:5.16))/(dragon?.55:1.04))),release,hit,burn:gateEase((t-hit)/2.30),flame:gateEase((t-hit)/.23)*(1-gateEase((t-7.35)/1.20)),approach:gateEase((t-7.65)/1.48),fade:Math.max(1-gateEase(t/.42),gateEase((t-9.03)/.57)),guard:gateEase((t-1.25)/.35)*(1-gateEase((t-3.25)/.4)),dragon};
}
function preloadGateBackdrop(){if(!gateBackdrop&&typeof Image!=='undefined'){gateBackdrop=new Image();gateBackdrop.src='assets/castle-gate.webp';gateGuardArt=new Image();gateGuardArt.src='assets/castle-guard.webp'}}
function clearGateScene(){if(gateScene){window.CrownAudio?.stopSpeech?.();window.CrownAudio?.stop?.('gateFire')}gateScene=null;gateLastCaption='';$('gateScene').classList.add('hidden')}
function beginGateScene(demo=false,kind='gate',finalEncounter=false){
 if(gateScene)return;preloadGateBackdrop();preloadCinematicArt();if(kind==='king')preloadKingArt();
 gateScene={elapsed:0,demo,kind,finalEncounter:kind==='king'&&(finalEncounter||(!demo&&stage===6)),oldStage:stage,character:save.selected,cues:new Set()};
 $('gateScene').setAttribute?.('aria-label',kind==='king'?'König-Zwischensequenz':'Schlosstor-Zwischensequenz');$('gateCanvas').setAttribute?.('aria-label',kind==='king'?'Animierte Thronsaal-Szene':'Animierte Schlosstor-Szene');
 gateLastCaption='';touch=null;clearJourney();mode='gateScene';
 $('menu').classList.add('hidden');$('hud').classList.add('hidden');$('overlay').classList.add('hidden');
 $('gateScene').classList.remove('hidden');$('gateDialogue').classList.add('hidden');$('gateSubtitle').textContent='';$('gateSpeaker').textContent='';
 renderGateScene();
}
function finishGateScene(){
 if(!gateScene)return;const s=gateScene;clearGateScene();
 if(s.demo){mode='menu';$('menu').classList.remove('hidden');showPage('updates');return}
 if(stage===s.oldStage){advance();jump=slide=0;mode='run';$('hud').classList.remove('hidden');if(s.kind==='king'){const story=journeyStories[s.oldStage];arriveJourney(zones[stage].name,story[0],story[1])}else arriveJourney('Schloss','Das Tor ist niedergebrannt.','fire');refreshHud(true)}
}
function gateCue(id,callback){if(gateScene&&!gateScene.cues.has(id)){gateScene.cues.add(id);callback()}}
function updateGateScene(dt){
 if(!gateScene||document.hidden)return;
 const duration=gateScene.kind==='king'?kingSceneDuration(gateScene.finalEncounter):gateSceneDuration;
 gateScene.elapsed=Math.min(duration,gateScene.elapsed+dt);
 const t=gateScene.elapsed,dragon=gateScene.character==='dragos';
 let caption;
 if(gateScene.kind==='king'){caption=kingCues(gateScene,t)}else{
 if(t>=1.3)gateCue('guard',()=>sound('gateGuard'));
 if(t>=3.90&&!dragon)gateCue('hero',()=>{}); // The spell remains captioned; no synthetic device voice.
 if(t>=4.66)gateCue('attack',()=>sound('power'));
 if(t>=(dragon?4.95:5.16))gateCue('impact',()=>sound('gateFire'));
 
 caption=t>=1.3&&t<3.92?['Wache',gateGuardLine]:t>=3.92&&t<4.90&&!dragon?[(chars.find(c=>c[0]===gateScene.character)||[])[1]||'Spieler',gateHeroLine]:['',''];
 }
 const [speaker,line]=caption;
 const key=speaker+'|'+line;if(key!==gateLastCaption){gateLastCaption=key;$('gateSpeaker').textContent=speaker;$('gateSubtitle').textContent=line;$('gateDialogue').classList.toggle('hidden',!line)}
 if(t>=duration)finishGateScene();
}
// Deliberate shot changes instead of flying the camera across the entire scene.
// Gentle movement within each shot; cuts land before the next character acts.
function gateCamera(t,portrait){
 const shot=(a,b,q)=>({x:gateMix(a.x,b.x,q),y:gateMix(a.y,b.y,q),z:gateMix(a.z,b.z,q)});
 if(t<1.10)return shot({x:800,y:450,z:portrait?1.12:1.04},{x:800,y:451,z:portrait?1.18:1.08},gateEase(t/1.1));
 if(t<3.54)return shot({x:790,y:287,z:portrait?2.45:2.25},{x:790,y:285,z:portrait?2.61:2.39},gateEase((t-1.10)/2.44));
 if(t<4.64)return shot({x:625,y:637,z:portrait?1.56:1.55},{x:650,y:630,z:portrait?1.64:1.61},gateEase((t-3.54)/1.10));
 if(t<7.45)return shot({x:portrait?748:780,y:580,z:portrait?1.27:1.15},{x:800,y:590,z:portrait?1.37:1.21},gateEase((t-4.64)/2.81));
 return shot({x:800,y:590,z:portrait?1.37:1.21},{x:800,y:565,z:portrait?1.49:1.32},gateEase((t-7.45)/2.15));
}
function gateRandom(n){return Math.sin(n*127.1+311.7)*43758.5453-Math.floor(Math.sin(n*127.1+311.7)*43758.5453)}
function gatePath(c){c.beginPath();c.moveTo(655,725);c.lineTo(655,548);c.bezierCurveTo(665,483,731,442,800,429);c.bezierCurveTo(869,442,935,483,945,548);c.lineTo(945,725);c.closePath()}
function gateGlow(c,x,y,r,color,alpha=1){
 if(r<.1||alpha<=0)return;
 let v=cineGlowCache.get(color);
 if(!v){v=cinemaCanvas(96,96);const g=v.getContext('2d');if(!g)return;const grad=g.createRadialGradient(48,48,0,48,48,48);
  grad.addColorStop(0,color);grad.addColorStop(.24,color.slice(0,7)+'aa');grad.addColorStop(1,color.slice(0,7)+'00');g.fillStyle=grad;g.fillRect(0,0,96,96);cineGlowCache.set(color,v);}
 c.save();c.globalAlpha*=Math.min(1,alpha);c.drawImage(v,x-r,y-r,r*2,r*2);c.restore();
}
function fallbackCastle(c){
 const sky=c.createLinearGradient(0,0,0,900);sky.addColorStop(0,'#e7b37d');sky.addColorStop(.45,'#9bafa2');sky.addColorStop(1,'#646242');c.fillStyle=sky;c.fillRect(0,0,1600,900);c.fillStyle='#88904e';c.fillRect(0,720,1600,180);
 c.fillStyle='#bc976e';c.fillRect(0,390,1600,340);for(let x=0;x<1600;x+=95){c.fillRect(x,340,65,58)}
 c.fillStyle='#a98964';for(const x of [180,1260]){c.fillRect(x,120,165,610);for(let j=0;j<4;j++)c.fillRect(x+j*45,95,34,40)}
 for(let y=395;y<730;y+=35)for(let x=-40;x<1600;x+=80){c.strokeStyle='#72594155';c.strokeRect(x+(y%2?40:0),y,80,35)}
 gatePath(c);c.fillStyle='#251e1a';c.fill();c.fillStyle='#c8ad83';c.beginPath();c.moveTo(650,725);c.lineTo(945,725);c.lineTo(1150,900);c.lineTo(360,900);c.closePath();c.fill();
}
let gateIntactArt=null;
function paintWoodGate(c,f){
 if(f.burn<=.0001){
  if(!gateIntactArt){const v=cinemaCanvas(324,344),g=v.getContext('2d');if(g){g.translate(-638,-392);paintWoodGateRaw(g,{...f,burn:0});gateIntactArt=v;}}
  if(gateIntactArt){c.drawImage(gateIntactArt,638,392);return;}
 }
 paintWoodGateRaw(c,f);
}
function paintWoodGateRaw(c,f){
 if(f.burn>=.999)return;
 c.save();gatePath(c);c.clip();const t=f.t;
 // Each plank independently chars, splits and falls out of the doorway.
 for(let i=0;i<14;i++){
  const x=651+i*21.35,delay=.10+gateRandom(i+31)*.40,drop=gateEase((f.burn-delay)/(.98-delay)),char=gateEase((f.burn-delay*.45)/.42);
  if(drop>.985)continue;
  const g=c.createLinearGradient(x,0,x+22,0);g.addColorStop(0,'#291c13');g.addColorStop(.2,char>.55?'#48251a':'#82502e');g.addColorStop(.55,char>.55?'#2d1f1b':'#b37a42');g.addColorStop(.92,'#56351e');g.addColorStop(1,'#1c130e');
  c.save();c.globalAlpha=1-drop; c.translate(x+10.5,725+drop*115);c.rotate((i%2?1:-1)*drop*(.17+gateRandom(i)*.45));c.translate(-x-10.5,-725);
  c.fillStyle=g;c.fillRect(x,400,21,330);
  for(let j=0;j<15;j++){const yy=410+gateRandom(i*24+j)*310,xx=x+gateRandom(i*79+j)*17;const len=9+gateRandom(i*19+j)*19;
   c.strokeStyle=j%3===0?'#e4b37927':'#21171234';c.lineWidth=.6;c.beginPath();c.moveTo(xx,yy);c.bezierCurveTo(xx-1.6,yy+len*.28,xx+1.6,yy+len*.64,xx,yy+len);c.stroke()}
  c.strokeStyle='#2d1e15aa';c.lineWidth=1.6;
  for(let n=0;n<3;n++){const q=x+4+n*5+gateRandom(i*5+n)*2;c.beginPath();c.moveTo(q,435);c.bezierCurveTo(q-3,530,q+4,625,q,725);c.stroke()}
  for(const yy of [548,645]){c.fillStyle='#362f2b';c.fillRect(x,yy,21.5,14);c.fillStyle='#96816b';c.fillRect(x,yy,21.5,2);c.fillStyle='#c8ab80';c.beginPath();c.arc(x+10.5,yy+7,2.4,0,Math.PI*2);c.fill()}
  if(char>.05){c.strokeStyle='rgba(255,111,30,'+(char*(1-drop))+')';c.lineWidth=2+char*2;c.beginPath();let yy=465+gateRandom(i+12)*80;c.moveTo(x+10,yy);c.lineTo(x+5,yy+30);c.lineTo(x+14,yy+55);c.lineTo(x+8,yy+107);c.lineTo(x+15,yy+145);c.stroke()}
  c.restore();
 }
 if(f.burn<.55){c.globalAlpha=1-f.burn*1.6;c.strokeStyle='#d5aa62';c.lineWidth=4;for(const x of [787,813]){c.beginPath();c.arc(x,607,7,0,Math.PI*2);c.stroke()}}
 c.restore();
}
function gateStandingPose(t,charge,walk=0){
 const p=customPreviewPose(),breath=Math.sin(t*1.65)*.004;
 for(const v of [p.hip,p.shoulder,p.neck,p.head])v[1]+=breath;
 const arm=p.arms[1],a=charge;
 arm.elbow=[.34+.045*a,gateMix(1.19,1.43,a),.28*a];arm.hand=[.40+.035*a,gateMix(.93,1.43,a),.54*a];
 p.arms[0].hand=[-.44,.94,-.08*a];
 if(walk>0){for(let i=0;i<2;i++){const l=p.legs[i],wave=Math.sin(t*13+i*Math.PI)*walk;l.knee[2]=wave*.19;l.ankle[2]=wave*.32;l.ankle[1]+=.14*Math.max(0,wave)}}
 return p;
}
function gateHeroParts(id,t,f){
 if(id==='dragos'){
  const parts=dragosParts(t*.34,{air:0,sliding:0,height:0});
  // Lift the muzzle, open the lower jaw and spread the wings slightly on breathing.
  for(const p of parts){if(p.kind==='sphere'&&/head|muzzle|jaw|eye|nostril|brow|pupil/.test(p.tag)){p.center[1]+=f.charge*.075;if(p.tag==='jaw'){p.center[1]-=.12*f.release*(1-gateEase((t-6.55)/.45));p.pitch=-.28*f.release}}}
  return parts;
 }
 const settings=id==='custom'?save.custom:{...defaults.custom,sex:id==='princess'?'Weiblich':'Männlich',style:id==='princess'?'Lang':'Kurz',hair:id==='witch'||id==='court'?'#77706d':'#583821',beard:id==='court'?'Kurz':'Kein'};
 const equip=[...save.equip];if(['princess','prince'].includes(id)&&!equip.includes('crown'))equip.push('crown');if(id==='prince'&&!equip.includes('cape'))equip.push('cape');
 const pose=gateStandingPose(t,f.charge,f.walkMotion??0),parts=customAvatarParts(pose,settings,equip,t);
 const palette={princess:[.70,.24,.38],prince:[.46,.13,.14],witch:[.32,.22,.46],court:[.24,.39,.30]}[id];
 if(palette&&!chosenOutfit(equip))for(const p of parts)if(['waist','upper-torso','chest','shoulders','upper-arm','pauldron'].includes(p.tag)||p.tag.startsWith('cape'))p.color=palette.map(v=>v*(p.tag==='pauldron'?1.25:1));
 if(id==='witch'||id==='court'){parts.push({tag:'hat-brim',kind:'sphere',center:[0,2.13,0],w:.73,h:.08,d:.73,color:palette},{tag:'hat',kind:'sphere',center:[0,2.29,0],w:.38,h:.33,d:.38,color:palette})}
 return parts;
}
function paintGateGuard(c,t,f){
 if(gateGuardArt&&(gateGuardArt.complete===undefined||gateGuardArt.complete)&&gateGuardArt.width){
  const gesture=f.guard,retreat=gateEase((t-f.hit)/.65),rise=2+gesture*5+Math.sin(t*2.7)*gesture*.9-retreat*25;
  c.save();c.beginPath();c.rect(704,181,160,174);c.clip();c.translate(781,356-rise);c.rotate(-.022*gesture+.006*Math.sin(t*2.5)*gesture);
  const width=124+gesture*6,height=width*gateGuardArt.height/gateGuardArt.width;paintCinematicSprite(c,gateGuardArt,0,0,width,height,t,{sway:.5+gesture*.25,lean:-.015*gesture,light:.1});c.restore();return;
 }
 const p=gateStandingPose(t,0),gesture=f.guard;
 p.arms[1].elbow=[.46,1.40,.17];p.arms[1].hand=[.50,1.20-.16*gesture,.15+.42*gesture];
 p.arms[0].elbow=[-.42,1.27,0];p.arms[0].hand=[-.47,1.27,.13];
 const parts=customAvatarParts(p,{...defaults.custom,sex:'Männlich',style:'Kahl',skin:'#bd9875',muscle:65},['armor','cape'],t);
 parts.push({tag:'helmet',kind:'sphere',center:[0,2.025,-.025],w:.53,h:.36,d:.49,color:[.40,.45,.46]},
 {tag:'helmet-band',kind:'sphere',center:[0,1.94,.04],w:.54,h:.09,d:.50,color:[.78,.65,.38]},
 {tag:'helmet-crest',kind:'sphere',center:[0,2.22,-.045],w:.16,h:.27,d:.36,color:[.56,.12,.13]});
 // Guard's feet and legs are occluded behind the real parapet.
 c.save();c.beginPath();c.rect(731,190,103,158);c.clip();
 paintCustomAvatar(c,parts,781,397,53,-.25,v=>v,.05);
 c.strokeStyle='#694b2e';c.lineWidth=4;c.beginPath();c.moveTo(752,347);c.lineTo(746,260);c.stroke();artPoly(c,[[746,245],[740,265],[750,265]],'#c5c6b8');
 if(f.guard>.15){c.fillStyle='#452322';c.beginPath();c.ellipse(784,300,3.8,1.5+Math.abs(Math.sin(t*17))*2.3,0,0,Math.PI*2);c.fill()}
 c.restore();
}
function paintGateParticles(c,f,origin){
 const t=f.t,hit=f.hit,b=f.burn;
 // Magical charge and projectile; Dragos uses a sustained widening flame jet instead.
 if(f.charge>0&&t<6.55){
  const [ox,oy]=origin,tx=800,ty=596;
  if(f.dragon&&t>=4.45){
   const strength=gateEase((t-4.45)/.35)*(1-gateEase((t-6.25)/.42));
   c.save();c.globalCompositeOperation='screen';
   for(let i=0;i<44;i++){let q=((t-4.45)*2.1+i/44)%1,spread=q*34,xx=gateMix(ox,tx,q),yy=gateMix(oy,ty,q)+Math.sin(i*2.39+t*9)*spread;
    gateGlow(c,xx,yy,8+q*30,i%3?'#fa6b19':'#fff3ae',strength*(1-q*.40)*Math.sin(Math.PI*q)*.70)}
   c.restore();
  }else if(!f.dragon&&t>=4.45&&t<hit+.07){
   const q=gateEase((t-4.45)/(hit-4.45)),xx=gateMix(ox,tx,q),yy=gateMix(oy,ty,q)-Math.sin(q*Math.PI)*24;
   c.save();c.globalCompositeOperation='screen';
   for(let i=16;i>=0;i--){const a=Math.max(0,q-i*.025),x=gateMix(ox,tx,a),y=gateMix(oy,ty,a)-Math.sin(a*Math.PI)*24;gateGlow(c,x,y,15+25*(1-i/17),'#ff7b21',.65*(1-i/18))}
   gateGlow(c,xx,yy,62,'#ffb73b',.90);gateGlow(c,xx,yy,26,'#fff5b9',1);c.restore();
  }else if(t<4.45){
   c.save();c.globalCompositeOperation='screen';gateGlow(c,ox,oy,12+f.charge*35,'#ff9b23',f.charge*.85);gateGlow(c,ox,oy,5+f.charge*13,'#fff2bb',f.charge);
   for(let i=0;i<12;i++){const a=i*2.4+t*6,r=8+f.charge*22;gateGlow(c,ox+Math.cos(a)*r,oy+Math.sin(a)*r,4,'#ffc34b',f.charge*.9)}c.restore();
  }
 }
 if(t<hit)return;
 const age=t-hit;
 // Warm light covers the stone at impact, but does not erase the arch.
 c.save();c.globalCompositeOperation='screen';gateGlow(c,800,610,245,'#ff7d24',f.flame*.37);gateGlow(c,800,606,88,'#fff0a7',Math.max(0,1-age/.35));c.restore();
 for(let i=0;i<32;i++){
  const q=(age*.95+gateRandom(i+99))%1,x=673+gateRandom(i+9)*255+Math.sin(q*7+i)*13,y=718-q*260,r=16+q*27;
  if(f.flame>0){c.save();c.globalAlpha=f.flame*(1-q*.7)*Math.sin(Math.PI*q);const g=c.createLinearGradient(x,y+r,x,y-r*2.6);g.addColorStop(0,'#fff3b7dc');g.addColorStop(.32,'#ffbd3bdc');g.addColorStop(.72,'#e95720a0');g.addColorStop(1,'#d33e1000');c.fillStyle=g;c.beginPath();c.moveTo(x,y+r);c.bezierCurveTo(x-r*1.8,y,x-r*.4,y-r*.8,x+Math.sin(t*8+i)*r*.9,y-r*2.6);c.bezierCurveTo(x+r*.16,y-r*.7,x+r*1.6,y,x,y+r);c.fill();c.restore()}
 }
 // Flying wooden shards: dark core, glowing burnt edge.
 for(let i=0;i<27;i++){
  const a=age-gateRandom(i+210)*1.3;if(a<0||a>2.6)continue;const life=1-gateEase((a-1.3)/1.3);
  const x=690+gateRandom(i+23)*220+(gateRandom(i+3)-.5)*a*260,y=500+gateRandom(i+31)*190-a*(65+gateRandom(i+55)*180)+a*a*100;
  c.save();c.globalAlpha=life;c.translate(x,Math.min(760,y));c.rotate(a*(2+gateRandom(i+102)*6)+i);c.fillStyle='#2b2019';c.fillRect(-2,-6-i%5,5+i%3,14+i%6);c.fillStyle='#fb7829';c.fillRect(-2,-6-i%5,1.6,13+i%6);c.restore();
 }
 for(let i=0;i<52;i++){
  const a=age-gateRandom(i+150)*1.75;if(a<0||a>2.7)continue;const life=1-a/2.7,x=679+gateRandom(i+51)*242+(gateRandom(i+63)-.5)*a*210,y=695-gateRandom(i+7)*100-a*(95+gateRandom(i+31)*190);
  c.save();c.globalAlpha=life;c.strokeStyle=i%3?'#ff8b38':'#fff4b1';c.lineWidth=1.2+life*2;c.beginPath();c.moveTo(x,y);c.lineTo(x-3,y+8+life*6);c.stroke();c.restore();
 }
 for(let i=0;i<13;i++){
  const a=age*.48+gateRandom(i+80);if(a<.14||a>2.5)continue;const opacity=gateEase(age/.65)*(1-gateEase((age-2.0)/1.9))*.33;
  const x=705+gateRandom(i+250)*190+Math.sin(i+a)*a*55,y=680-a*170-30*gateRandom(i+99),r=28+a*34;
  c.save();c.globalAlpha=opacity;const g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,'#3b3534bc');g.addColorStop(1,'#4c454500');c.fillStyle=g;c.fillRect(x-r,y-r,r*2,r*2);c.restore();
 }
}
function drawGateCinematic(c,w,h,t,id,background=gateBackdrop){
 const portrait=w/h<1.10,viewW=portrait?880:1600,viewH=900,fit=Math.min(w/viewW,h/viewH),frameW=viewW*fit,frameH=viewH*fit,top=portrait?(h-frameH)*.40:(h-frameH)*.5,left=(w-frameW)*.5;
 c.fillStyle='#080e10';c.fillRect(0,0,w,h);
 // Soft tinted letterbox surround instead of scaling a wide shot to a tiny strip.
 const env=c.createRadialGradient(w*.52,h*.40,0,w*.5,h*.45,Math.max(w,h)*.75);env.addColorStop(0,'#342c21');env.addColorStop(1,'#070d10');c.fillStyle=env;c.fillRect(0,0,w,h);
 const f=gateFrames(t,id==='dragos'),cam=gateCamera(t,portrait);
 c.save();c.beginPath();c.rect(left,top,frameW,frameH);c.clip();c.translate(left+frameW/2,top+frameH/2);c.scale(fit*cam.z,fit*cam.z);
 const marginX=viewW/(2*cam.z),marginY=viewH/(2*cam.z);
 const shake=(t>=f.hit&&t<f.hit+.44)?Math.sin((t-f.hit)*33)*2.4*(1-(t-f.hit)/.44)**2:0;
 c.translate(-Math.max(marginX,Math.min(1600-marginX,cam.x))+shake,-Math.max(marginY,Math.min(900-marginY,cam.y))+shake*.6);
 if(background&&(background.complete===undefined||background.complete)&&background.width)c.drawImage(background,0,0,1600,900);else fallbackCastle(c);
 cinematicDust(c,t,false,f.flame);paintWoodGate(c,f);paintGateGuard(c,t,f);
 const x=gateMix(560,800,f.approach),ground=gateMix(822,716,f.approach),scale=gateMix(id==='dragos'?137:117,46,f.approach),angle=gateMix(1.05,Math.PI,f.approach);
 cinematicShadow(c,x,ground,scale,id==='dragos');
 const origin=cinematicHero(c,id,t,{...f,walkMotion:Math.sin(Math.PI*f.approach),releaseAge:Math.max(0,t-4.45)},x,ground,scale,angle,f.flame*.85+f.charge*.3);
 paintGateParticles(c,f,origin);
 c.restore();
 cinematicGrade(c,left,top,frameW,frameH,f.flame,0);
 // Optical vignette and fade, independent from the HUD/game render.
 c.save();c.beginPath();c.rect(left,top,frameW,frameH);c.clip();const vig=c.createRadialGradient(w/2,top+frameH*.49,frameH*.20,w/2,top+frameH*.49,Math.max(frameH,frameW)*.66);vig.addColorStop(0,'#0c090600');vig.addColorStop(1,'#0c0906ac');c.fillStyle=vig;c.fillRect(left,top,frameW,frameH);c.globalAlpha=f.fade;c.fillStyle='#080e10';c.fillRect(left,top,frameW,frameH);c.restore();
}
function renderGateScene(){
 if(!gateScene)return;const target=$('gateCanvas'),c=target.getContext('2d');if(!c)return;
 const w=target.clientWidth,h=target.clientHeight;if(!w||!h)return;
 const cap=Math.min(1.5,window.devicePixelRatio||1,Math.sqrt(1000000/Math.max(1,w*h))),dpr=Math.max(.65,Math.min(cap,gateScene.renderDpr??cap));
 const before=performance.now();if(target.width!==Math.round(w*dpr)||target.height!==Math.round(h*dpr)){target.width=Math.round(w*dpr);target.height=Math.round(h*dpr)}
 c.setTransform(dpr,0,0,dpr,0,0);if(gateScene.kind==='king')drawKingCinematic(c,w,h,gateScene.elapsed,gateScene.character,gateScene.finalEncounter);else drawGateCinematic(c,w,h,gateScene.elapsed,gateScene.character);
 // If actual canvas cost repeatedly exceeds a frame budget, decrease
 // resolution only a little and only at a natural interval, not every frame.
 const cost=performance.now()-before;
 gateScene.renderCost=(gateScene.renderCost??cost)*.90+cost*.10;
 gateScene.renderFrames=(gateScene.renderFrames||0)+1;
 if(gateScene.renderFrames%30===0&&gateScene.renderCost>20&&dpr>.8)gateScene.renderDpr=Math.max(.75,dpr*.86);
}
