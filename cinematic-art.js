/* v1.3 cinematic art direction — illustrated characters, optical lighting & textured effects.
   The normal world and customizable avatar remain on the existing 3D geometry. */
const cinematicImages={};
const cinemaIds=['prince','princess','witch','court','dragos'];
function preloadCinematicArt(){
 if(typeof Image==='undefined')return;
 for(const id of cinemaIds)for(const pose of ['idle','cast']){
  const key=id+'-'+pose;if(cinematicImages[key])continue;
  const pic=new Image();pic.src='assets/cinematic/'+key+'.webp';cinematicImages[key]=pic;
 }
}
function cinemaReady(pic){return !!(pic&&pic.width&&pic.height&&(pic.complete===undefined||pic.complete))}
function cinemaWeight(v){return gateEase(Math.max(0,Math.min(1,v)))}
function cinematicShadow(c,x,y,scale,dragon=false,alpha=1){
 c.save();c.globalAlpha*=alpha;
 const rx=scale*(dragon?1.32:.63),ry=scale*(dragon?.23:.14);
 c.translate(x+scale*.12,y-2);c.rotate(-.08);
 const g=c.createRadialGradient(0,0,0,0,0,rx*1.3);g.addColorStop(0,'#120e0cba');g.addColorStop(.55,'#1c131284');g.addColorStop(1,'#0e0b0b00');
 c.scale(1,ry/(rx*1.3));c.fillStyle=g;c.beginPath();c.arc(0,0,rx*1.3,0,Math.PI*2);c.fill();c.restore();
 c.save();c.globalAlpha*=alpha;const r=scale*.36,g2=c.createRadialGradient(x,y-1,0,x,y-1,r);g2.addColorStop(0,'#1b1416ad');g2.addColorStop(1,'#1b141600');artOval(c,x,y-1,r,r*.25,g2);c.restore();
}
// Preserve the painted face and cloth. Only very small body movement; no row wobble.
function paintCinematicSprite(c,img,x,y,w,h,t,opts={}){
 if(!cinemaReady(img)||w<1||h<1)return;
 c.save();c.globalAlpha*=opts.alpha??1;
 if(c.globalAlpha<.002){c.restore();return;}
 const sway=opts.sway??1,walk=opts.walk||0;
 const breath=Math.sin(t*1.65)*h*.002*sway,bob=walk*(1-Math.cos(t*2.15*Math.PI*4))*h*.006;
 c.translate(x,y-bob+breath);c.scale(opts.direction||1,1);c.rotate((opts.lean||0)+Math.sin(t*1.35)*.002*sway);
 c.imageSmoothingEnabled=true;c.imageSmoothingQuality='high';c.translate(-w/2,-h);
 cinemaPaintBody(c,img,w,h,t,walk,false);c.restore();
}
// The same texture stays on the actor throughout the shot. Arm/wing/jaw joints
// use hand-authored pivots rather than dissolving between generated silhouettes.
const cinemaRigSpecs={
 prince:{pivot:[.585,.226],elbow:[.76,.220],tip:[.955,.168],arm:[[.555,.162],[1,.10],[1,.33],[.62,.36],[.565,.285]],idle:1.13,anchor:.46},
 princess:{pivot:[.49,.233],elbow:[.69,.195],tip:[.94,.165],arm:[[.46,.175],[1,.10],[1,.29],[.51,.34],[.46,.285]],idle:1.17,anchor:.39},
 witch:{pivot:[.60,.235],elbow:[.77,.215],tip:[.95,.168],arm:[[.565,.165],[1,.10],[1,.32],[.80,.36],[.67,.51],[.58,.44],[.57,.29]],idle:.91,anchor:.43},
 court:{pivot:[.57,.218],elbow:[.75,.195],tip:[.95,.157],arm:[[.54,.15],[1,.09],[1,.31],[.67,.37],[.55,.29]],idle:1.03,anchor:.43},
 dragos:{anchor:.60,jaw:{pivot:[.865,.295],tip:[.93,.386],poly:[[.84,.288],[.91,.315],[.955,.377],[.949,.43],[.89,.415],[.83,.336]]},wing:{pivot:[.548,.475],poly:[[0,0],[.62,0],[.63,.24],[.57,.37],[.61,.43],[.54,.535],[.38,.54],[.28,.605],[0,.60]]}}
};
const cinemaRigCache=new WeakMap(),cineGlowCache=new Map();
function cinemaCanvas(w,h){const v=document.createElement('canvas');v.width=w;v.height=h;return v;}
function cinemaPoly(c,points,w,h){c.beginPath();for(let i=0;i<points.length;i++){const [x,y]=points[i];i?c.lineTo(x*w,y*h):c.moveTo(x*w,y*h)}c.closePath();}
function cinemaLayer(img,polygon,remove=false){
 const v=cinemaCanvas(img.width,img.height),g=v.getContext('2d');if(!g)return null;
 g.drawImage(img,0,0);g.globalCompositeOperation=remove?'destination-out':'destination-in';cinemaPoly(g,polygon,img.width,img.height);g.fillStyle='white';g.fill();g.globalCompositeOperation='source-over';return v;
}
function cinemaRig(img,id){
 if(cinemaRigCache.has(img))return cinemaRigCache.get(img);
 const spec=cinemaRigSpecs[id];if(!spec)return null;
 const body=cinemaCanvas(img.width,img.height),g=body.getContext('2d');if(!g)return null;
 g.drawImage(img,0,0);
 const parts=[];
 if(id==='dragos'){
  // Clip away visible stray pixels outside the dragon's actual silhouette.
  const contour=[[0,0],[1,0],[1,.255],[.98,.285],[.955,.305],[.955,.405],[.925,.44],[.79,.445],[.745,.56],[.74,.70],[.89,.91],[.91,1],[0,1]];
  g.globalCompositeOperation='destination-in';cinemaPoly(g,contour,img.width,img.height);g.fillStyle='white';g.fill();g.globalCompositeOperation='source-over';
  const wing=cinemaLayer(body,spec.wing.poly),jaw=cinemaLayer(body,spec.jaw.poly);
  const legs=[
   {name:'rearFar',pivot:[.445,.671],poly:[[.405,.655],[.50,.65],[.54,.79],[.54,.925],[.395,.95],[.391,.80]]},
   {name:'frontFar',pivot:[.665,.585],poly:[[.62,.572],[.71,.56],[.74,.72],[.87,.88],[.88,.97],[.72,.97],[.60,.78]]},
   {name:'rearNear',pivot:[.335,.585],poly:[[.27,.55],[.40,.55],[.41,.70],[.35,.83],[.35,.98],[.21,1],[.21,.80],[.245,.72]]},
   {name:'frontNear',pivot:[.515,.56],poly:[[.46,.545],[.57,.54],[.60,.71],[.64,.94],[.64,1],[.48,1],[.45,.81]]}
  ];
  // Build masks from the same texture, before subtracting them from the torso.
  const legParts=legs.map(p=>[p.name,cinemaLayer(body,p.poly),p]);
  for(const [name,part,shape] of [['wing',wing,spec.wing],['jaw',jaw,spec.jaw],...legParts]){
   g.globalCompositeOperation='destination-out';cinemaPoly(g,shape.poly,img.width,img.height);g.fillStyle='white';g.fill();parts.push({name,img:part,pivot:shape.pivot});
  }
 }else{
  const arm=cinemaLayer(img,spec.arm),e=spec.elbow[0];
  const upper=cinemaLayer(arm,[[0,0],[e+.016,0],[e+.016,1],[0,1]]),lower=cinemaLayer(arm,[[e-.016,0],[1,0],[1,1],[e-.016,1]]);
  g.globalCompositeOperation='destination-out';cinemaPoly(g,spec.arm,img.width,img.height);g.fillStyle='white';g.fill();
  parts.push({name:'arm',img:upper,pivot:spec.pivot},{name:'forearm',img:lower,pivot:spec.elbow});
  const hs=cinemaHeadSpecs[id];
  if(hs){const head=cinemaLayer(img,hs.poly);cinemaPoly(g,hs.poly,img.width,img.height);g.fill();parts.push({name:'head',img:head,pivot:hs.pivot});}
 }
 g.globalCompositeOperation='source-over';
 const rig={body,parts,spec};cinemaRigCache.set(img,rig);return rig;
}
function cinemaRotatePoint(p,origin,a){const dx=p[0]-origin[0],dy=p[1]-origin[1],s=Math.sin(a),c=Math.cos(a);return [origin[0]+dx*c-dy*s,origin[1]+dx*s+dy*c];}
function cinemaStep(t,amount){
 const phase=t*2.15*Math.PI*2;
 return [0,1].map(i=>{const a=phase+i*Math.PI;return {x:Math.cos(a)*amount*.063,lift:Math.max(0,Math.sin(a))*amount*.045};});
}
function cinemaContactStep(progress,cycles,distance,amount){
 const u=Math.max(0,Math.min(1,progress)),cycle=u*cycles;
 return [0,1].map(i=>{
  const q=(cycle+i*.5)%1,stance=q<.5;
  // While planted, compensate precisely for linear root travel.
  const x=stance?(0.25-q)*distance/cycles:gateMix(-.25,.25,gateEase((q-.5)*2))*distance/cycles;
  const lift=stance?0:Math.sin(Math.PI*(q-.5)*2)**2;
  return {x:x*amount,lift:lift*amount};
 });
}
function cinemaPaintBody(c,img,w,h,t,walk,dragon,gait=null,knee=.68){
 if(walk<.015||dragon){c.drawImage(img,0,0,w,h);return;}
 // Two lower-leg regions shear around their knee line; the upper body and
 // fabric stay intact. Lift only the swinging foot, leave the other planted.
 const split=.48,S=gait?cinemaContactStep(gait.progress,gait.cycles,gait.distance,walk).map(v=>({x:v.x/w,lift:v.lift*.052})):cinemaStep(t,walk),iy=Math.round(img.height*knee),ix=Math.round(img.width*split);
 c.drawImage(img,0,0,img.width,iy,0,0,w,h*knee+.4);
 for(let i=0;i<2;i++){
  const sx=i?ix:0,sw=i?img.width-ix:ix,dx=i?w*split:0,dw=i?w*(1-split):w*split;
  const foot=S[i],lower=h*(1-knee);
  c.save();c.translate(dx,h*knee);c.transform(1,0,foot.x*w/lower,1-foot.lift*h/lower,0,0);
  c.drawImage(img,sx,iy,sw,img.height-iy,0,0,dw+.3,lower+.3);c.restore();
 }
}
function cinemaAction(f){
 const ready=gateEase(f.charge||0),follow=gateEase(f.release||0)*(1-gateEase((f.releaseAge||0)/1.0));
 return Math.max(ready,follow);
}
function cinemaRigPose(c,rig,id,t,f,x,y,w,h,light){
 const {spec,body,parts}=rig,dragon=id==='dragos',motion=cinemaActorMotion(t,f,id),walk=motion.walk;
 const phase=t*2.15*Math.PI*2,beat=Math.sin(phase),breath=Math.sin(t*1.3)*h*.0016;
 const bob=walk*(1-Math.cos(phase*2))*h*.007,lean=motion.lean+walk*beat*.016;
 const root=[x-spec.anchor*w+motion.weight*w,y-h-bob+breath];let emitter=[x,y-h*.65];
 c.save();c.translate(root[0]+spec.anchor*w,root[1]+h);c.rotate(lean);c.translate(-spec.anchor*w,-h);
 c.imageSmoothingEnabled=true;c.imageSmoothingQuality='high';
 if(dragon){
  const gait=f.gait,cycle=gait?gait.progress*gait.cycles:t*2.15;
  const stride=phase=>{const q=(cycle+phase)%1;return walk*(q<.5?gateMix(.11,-.11,q*2):gateMix(-.11,.11,gateEase((q-.5)*2)));};
  // Opposite front/hind limbs form a diagonal gait; draw the far legs behind.
  for(const [name,phase] of [['rearFar',.5],['frontFar',0]])cinemaJoint(c,parts.find(p=>p.name===name),w,h,stride(phase));
  cinemaJoint(c,parts.find(p=>p.name==='wing'),w,h,motion.wing+walk*beat*.035);
  cinemaPaintBody(c,body,w,h,t,walk,true);
  for(const [name,phase] of [['rearNear',0],['frontNear',.5]])cinemaJoint(c,parts.find(p=>p.name===name),w,h,stride(phase));
  cinemaJoint(c,parts.find(p=>p.name==='jaw'),w,h,motion.jaw);
  emitter=[.955*w,.32*h];
 }else{
  cinemaPaintBody(c,body,w,h,t,walk,false,f.gait,id==='prince'?.69:id==='princess'?.83:.86);
  const armAngle=spec.idle*motion.shoulder+walk*beat*.10,elbowAngle=motion.elbow;
  const pivot=[spec.pivot[0]*w,spec.pivot[1]*h],elbow=[spec.elbow[0]*w,spec.elbow[1]*h],tip=[spec.tip[0]*w,spec.tip[1]*h];
  c.save();c.translate(...pivot);c.rotate(armAngle);c.translate(-pivot[0],-pivot[1]);
  c.drawImage(parts[0].img,0,0,w,h);
  cinemaJoint(c,parts[1],w,h,elbowAngle);
  c.restore();
  emitter=cinemaRotatePoint(cinemaRotatePoint(tip,elbow,elbowAngle),pivot,armAngle);
  cinemaJoint(c,parts.find(p=>p.name==='head'),w,h,motion.head);
 }
 const local=cinemaRotatePoint(emitter,[spec.anchor*w,h],lean);c.restore();
 return [root[0]+local[0],root[1]+local[1]];
}
// King key poses: draw ONE opaque texture at a time; register landmarks as
// weight transfers through the feet. No dissolve, no ghosted face.
const cinemaKingProfiles={
 sit:{height:.77,ys:[0,.17,.31,.49,.71,1],xs:[.54,.53,.51,.51,.51,.50]},
 rise:{height:.88,ys:[0,.18,.33,.50,.71,1],xs:[.48,.47,.49,.49,.49,.50]},
 stand:{height:1,ys:[0,.16,.26,.45,.70,1],xs:[.57,.57,.60,.59,.55,.50]},
 shield:{height:1,ys:[0,.17,.28,.45,.70,1],xs:[.52,.51,.57,.57,.55,.50]},
 kneel:{height:1,ys:[.38,.49,.60,.71,.85,1],xs:[.75,.72,.66,.60,.53,.50]}
};
let cinemaKingBuffer=null;
function cinemaKingBlend(c,a,ak,b,bk,q,x,y,h,t,lean=0,walk=0){
 if(!cinemaReady(a)||!cinemaReady(b))return false;
 q=Math.max(0,Math.min(1,q));const pa=cinemaKingProfiles[ak],pb=cinemaKingProfiles[bk];
 if(q<.001||q>.999){const [img,p]=q<.001?[a,pa]:[b,pb];paintCinematicSprite(c,img,x,y,h*p.height*img.width/img.height,h*p.height,t,{lean,walk,sway:.45});return true;}
 const C=720,K=420,buf=cinemaKingBuffer||(cinemaKingBuffer=cinemaCanvas(C,C)),g=buf.getContext('2d');if(!g)return false;
 g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,C,C);g.globalCompositeOperation='source-over';
 const twA=K*pa.height*a.width/a.height,twB=K*pb.height*b.width/b.height;
 const targets=pa.ys.map((v,i)=>gateMix((v-1)*pa.height,(pb.ys[i]-1)*pb.height,q)*K);
 const targetX=pa.xs.map((v,i)=>gateMix((v-.5)*twA,(pb.xs[i]-.5)*twB,q));
 for(const [img,profile,ww] of [q<.5?[a,pa,twA]:[b,pb,twB]]){
  g.globalCompositeOperation='source-over';g.globalAlpha=1;
  for(let i=0;i<profile.ys.length-1;i++){
   // Sliced only at anatomical landmarks; height and horizontal registration
   // interpolate together rather than stretching an entire face.
   const sy=profile.ys[i]*img.height,eh=(profile.ys[i+1]-profile.ys[i])*img.height;
   const destY=C-54+targets[i],dh=targets[i+1]-targets[i];
   const sx0=C/2-ww/2+targetX[i]-(profile.xs[i]-.5)*ww,sx1=C/2-ww/2+targetX[i+1]-(profile.xs[i+1]-.5)*ww;
   if(eh>0&&dh>0){g.save();g.translate(sx0,destY);g.transform(1,0,(sx1-sx0)/dh,1,0,0);g.drawImage(img,0,sy,img.width,eh,0,0,ww,dh+.25);g.restore();}
  }
 }
 g.globalAlpha=1;g.globalCompositeOperation='source-over';c.save();c.translate(x,y);c.rotate(lean);const z=h/K;c.drawImage(buf,-C/2*z,-(C-54)*z,C*z,C*z);c.restore();return true;
}

function cinematicHero(c,id,t,f,x,y,scale,angle,light=0){
 const dragon=id==='dragos',cast=cinematicImages[id+'-cast'];
 const baseEquip=id==='prince'?['cape','crown']:id==='princess'?['crown']:[];
 const customGear=id!=='dragos'&&save.equip.some(e=>!baseEquip.includes(e));
 if(id==='custom'||customGear||!cinemaReady(cast)){
  const shade=v=>{const a=customColor(v,[.5,.5,.5]);return '#'+a.map((k,i)=>Math.round(Math.max(0,Math.min(1,k*(.94+light*.10)+light*[.14,.06,.02][i]))*255).toString(16).padStart(2,'0')).join('')};
  paintCustomAvatar(c,gateHeroParts(id,t,f),x,y,scale,angle,shade,.13);
  return dragon?[x+scale*.85,y-scale*1.19]:[x+scale*.66,y-scale*1.48];
 }
 const h=scale*(dragon?1.68:2.28),w=h*cast.width/cast.height,rig=cinemaRig(cast,id);
 if(rig)return cinemaRigPose(c,rig,id,t,f,x,y,w,h,light);
 paintCinematicSprite(c,cast,x,y,w,h,t);
 return [x+w*.42,y-h*.78];
}
function cinematicDust(c,t,inside,heat=0){
 c.save();
 // Sparse backlit dust, grounded shadows and gentle drifting embers; not a heavy particle overlay.
 for(let i=0;i<24;i++){
  const q=(gateRandom(i+620)+t*.036)%1,x=gateRandom(i+330)*1600+Math.sin(t*.8+i)*12,y=180+q*620;
  gateGlow(c,x,y,1.3+gateRandom(i+950)*2,inside?'#ffe6b7':'#f6dfbd',(.045+.04*Math.sin(t+i)**2)*(1+heat*.2));
 }
 if(inside){
  c.globalCompositeOperation='screen';
  for(let i=0;i<3;i++){const x=[408,680,1308][i],d=150+Math.sin(t*.4+i)*16,g=c.createLinearGradient(x-80,80,x+d+100,740);g.addColorStop(0,'#ffdea800');g.addColorStop(.48,'#ffd6880a');g.addColorStop(1,'#ffcf9000');c.fillStyle=g;c.beginPath();c.moveTo(x-55,90);c.lineTo(x+45,90);c.lineTo(x+d+150,750);c.lineTo(x+d-100,750);c.closePath();c.fill()}
 }
 c.restore();
}
function cinematicGrade(c,left,top,w,h,heat=0,cool=0){
 c.save();c.beginPath();c.rect(left,top,w,h);c.clip();
 const edge=c.createRadialGradient(left+w*.52,top+h*.49,h*.17,left+w*.52,top+h*.49,Math.max(w,h)*.69);
 edge.addColorStop(0,'#130d0900');edge.addColorStop(.72,'#1610150c');edge.addColorStop(1,'#08060b65');c.fillStyle=edge;c.fillRect(left,top,w,h);
 if(heat>0){c.globalCompositeOperation='screen';const g=c.createRadialGradient(left+w*.5,top+h*.56,0,left+w*.5,top+h*.56,w*.65);g.addColorStop(0,'rgba(250,106,38,'+(heat*.045)+')');g.addColorStop(1,'#ef7a2000');c.fillStyle=g;c.fillRect(left,top,w,h)}
 if(cool>0){c.globalCompositeOperation='screen';const g=c.createRadialGradient(left+w*.5,top+h*.54,0,left+w*.5,top+h*.54,w*.65);g.addColorStop(0,'rgba(110,145,250,'+(cool*.028)+')');g.addColorStop(1,'#617cfc00');c.fillStyle=g;c.fillRect(left,top,w,h)}
 c.restore();
}

// Hand-authored scene performance: anticipation, action, follow-through,
// contact and recovery. No generated in-between poses or randomized acting.
function cinemaKeyPose(keys,t){
 if(t<=keys[0][0])return keys[0].slice(1);
 for(let i=1;i<keys.length;i++)if(t<=keys[i][0]){
  const a=keys[i-1],b=keys[i],q=gateEase((t-a[0])/(b[0]-a[0]));
  return a.slice(1).map((v,j)=>gateMix(v,b[j+1],q));
 }
 return keys[keys.length-1].slice(1);
}
// Shoulder, elbow, body pitch, head pitch, weight transfer.
const cinemaCastKeys=[[-2,1,-.12,0,0,0],[-1.03,1,-.15,.016,.018,-.012],[-.80,.75,-.66,.038,-.045,-.035],[-.48,.49,-.80,.050,-.04,-.025],[-.24,.12,-.22,-.022,.025,.012],[0,0,0,-.052,.035,.025],[.13,-.08,.10,-.04,.01,.025],[.42,.09,-.12,-.012,.003,.012],[.78,.65,-.48,.025,.025,-.008],[1.26,1,-.13,0,0,0],[2,1,-.12,0,0,0]];
function cinemaActorMotion(t,f,id){
 const dragon=id==='dragos',walk=Math.max(0,Math.min(1,f.walkMotion??0));
 const q=f.actionTime!==undefined?f.actionTime:(f.charge>0?gateMix(-1.0,-.12,gateEase(f.charge)):-2);
 const pose=cinemaKeyPose(cinemaCastKeys,q);
 if(dragon){
  const hold=f.dragonHold??1.8;
  const [neck,jaw,wing]=cinemaKeyPose([[-2,0,-.30,.075],[-.78,.03,-.29,.07],[-.44,.075,-.25,-.035],[-.20,-.025,-.08,-.09],[0,-.055,0,-.075],[.22,-.015,.035,-.035],[hold,0,.01,-.02],[hold+.35,.04,-.26,.045],[hold+.75,0,-.30,.075]],q);
  return {walk,shoulder:0,elbow:0,lean:neck,head:0,weight:0,jaw,wing};
 }
 return {walk,shoulder:pose[0],elbow:pose[1],lean:pose[2],head:pose[3],weight:pose[4],jaw:0,wing:0};
}
function cinemaSpeech(name,elapsed){
 const a=cinemaSpeechEnvelopes[name];if(!a||elapsed<0||elapsed>=a.length*.04)return 0;
 const i=Math.floor(elapsed/.04),q=elapsed/.04-i;return gateMix(a[i],a[i+1]||0,q);
}
function cinemaFacePatch(c,img,w,h,kind,t,voice=0){
 if(kind==='guard'){
  // Keep the original mouth, teeth and beard texture; compress the open mouth
  // on quiet syllables, without creating an artificial black talking hole.
  const x=.437*w,ww=.105*w,top=.235*h,bottom=.335*h;
  const y1=.249*h,y2=.296*h,mid=(y1+y2)/2,half=(y2-y1)*(.13+.37*voice);
  const a=mid-half,b=mid+half;
  for(const [sy,ey,dy,ey2] of [[top,y1,top,a],[y1,y2,a,b],[y2,bottom,b,bottom]]){
   c.drawImage(img,x/w*img.width,sy/h*img.height,ww/w*img.width,(ey-sy)/h*img.height,x,dy,ww,ey2-dy+.3);
  }
  return;
 }
 if(kind==='king'&&voice>.025){
  // The face is in three-quarter profile. Very small jaw movement follows the
  // real recording envelope, with a restrained dark lip seam.
  const x=.493*w,y=.103*h,rx=.015*w,ry=(.0013+.0040*voice)*h;
  c.save();c.globalAlpha=.72*voice;c.fillStyle='#3c2521';c.translate(x,y);c.rotate(-.08);c.beginPath();c.ellipse(0,0,rx,ry,0,0,Math.PI*2);c.fill();c.restore();
 }
}
const cinemaHeadSpecs={
 prince:{pivot:[.475,.174],poly:[[.32,0],[.55,0],[.57,.14],[.52,.185],[.43,.20],[.34,.16]]},
 princess:{pivot:[.405,.196],poly:[[.22,0],[.48,0],[.49,.17],[.44,.215],[.34,.20],[.25,.25],[.22,.19]]},
 witch:{pivot:[.451,.185],poly:[[.31,0],[.56,0],[.57,.14],[.51,.205],[.39,.21],[.33,.16]]},
 court:{pivot:[.457,.179],poly:[[.33,0],[.55,0],[.57,.135],[.51,.19],[.41,.2],[.35,.16]]}
};
const cinemaKingRigCache=new WeakMap(),cinemaGuardRigCache=new WeakMap();
function cinemaCutParts(img,parts){
 const body=cinemaCanvas(img.width,img.height),g=body.getContext('2d');if(!g)return null;g.drawImage(img,0,0);
 const out={body,parts:{}};
 for(const [name,spec] of Object.entries(parts)){
  out.parts[name]={img:cinemaLayer(img,spec.poly),pivot:spec.pivot};
  g.globalCompositeOperation='destination-out';cinemaPoly(g,spec.poly,img.width,img.height);g.fillStyle='white';g.fill();
 }
 g.globalCompositeOperation='source-over';return out;
}
function cinemaJoint(c,part,w,h,rotation,offset=[0,0],after=null){
 if(!part?.img)return;
 const x=part.pivot[0]*w,y=part.pivot[1]*h;
 c.save();c.translate(x+offset[0],y+offset[1]);c.rotate(rotation);c.translate(-x,-y);
 c.drawImage(part.img,0,0,w,h);if(after)after();c.restore();
}
function cinemaPaintGuardActor(c,img,x,y,w,h,t,f){
 let rig=cinemaGuardRigCache.get(img);
 if(!rig){rig=cinemaCutParts(img,{arm:{pivot:[.245,.456],poly:[[0,.43],[.38,.405],[.40,.56],[.34,.70],[.29,.96],[.12,.96],[0,.69]]}});if(rig)cinemaGuardRigCache.set(img,rig);}
 const [point,nod]=cinemaKeyPose([[0,.05,0],[.95,.05,0],[1.18,-.075,-.035],[1.52,-.14,.015],[2.12,-.09,0],[2.58,-.16,-.024],[3.1,-.07,0],[3.75,.025,.01],[4.3,.05,0]],t);
 const voice=cinemaSpeech('guard',t-1.3);
 c.save();c.translate(x-w/2,y-h);c.rotate(nod*.23);
 if(rig){c.drawImage(rig.body,0,0,w,h);cinemaJoint(c,rig.parts.arm,w,h,point);}else c.drawImage(img,0,0,w,h);
 cinemaFacePatch(c,img,w,h,'guard',t,voice);c.restore();
}
function cinemaPaintKingActor(c,img,x,y,w,h,t,f,walk=0){
 let rig=cinemaKingRigCache.get(img);
 if(!rig){rig=cinemaCutParts(img,{arm:{pivot:[.375,.192],poly:[[0,.105],[.402,.145],[.421,.24],[.364,.35],[.25,.44],[.10,.44],[0,.29]]},head:{pivot:[.548,.147],poly:[[.44,0],[.69,0],[.70,.117],[.65,.17],[.55,.18],[.46,.14]]}});if(rig)cinemaKingRigCache.set(img,rig);}
 const speech=t-kingVoiceStart,voice=cinemaSpeech('king',speech);
 const [gesture,head,body]=cinemaKeyPose([[-4.5,-.88,0,0],[-1,-.88,-.015,0],[-.25,-.4,.018,.018],[.15,-.54,-.01,0],[.75,-.27,.018,-.012],[1.5,-.19,-.02,-.01],[2.72,-.44,-.01,0],[3.3,-.67,0,.012],[4,-.43,-.015,0],[5.2,-.18,.025,-.018],[6.5,-.19,-.015,-.012],[7.25,-.06,0,0],[8.2,-.72,0,0]],speech);
 const shield=f.shield||0,rot=gateMix(gesture,.12,gateEase(shield)),recoil=f.recoil||0;
 c.save();c.translate(x,y);c.rotate(body+recoil*.045);c.translate(-w/2,-h);
 if(rig){
  cinemaPaintBody(c,rig.body,w,h,t,walk,false,null,.91);cinemaJoint(c,rig.parts.arm,w,h,rot);
  cinemaJoint(c,rig.parts.head,w,h,head,[0,0],()=>cinemaFacePatch(c,img,w,h,'king',t,voice));
 }else {c.drawImage(img,0,0,w,h);cinemaFacePatch(c,img,w,h,'king',t,voice);}
 c.restore();
}
const cinemaSpeechEnvelopes={guard:[0.0,0.0,0.0,0.0,0.84,1.0,1.0,1.0,0.91,0.51,0.03,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.11,0.37,1.0,1.0,1.0,0.87,0.71,0.19,0.78,0.7,0.55,0.2,0.0,0.04,0.99,1.0,1.0,0.31,0.0,0.0,0.39,0.55,0.82,0.57,0.51,0.39,1.0,1.0,1.0,0.94,0.56,0.4,0.19,0.0,0.0,0.0,0.0,0.0,0.0],king:[0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.44,1.0,1.0,1.0,1.0,1.0,1.0,1.0,1.0,1.0,1.0,1.0,1.0,0.92,1.0,1.0,0.77,0.7,0.67,0.58,0.43,0.44,0.22,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.54,0.59,0.84,1.0,1.0,0.85,0.46,0.17,0.62,1.0,1.0,1.0,1.0,1.0,1.0,0.88,0.71,0.63,0.48,0.52,0.23,0.18,0.0,0.0,0.05,0.34,0.25,0.25,0.21,0.04,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.74,1.0,1.0,1.0,1.0,1.0,1.0,0.37,0.2,0.84,0.97,1.0,1.0,1.0,0.68,0.41,0.29,0.0,0.0,0.26,0.08,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.32,0.65,0.54,0.48,0.25,0.0,0.6,0.9,0.51,0.0,0.0,0.0,0.76,0.86,0.7,0.43,0.34,0.37,0.11,0.0,0.0,0.18,0.13,0.02,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.12,0.52,0.47,0.0,0.79,0.45,0.8,0.72,0.72,0.46,0.39,0.27,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0]};

// Designed flame shapes: hot core, tapered envelope and directional streaks.
// A small reflected glow supports the drawing, rather than hiding the actor.
function cinemaFireBolt(c,ox,oy,tx,ty,progress,t,scale=1){
 const q=Math.max(0,Math.min(1,progress)),x=gateMix(ox,tx,q),y=gateMix(oy,ty,q)-Math.sin(q*Math.PI)*24;
 const angle=Math.atan2(ty-oy-24*Math.PI*Math.cos(q*Math.PI),tx-ox),r=(15+5*Math.sin(q*Math.PI))*scale,L=(50+35*q)*scale;
 c.save();c.globalCompositeOperation='screen';gateGlow(c,x,y,r*3.1,'#ff852a',.26);c.restore();
 c.save();c.translate(x,y);c.rotate(angle);
 const k=Math.sin(t*21)*r*.16;
 const draw=(rad,len,col,shift)=>{
  c.fillStyle=col;c.beginPath();c.moveTo(rad*.8,0);
  c.bezierCurveTo(rad*.7,-rad,-rad*.65,-rad*1.03,-len*.60,-rad*.55+k+shift);
  c.quadraticCurveTo(-len*.86,-rad*.46,-len,shift);
  c.quadraticCurveTo(-len*.68,rad*.30,-len*.35,rad*.51-k+shift);
  c.bezierCurveTo(-rad*.5,rad*1.06,rad*.8,rad,rad*.8,0);c.fill();
 };
 draw(r,L,'#b94722',0);draw(r*.75,L*.77,'#f28a2b',0);draw(r*.52,L*.51,'#ffd36a',0);draw(r*.26,L*.22,'#fff5cf',0);
 for(let i=0;i<5;i++){const s=(q*2+i/5)%1,dx=-r-s*L,dy=Math.sin(i*2.7+t*11)*r*s;c.strokeStyle=i%2?'#f7b24e':'#f7d795';c.globalAlpha=(1-s)*.82;c.lineWidth=1.6*scale;c.beginPath();c.moveTo(dx,dy);c.lineTo(dx-6*scale,dy+1.6*scale);c.stroke();}
 c.restore();
}
function cinemaFlameBreath(c,ox,oy,tx,ty,age,strength,t){
 if(strength<=.001||age<0)return;
 const full=Math.hypot(tx-ox,ty-oy),front=gateEase(age/.45),len=full*front;
 if(len<2)return;
 c.save();c.translate(ox,oy);c.rotate(Math.atan2(ty-oy,tx-ox));c.globalAlpha*=strength;
 const ribbon=(width,col,phase)=>{
  c.fillStyle=col;c.beginPath();c.moveTo(0,-2);
  for(let i=1;i<=16;i++){const q=i/16,x=q*len,w=2+width*q*(.72+.28*Math.sin(q*15-t*9+phase));c.lineTo(x,-w*(1-.5*q)+Math.sin(q*11-t*7+phase)*q*width*.26);}
  c.quadraticCurveTo(len+8,0,len,width*.28);
  for(let i=16;i>=0;i--){const q=i/16,x=q*len,w=2+width*q*(.73+.27*Math.cos(q*16-t*8+phase));c.lineTo(x,w*(1-.5*q)+Math.sin(q*11-t*7+phase)*q*width*.26);}
  c.closePath();c.fill();
 };
 ribbon(42,'#bd4925',0);ribbon(28,'#ed8629',1);ribbon(17,'#ffd069',2);ribbon(7,'#fff0c1',3);
 for(let i=0;i<9;i++){const q=((age*1.7+i/9)%1)*front,x=q*full,y=Math.sin(t*9+i*2.1)*q*26;c.globalAlpha=strength*Math.sin(Math.PI*q)*.8;c.strokeStyle='#ffdc87';c.lineWidth=1.5+q;c.beginPath();c.moveTo(x,y);c.lineTo(x-7-q*12,y-2);c.stroke();}
 c.restore();
}
