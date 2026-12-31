/* Crown Run 1.2 — throne hall, same paused cinematic clock as castle gate. */
const kingLine='Deine Mühen sind belanglos. Meine Zeit ist noch nicht gekommen.';
const kingIntro=2.8,kingVoiceStart=kingIntro+3.77,kingPortalStart=kingIntro+11.30;
const kingDuration=17.7, kingReturnDuration=11.4;
let throneBackdrop=null,kingArt=null,kingShieldArt=null,kingKneelArt=null,kingSitArt=null,kingRiseArt=null;
function preloadKingArt(){
 if(!throneBackdrop&&typeof Image!=='undefined'){
  throneBackdrop=new Image();throneBackdrop.src='assets/throne-hall.webp';
  kingArt=new Image();kingArt.src='assets/king.webp';
  kingShieldArt=new Image();kingShieldArt.src='assets/cinematic/king-shield.webp';
  kingKneelArt=new Image();kingKneelArt.src='assets/cinematic/king-kneel.webp';
  kingSitArt=new Image();kingSitArt.src='assets/cinematic/king-sit.webp';
  kingRiseArt=new Image();kingRiseArt.src='assets/cinematic/king-rise.webp';
 }
}
function kingSceneDuration(finalEncounter){return finalEncounter?kingReturnDuration:kingDuration}
function kingFrame(sceneT,finalEncounter){
 const E=gateEase,t=sceneT-kingIntro;
 const rise=E((sceneT-.32)/1.08),walk=E((sceneT-1.42)/1.35);
 
 const hit=3.10,charge=E((t-1.10)/.85)*(1-E((t-3.10)/.62));
 const shield=finalEncounter?0:E((t-2.60)/.38)*(1-E((t-3.65)/.55));
 const portal=finalEncounter?0:E((sceneT-kingPortalStart)/.85)*(1-E((sceneT-16.70)/.72));
 const pull=finalEncounter?0:E((sceneT-(kingPortalStart+.98))/1.44);
 const escape=finalEncounter?E((t-5.50)/2.30):0;
 return {t,sceneT,rise,walk,hit,charge,shield,portal,pull,escape,finalEncounter,recoil:E((t-hit)/.52)*(1-E((t-3.9)/.75)),stagger:finalEncounter?E((t-hit)/1.4):0,fade:Math.max(1-E(sceneT/.26),E((sceneT-(kingSceneDuration(finalEncounter)-.64))/.64))};
}
function kingCues(scene,sceneT){
 const t=sceneT-kingIntro;
 const final=scene.finalEncounter,dragon=scene.character==='dragos';
 if(t>=2.20)gateCue('attack',()=>sound('power'));
 if(t>=3.10)gateCue('impact',()=>sound(final?'gateFire':'hit'));
 if(!final&&sceneT>=kingVoiceStart)gateCue('king-line',()=>sound('kingVoice'));
 if(!final&&sceneT>=kingPortalStart)gateCue('king-portal',()=>sound('portal'));
 if(final&&t>=6.05)gateCue('escape',()=>sound('portal'));
 const name=(chars.find(c=>c[0]===scene.character)||[])[1]||'Spieler';
 if(t>=1.68&&t<2.45&&!dragon)return [name,gateHeroLine];
 if(!final&&sceneT>=kingVoiceStart+.18&&sceneT<kingVoiceStart+3.22)return ['König','Deine Mühen sind belanglos.'];
 if(!final&&sceneT>=kingVoiceStart+3.22&&sceneT<kingVoiceStart+7.20)return ['König','Meine Zeit ist noch nicht gekommen.'];
 return ['',''];
}
function throneCamera(sceneT,portrait,final){
 const t=sceneT-kingIntro;
 const wide={x:805,y:449,z:1.04},duel={x:779,y:575,z:portrait?1.32:1.42},royal={x:1047,y:422,z:portrait?2.48:2.15},rift={x:548,y:548,z:portrait?1.5:1.37},exit={x:806,y:517,z:1.12};
 const throne={x:1090,y:377,z:portrait?2.45:1.75};
 if(t<0){
  const q=sceneT<.3?gateEase(sceneT/.3):sceneT<1.38?1:1-gateEase((sceneT-1.38)/(kingIntro-1.38));
  return {x:gateMix(wide.x,throne.x,q),y:gateMix(wide.y,throne.y,q),z:gateMix(wide.z,throne.z,q)};
 }
 const k=final?[[0,wide],[.75,wide],[1.5,duel],[3.17,duel],[3.95,royal],[5.05,royal],[5.85,duel],[8.6,exit]]:
 [[0,wide],[.75,wide],[1.5,duel],[3.18,duel],[3.85,royal],[11.03,royal],[11.95,rift],[13.9,rift],[14.9,rift]];
 for(let i=1;i<k.length;i++)if(t<=k[i][0]){
  const a=k[i-1],b=k[i],f=gateEase((t-a[0])/(b[0]-a[0]));
  return {x:gateMix(a[1].x,b[1].x,f),y:gateMix(a[1].y,b[1].y,f),z:gateMix(a[1].z,b[1].z,f)}
 }
 return final?exit:rift;
}
function fallbackThrone(c){
 const g=c.createLinearGradient(0,0,0,900);g.addColorStop(0,'#1c2633');g.addColorStop(.55,'#5d4942');g.addColorStop(1,'#42302e');c.fillStyle=g;c.fillRect(0,0,1600,900);
 for(let x=80;x<1600;x+=210){c.fillStyle='#95806a';c.fillRect(x,100,34,530);c.strokeStyle='#c9a776';c.lineWidth=7;c.beginPath();c.arc(x+108,110,91,Math.PI,0);c.stroke();c.fillStyle='#642a37';c.fillRect(x+55,135,90,246);}
 artPoly(c,[[700,570],[1090,570],[1500,900],[100,900]],'#672732');c.fillStyle='#654739';c.fillRect(945,337,186,242);c.fillStyle='#c5a35b';c.fillRect(948,340,180,7);c.fillStyle='#852d37';c.fillRect(969,356,138,178);
}
function paintKing(c,f){
 const t=f.sceneT,baseX=1054,baseY=665;
 const x=gateMix(1091,baseX,f.walk)+f.stagger*28+f.recoil*8,y=gateMix(488,baseY,f.walk);
 const h=gateMix(230,315,f.walk),walk=(f.walk>0&&f.walk<1)?Math.sin(f.walk*Math.PI):0;
 cinematicShadow(c,x,y,h*.46,false,1);
 if(f.rise<1&&cinemaReady(kingSitArt)&&cinemaReady(kingRiseArt)&&cinemaReady(kingArt)){
  const r=f.rise,mid=1-Math.abs(r*2-1),sit=Math.max(0,1-r*2),stand=Math.max(0,r*2-1);
  // Feet remain planted while the torso leans forward and rises from the seat.
  const sh=h*.77,rh=h*.88;
  if(sit>.001)paintCinematicSprite(c,kingSitArt,x,y,sh*kingSitArt.width/kingSitArt.height,sh,t,{alpha:sit,sway:.45});
  if(mid>.001)paintCinematicSprite(c,kingRiseArt,x,y,rh*kingRiseArt.width/kingRiseArt.height,rh,t,{alpha:mid,sway:.25,lean:-.015});
  if(stand>.001)paintCinematicSprite(c,kingArt,x,y,h*kingArt.width/kingArt.height,h,t,{alpha:stand,sway:.5});
  return;
 }
 if(cinemaReady(kingArt)){
  const guard=cinemaReady(kingShieldArt)?cinemaWeight(f.shield):0,fall=cinemaReady(kingKneelArt)?cinemaWeight(f.stagger):0;
  if(guard>.001)paintCinematicSprite(c,kingShieldArt,x,y,h*kingShieldArt.width/kingShieldArt.height,h,t,{alpha:guard,light:.5*f.shield,sway:.35,lean:-.015*f.shield});
  if(fall>.001)paintCinematicSprite(c,kingKneelArt,x+10,y,h*kingKneelArt.width/kingKneelArt.height,h,t,{alpha:fall,light:f.recoil*.50,sway:.35});
  const alpha=(1-guard)*(1-fall);
  if(alpha>.001)paintCinematicSprite(c,kingArt,x,y,h*kingArt.width/kingArt.height,h,t,{alpha,sway:1,walk,light:f.recoil*.35,lean:f.recoil*.07+(cinemaReady(kingKneelArt)?0:f.stagger*.36)});
 }else{
  c.save();c.translate(x,y);c.rotate(f.stagger*.45+f.recoil*.11);
  const p=gateStandingPose(t,f.shield*.6);
  const parts=customAvatarParts(p,{...defaults.custom,sex:'Männlich',style:'Kurz',hair:'#d8d1c7',beard:'Kurz',skin:'#bd997e',muscle:18},['robe','crown','cape'],t);
  for(const a of parts)if(['waist','upper-torso','chest','shoulders','upper-arm','pauldron'].includes(a.tag)||a.tag.startsWith('cape'))a.color=[.56,.075,.10];
  paintCustomAvatar(c,parts,0,0,125,-1.05,v=>v,.08);c.restore();
 }
}
function paintKingShield(c,f){
 if(!f.shield)return;const t=f.t,x=978,y=496,r=132,alpha=f.shield;
 c.save();c.globalAlpha=alpha;c.globalCompositeOperation='screen';
 const gr=c.createRadialGradient(x,y,0,x,y,r);gr.addColorStop(0,'#9ccfff05');gr.addColorStop(.75,'#8bd3ff28');gr.addColorStop(.91,'#b3e8ff80');gr.addColorStop(1,'#638fff00');c.fillStyle=gr;c.beginPath();c.ellipse(x,y,r*.54,r,0,0,Math.PI*2);c.fill();
 c.save();c.beginPath();c.ellipse(x,y,r*.49,r*.92,0,0,Math.PI*2);c.clip();c.lineWidth=1;c.strokeStyle='#96dbff42';
 for(let row=-4;row<=4;row++)for(let col=-3;col<=3;col++){const xx=x+col*23+(row%2?11.5:0),yy=y+row*25;c.beginPath();for(let i=0;i<6;i++){const a=i*Math.PI/3,px=xx+Math.cos(a)*13,py=yy+Math.sin(a)*14;i?c.lineTo(px,py):c.moveTo(px,py)}c.closePath();c.stroke()}c.restore();
 c.strokeStyle='#d5efff';c.shadowColor='#65bfff';c.shadowBlur=15;c.lineWidth=2.8;c.beginPath();c.ellipse(x,y,r*.48,r*.92,0,0,Math.PI*2);c.stroke();
 for(let i=0;i<8;i++){const a=i*Math.PI/4+t*.65,u=x+Math.cos(a)*r*.43,v=y+Math.sin(a)*r*.84;gateGlow(c,u,v,8,'#b5e9ff',.85)}
 c.restore();
}
function throneAttack(c,f,origin,dragon){
 const t=f.t,[ox,oy]=origin,tx=f.finalEncounter?1025:959,ty=511;
 c.save();c.globalCompositeOperation='screen';
 if(t<2.23&&f.charge>0){gateGlow(c,ox,oy,18+f.charge*38,'#ffb03d',f.charge);gateGlow(c,ox,oy,12,'#fff8c0',f.charge)}
 if(t>=2.23&&t<3.36){
  if(dragon){
   const strength=gateEase((t-2.23)/.25)*(1-gateEase((t-3.10)/.26));
   for(let i=0;i<58;i++){const q=((t-2.23)*1.85+i/58)%1,x=gateMix(ox,tx,q),y=gateMix(oy,ty,q)+Math.sin(i*2.4+t*9)*q*34;gateGlow(c,x,y,10+q*26,i%3?'#ff8b22':'#fff4bd',strength*.66)}
  }else if(t<3.15){
   const q=gateEase((t-2.23)/.87);
   for(let i=14;i>=0;i--){const a=Math.max(0,q-i*.035),x=gateMix(ox,tx,a),y=gateMix(oy,ty,a)-Math.sin(a*Math.PI)*29;gateGlow(c,x,y,15+25*(1-i/15),'#ff8324',.75*(1-i/16))}
   gateGlow(c,gateMix(ox,tx,q),gateMix(oy,ty,q)-Math.sin(q*Math.PI)*29,29,'#fff4bc',.96)
  }
 }
 if(t>=f.hit&&t<f.hit+1.30){const age=t-f.hit,life=1-age/1.30;
  gateGlow(c,tx,ty,155*(.3+life*.7),f.finalEncounter?'#ff9b35':'#c9e8ff',life*.72);
  for(let i=0;i<32;i++){const a=gateRandom(i+31)*Math.PI*2,speed=60+gateRandom(i+87)*210,x=tx+Math.cos(a)*age*speed,y=ty+Math.sin(a)*age*speed+age*age*42;gateGlow(c,x,y,3.8+life*3,i%4===0?'#fff5cd':f.finalEncounter?'#fa8031':'#93cdff',life*.8)}
 }
 c.restore();
}
function paintThronePortal(c,f,front=false){
 if(!f.portal)return;
 const t=f.t,x=422,y=526,rx=104*f.portal,ry=190*f.portal;
 c.save();c.globalCompositeOperation='screen';c.globalAlpha=f.portal;
 if(!front){c.globalCompositeOperation='source-over';const g=c.createRadialGradient(x,y,0,x,y,ry);g.addColorStop(0,'#0e122b');g.addColorStop(.2,'#192b46');g.addColorStop(.64,'#565ec466');g.addColorStop(1,'#8485f900');c.fillStyle=g;artOval(c,x,y,rx*1.35,ry*1.23,g);c.globalCompositeOperation='screen';}
 c.shadowColor='#a7a5ff';c.shadowBlur=front?13:24;
 for(let j=0;j<9;j++){const a=t*1.1+j*Math.PI*2/9;c.strokeStyle=j%3===0?'#def6ff88':'#9a8dff50';c.lineWidth=1.6+(j%3);c.beginPath();for(let i=0;i<27;i++){const u=i/26,theta=a+u*1.7,r=.48+u*.65,xx=x+Math.cos(theta)*rx*r,yy=y+Math.sin(theta)*ry*r;i?c.lineTo(xx,yy):c.moveTo(xx,yy)}c.stroke()}
 
 for(let j=0;j<5;j++){c.strokeStyle=['#7b66ff','#958dff','#c6d9ff','#a5f8ff','#6351d5'][j];c.lineWidth=2.5+j*.7;c.beginPath();c.ellipse(x,y,rx*(1+j*.038),ry*(.92+j*.034),.055*Math.sin(t*3+j),t*1.4+j*.7,t*1.4+j*.7+Math.PI*(front?.71:1.58));c.stroke()}
 for(let i=0;i<35;i++){const a=i*2.399+t*(1.8+i%3*.45),q=(t*.76+i/35)%1;gateGlow(c,x+Math.cos(a)*rx*(.79+q*.5),y+Math.sin(a)*ry*(.81+q*.27),3+q*4,i%3?'#aab2ff':'#e6faff',.6*(1-q))}
 c.restore();
}
function drawKingCinematic(c,w,h,t,id,final=false,background=throneBackdrop){
 const portrait=w/h<1.10,viewW=portrait?880:1600,viewH=900,fit=Math.min(w/viewW,h/viewH),fw=viewW*fit,fh=viewH*fit,top=portrait?(h-fh)*.40:(h-fh)*.5,left=(w-fw)*.5;
 c.fillStyle='#10101b';c.fillRect(0,0,w,h);
 const env=c.createRadialGradient(w*.52,h*.43,0,w*.5,h*.45,Math.max(w,h)*.75);env.addColorStop(0,'#483334');env.addColorStop(1,'#090a13');c.fillStyle=env;c.fillRect(0,0,w,h);
 const f=kingFrame(t,final),cam=throneCamera(t,portrait,final);
 c.save();c.beginPath();c.rect(left,top,fw,fh);c.clip();c.translate(left+fw/2,top+fh/2);c.scale(fit*cam.z,fit*cam.z);
 const mx=viewW/(2*cam.z),my=viewH/(2*cam.z);
 const shake=(f.t>=f.hit&&f.t<f.hit+.4)?Math.sin((f.t-f.hit)*71)*4*(1-(f.t-f.hit)/.4):0;
 c.translate(-Math.max(mx,Math.min(1600-mx,cam.x))+shake,-Math.max(my,Math.min(900-my,cam.y))+shake*.4);
 if(background&&background.width&&(background.complete===undefined||background.complete))c.drawImage(background,0,0,1600,900);else fallbackThrone(c);
 cinematicDust(c,t,true,f.recoil);
 paintKing(c,f);paintThronePortal(c,f);
 const entry=1-f.walk;
 const x=gateMix(541,422,f.pull)+f.escape*595-entry*90,ground=gateMix(810,620,f.pull)-f.escape*140+entry*80,scale=(id==='dragos'?142:125)*(1-f.pull*.77-f.escape*.44);
 const stance={charge:f.charge,approach:Math.max(f.escape,entry*.8),dragon:id==='dragos',t,release:gateEase((f.t-2.12)/.3),releaseAge:Math.max(0,f.t-2.23)};
 c.save();c.globalAlpha=1-f.pull*.97;
 cinematicShadow(c,x,ground,scale,id==='dragos');
 const origin=cinematicHero(c,id,t,stance,x,ground,scale,1.05+f.escape*1.3,Math.max(f.charge*.55,f.portal*.35,f.recoil*.5));c.restore();
 throneAttack(c,f,origin,id==='dragos');paintKingShield(c,f);paintThronePortal(c,f,true);
 if(final&&f.escape>0){c.save();c.globalCompositeOperation='screen';gateGlow(c,1250,560,270,'#ffdc9b',f.escape*.27);c.restore()}
 c.restore();
 cinematicGrade(c,left,top,fw,fh,f.finalEncounter?f.recoil:0,Math.max(f.portal,f.shield));
 c.save();c.beginPath();c.rect(left,top,fw,fh);c.clip();
 const vig=c.createRadialGradient(w/2,top+fh*.49,fh*.22,w/2,top+fh*.49,Math.max(fh,fw)*.7);vig.addColorStop(0,'#07040b00');vig.addColorStop(1,'#07040bb0');c.fillStyle=vig;c.fillRect(left,top,fw,fh);
 c.globalAlpha=f.fade;c.fillStyle=final?'#e1ba7e':'#10101b';c.fillRect(left,top,fw,fh);c.restore();
}
