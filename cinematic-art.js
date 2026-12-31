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
  for(const [name,part,shape] of [['wing',wing,spec.wing],['jaw',jaw,spec.jaw]]){
   g.globalCompositeOperation='destination-out';cinemaPoly(g,shape.poly,img.width,img.height);g.fillStyle='white';g.fill();parts.push({name,img:part,pivot:shape.pivot});
  }
 }else{
  const arm=cinemaLayer(img,spec.arm);g.globalCompositeOperation='destination-out';cinemaPoly(g,spec.arm,img.width,img.height);g.fillStyle='white';g.fill();
  parts.push({name:'arm',img:arm,pivot:spec.pivot});
 }
 g.globalCompositeOperation='source-over';
 const rig={body,parts,spec};cinemaRigCache.set(img,rig);return rig;
}
function cinemaRotatePoint(p,origin,a){const dx=p[0]-origin[0],dy=p[1]-origin[1],s=Math.sin(a),c=Math.cos(a);return [origin[0]+dx*c-dy*s,origin[1]+dx*s+dy*c];}
function cinemaStep(t,amount){
 const phase=t*2.15*Math.PI*2;
 return [0,1].map(i=>{const a=phase+i*Math.PI;return {x:Math.cos(a)*amount*.063,lift:Math.max(0,Math.sin(a))*amount*.045};});
}
function cinemaPaintBody(c,img,w,h,t,walk,dragon){
 if(walk<.015||dragon){c.drawImage(img,0,0,w,h);return;}
 // Two lower-leg regions shear around their knee line; the upper body and
 // fabric stay intact. Lift only the swinging foot, leave the other planted.
 const knee=.68,split=.48,S=cinemaStep(t,walk),iy=Math.round(img.height*knee),ix=Math.round(img.width*split);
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
 const {spec,body,parts}=rig,dragon=id==='dragos',action=cinemaAction(f);
 const walk=Math.max(0,Math.min(1,f.walkMotion??0));
 const step=Math.sin(t*2.15*Math.PI*2),breath=Math.sin(t*1.65)*h*.0022;
 const bob=walk*(1-Math.cos(t*2.15*Math.PI*4))*h*.007,lean=(dragon?-.028:-.018)*action+walk*step*.014;
 const root=[x-spec.anchor*w,y-h-bob+breath];let emitter=[x,y-h*.65];
 c.save();c.translate(root[0]+spec.anchor*w,root[1]+h);c.rotate(lean);c.translate(-spec.anchor*w,-h);
 c.imageSmoothingEnabled=true;c.imageSmoothingQuality='high';
 const armAngle=spec.idle===undefined?0:spec.idle*(1-action)+Math.sin(t*2.1)*.025*(1-action)-Math.sin(Math.PI*action)*.04;
 const wingAngle=dragon?.105*(1-action)+Math.sin(t*1.8)*.026+walk*step*.014:0,jawAngle=dragon?-.29*(1-action)+Math.sin(t*13)*.018*action:0;
 const drawPart=(part,a)=>{
  const p=[part.pivot[0]*w,part.pivot[1]*h];c.save();c.translate(...p);c.rotate(a);c.translate(-p[0],-p[1]);c.drawImage(part.img,0,0,w,h);c.restore();
 };
 if(dragon)drawPart(parts.find(p=>p.name==='wing'),wingAngle);
 cinemaPaintBody(c,body,w,h,t,walk,dragon);
 if(dragon){drawPart(parts.find(p=>p.name==='jaw'),jawAngle);emitter=[.955*w,.32*h];}
 else {drawPart(parts[0],armAngle);emitter=cinemaRotatePoint([spec.tip[0]*w,spec.tip[1]*h],[spec.pivot[0]*w,spec.pivot[1]*h],armAngle);}
 const local=cinemaRotatePoint(emitter,[spec.anchor*w,h],lean);c.restore();
 return [root[0]+local[0],root[1]+local[1]];
}
// One opaque actor layer for transitions of the king: weighted premultiplied
// texture compositing avoids the transparent double-exposure of two sprites.
// Head and torso landmarks stay registered while the body changes height.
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
 for(const [img,profile,ww,alpha] of [[a,pa,twA,1-q],[b,pb,twB,q]]){
  g.globalCompositeOperation='lighter';g.globalAlpha=alpha;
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
 edge.addColorStop(0,'#130d0900');edge.addColorStop(.62,'#16101512');edge.addColorStop(1,'#08060b9a');c.fillStyle=edge;c.fillRect(left,top,w,h);
 if(heat>0){c.globalCompositeOperation='screen';const g=c.createRadialGradient(left+w*.5,top+h*.56,0,left+w*.5,top+h*.56,w*.65);g.addColorStop(0,'rgba(250,106,38,'+(heat*.065)+')');g.addColorStop(1,'#ef7a2000');c.fillStyle=g;c.fillRect(left,top,w,h)}
 if(cool>0){c.globalCompositeOperation='screen';const g=c.createRadialGradient(left+w*.5,top+h*.54,0,left+w*.5,top+h*.54,w*.65);g.addColorStop(0,'rgba(110,145,250,'+(cool*.045)+')');g.addColorStop(1,'#617cfc00');c.fillStyle=g;c.fillRect(left,top,w,h)}
 c.restore();
}
