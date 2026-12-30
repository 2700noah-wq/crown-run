/* Crown Run v0.8 – polished collectible models and shared, time-based pickup choreography. */
const pickupWindow={front:.9,back:1.05,radius:.84,exclusiveDistance:3.2};
const heartColor='#ff648d';
const mixPickup=(a,b,t)=>a+(b-a)*t;
const easePickup=t=>{t=Math.max(0,Math.min(1,t));return t*t*(3-2*t)};
const heartOutline=[[0,-.57],[-.36,-.28],[-.56,-.03],[-.62,.21],[-.58,.41],[-.43,.55],[-.23,.57],[-.08,.46],[0,.34],[.08,.46],[.23,.57],[.43,.55],[.58,.41],[.62,.21],[.56,-.03],[.36,-.28]];
function buildHeartMeshes(create){
 const face=heartOutline.map(([x,y])=>[x*.88,y*.88]);
 const gleam=[[-.42,.22],[-.40,.38],[-.28,.45],[-.17,.43],[-.31,.32],[-.36,.17]];
 return {'pickup-heart-rim':create(powerGeometry({points:heartOutline,depth:.32},0)),'pickup-heart-face':create(powerGeometry({points:face,depth:.22},1)),'pickup-heart-gleam':create(powerGeometry({points:gleam,depth:.03},2))};
}
function pickupColor(kind,id,variant=''){return kind==='heart'?heartTint():powerColor(id,2,variant)}
function pickupIdle(o,t){
 const a=t*3.1+o.at*.29+o.l*.7,ride=iceRamp?.l===o.l?iceRampHeight(iceRamp,o.at):0;
 return {y:ride+(o.kind==='heart'?.86:1.15)+Math.sin(a)*.10, pulse:1+Math.sin(a)*.045, yaw:Math.sin(a*.67)*.32};
}
function pickupContact(o,prev,now,prevX,nowX,magnet=false){
 if(now<o.at-pickupWindow.front||prev>o.at+pickupWindow.back)return Infinity;
 const fraction=d=>now===prev?1:Math.max(0,Math.min(1,(d-prev)/(now-prev)));
 const lo=fraction(o.at-pickupWindow.front),hi=fraction(o.at+pickupWindow.back);
 if(magnet&&o.kind==='heart')return lo;
 const cx=laneX(o.l),dx=nowX-prevX,r=pickupWindow.radius;
 if(Math.abs(dx)<1e-8)return Math.abs(prevX-cx)<=r?lo:Infinity;
 const a=(cx-r-prevX)/dx,b=(cx+r-prevX)/dx;
 const enter=Math.max(lo,Math.min(a,b)),exit=Math.min(hi,Math.max(a,b));
 return enter<=exit?enter:Infinity;
}
function collectibleHit(...args){return Number.isFinite(pickupContact(...args))}
function pickupFrame(e,now,targetX,targetY){
 const progress=Math.max(0,Math.min(1,(now-e.started)/e.duration)), flightEnd=e.kind==='heart'?.58:.49;
 const flight=easePickup(progress/flightEnd), burst=Math.max(0,(progress-flightEnd)/(1-flightEnd)), arc=Math.sin(flight*Math.PI)*(e.kind==='heart'?.35:.57);
 return {progress,flight,burst,x:mixPickup(e.x,targetX,flight),y:mixPickup(e.y,targetY,flight)+arc,z:mixPickup(e.z,0,flight),size:mixPickup(1,.12,flight),visible:progress<flightEnd,alpha:1-easePickup(burst),color:e.color};
}
function pickupParticles(e,frame,count){
 const list=[];if(frame.burst<=0)return list;const f=easePickup(frame.burst);
 for(let i=0;i<count;i++){const a=i*Math.PI*2/count+e.seed,rr=(e.kind==='heart'?.82:1.25)*f*(.75+(i%3)*.14);
   list.push({x:frame.x+Math.cos(a)*rr,y:frame.y+Math.sin(a)*rr*.74+f*.23,z:Math.sin(a*1.7)*rr*.46,size:(.05+(i%3)*.018)*(1-f*.70),alpha:frame.alpha});
 }return list;
}
function renderHeart3D(x,y,z,t,size=1,yaw=0,tint=heartTint()){
 const k=.43*size,golden=tint===goldHeart;draw('pickup-heart-rim',x,y,z,k,k,k,golden?[.61,.32,.035]:[.53,.10,.26],yaw);draw('pickup-heart-face',x,y,z-.025,k,k,k,golden?[1,.72,.10]:[1,.27,.46],yaw);draw('pickup-heart-gleam',x,y,z-.027,k,k,k,golden?[1,.98,.69]:[1,.82,.84],yaw);
}
function idlePickup3D(o,x,z,t){
 const pose=pickupIdle(o,sim),variant=save.skins[o.id]||'',color=powerRGB(pickupColor(o.kind,o.id,variant));
 if(z<45){modelOpacity=.28;draw('portal-ring',x,.018,z,.49*pose.pulse,.49*pose.pulse,1,color,0,Math.PI/2);modelOpacity=1}
 if(o.kind==='heart'){const m=magnetPose(o,z-4,pose);renderHeart3D(m.x,m.y,z,t,pose.pulse,pose.yaw);}
 else renderPower3D(o.id,x,pose.y,z,sim,variant,pose.pulse);
 if(o.kind==='power'&&z<34){for(let i=0;i<4;i++){const a=sim*2.7+i*Math.PI/2;draw('pickup-spark',x+Math.cos(a)*.74,pose.y+Math.sin(a*1.7)*.32,z+Math.sin(a)*.35,.065,.09,.065,color,sim+i)}}
}
function renderPickupEffects3D(){
 const pose=runnerPose(sim,jump,slide),targetY=pose.hip[1]+.35;
 for(const e of pickupEffects){const f=pickupFrame(e,sim,px,targetY),color=powerRGB(e.color);if(f.visible){modelOpacity=1;if(e.kind==='heart')renderHeart3D(f.x,f.y,4+f.z,sim,f.size,Math.sin(sim*8)*.45,e.color);else renderPower3D(e.id,f.x,f.y,4+f.z,sim,e.variant,f.size);
   for(let j=1;j<=3;j++){const v=pickupFrame(e,Math.max(e.started,sim-j*.027),px,targetY);modelOpacity=.27*(1-j/4);draw('pickup-spark',v.x,v.y,4+v.z,.12,.12,.12,color,sim)}
 }else{modelOpacity=f.alpha*.7;const r=.32+f.burst*(e.kind==='power'?1.1:.65);draw('portal-ring',f.x,f.y,3.8,r,r,1,color,0,0);
   for(const p of pickupParticles(e,f,e.kind==='heart'?8:12)){modelOpacity=p.alpha;draw('pickup-spark',p.x,p.y,4+p.z,p.size,p.size*1.6,p.size,color,sim*2)}
 }modelOpacity=1;
 }
}
function heartPath(c){c.beginPath();c.moveTo(0,.83);c.bezierCurveTo(-1.35,-.06,-.83,-1.05,-.28,-.78);c.quadraticCurveTo(-.09,-.70,0,-.43);c.quadraticCurveTo(.09,-.70,.28,-.78);c.bezierCurveTo(.83,-1.05,1.35,-.06,0,.83);c.closePath()}
function paintGemHeart(c,x,y,size,alpha=1,tint=heartTint()){
 if(size<1||alpha<=0)return;c.save();c.translate(x,y);c.scale(size,size);c.globalAlpha*=alpha;const golden=tint===goldHeart;c.shadowColor=golden?'#ffcd52':'#ff6c9e';c.shadowBlur=size*.42;
 c.fillStyle=artGradient(c,-.7,-.9,.8,.82,golden?['#fffbe0','#ffe18b','#e6a51a','#8e510a']:['#fff0d9','#ff89a3','#e63d76','#8c254a']);heartPath(c);c.fill();c.shadowBlur=0;c.strokeStyle=golden?'#98600e77':'#8c2f5077';c.lineWidth=.035;c.stroke();
 c.fillStyle='#fffbec96';c.beginPath();c.ellipse(-.40,-.44,.15,.083,-.7,0,Math.PI*2);c.fill();artPoly(c,[[-.55,-.13],[-.12,.29],[0,.66],[-.36,.29]],golden?'#fff5b845':'#ffd4df45');artPoly(c,[[.57,-.15],[.39,.31],[0,.73],[.15,.27]],golden?'#98600e30':'#881c4930');c.restore();
}
function pickupProjection(project,x,y,d,unit){const [sx,ground,k]=project(x,d);return {x:sx,y:ground-y*unit*k,k}}
function paintPickupIdle2D(c,o,project,unit,t){
 const pose=pickupIdle(o,sim),m=magnetPose(o,o.at-local,pose),p=pickupProjection(project,m.x,m.y,o.at-local,unit),k=p.k,variant=save.skins[o.id]||'',color=pickupColor(o.kind,o.id,variant),ground=project(laneX(o.l),o.at-local);
 const size=unit*k*pose.pulse;
 if(k>.12){let halo=c.createRadialGradient(ground[0],ground[1],0,ground[0],ground[1],Math.max(1,size*.54));halo.addColorStop(0,color+'70');halo.addColorStop(1,color+'00');artOval(c,ground[0],ground[1],size*.53,size*.15,halo)}
 if(o.kind==='heart')paintGemHeart(c,p.x,p.y,Math.max(4,size*.36));
 else {renderPowerIcon(c,o.id,p.x,p.y,Math.max(13,size*1.55),variant,sim*4);
   if(k>.17)for(let j=0;j<4;j++){let a=sim*3+j*Math.PI/2;artOval(c,p.x+Math.cos(a)*size*.87,p.y+Math.sin(a)*size*.52,Math.max(1,size*.036),Math.max(1,size*.045),color)}
 }
}
function paintPickupEffects2D(c,project,unit){
 const pose=runnerPose(sim,jump,slide),targetY=pose.hip[1]+.35;
 for(const e of pickupEffects){const f=pickupFrame(e,sim,px,targetY),p=pickupProjection(project,f.x,f.y,f.z,unit),size=unit*p.k;
   if(f.visible){for(let j=3;j>=1;j--){const a=pickupFrame(e,Math.max(e.started,sim-j*.032),px,targetY),s=pickupProjection(project,a.x,a.y,a.z,unit);c.save();c.globalAlpha=.35*(1-j/4);artOval(c,s.x,s.y,size*.12,size*.075,e.color);c.restore()}
     if(e.kind==='heart')paintGemHeart(c,p.x,p.y,Math.max(1,size*.36*f.size),1,e.color);else renderPowerIcon(c,e.id,p.x,p.y,Math.max(2,size*1.55*f.size),e.variant,sim*7);
   }else{c.save();c.globalAlpha=f.alpha*.75;c.strokeStyle=e.color;c.lineWidth=Math.max(1,size*.04);c.shadowColor=e.color;c.shadowBlur=size*.15;const r=size*(.32+f.burst*(e.kind==='power'?1.1:.65));c.beginPath();c.ellipse(p.x,p.y,r,r*.75,0,0,Math.PI*2);c.stroke();c.shadowBlur=0;
     for(const a of pickupParticles(e,f,e.kind==='heart'?8:12)){const s=pickupProjection(project,a.x,a.y,a.z,unit),r=Math.max(.6,a.size*size);artPoly(c,[[s.x,s.y-r*1.6],[s.x+r,s.y],[s.x,s.y+r*1.6],[s.x-r,s.y]],e.color)}
     c.restore();
   }
 }
}
