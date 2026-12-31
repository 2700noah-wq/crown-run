/* v1.2 cinematic art direction — illustrated characters, optical lighting & textured effects.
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
// Row-based pose deformation prevents every body from looking like a rigid sticker.
// Bottom edge remains anchored; upper body and cloth follow the breathing/casting motion.
function paintCinematicSprite(c,img,x,y,w,h,t,opts={}){
 if(!cinemaReady(img)||w<1||h<1)return;
 c.save();const parentAlpha=c.globalAlpha,opacity=opts.alpha===undefined?1:opts.alpha;
 c.globalAlpha=parentAlpha*opacity;
 if(c.globalAlpha<=.002){c.restore();return;}
 const power=opts.light||0,walk=opts.walk||0,sway=opts.sway===undefined?1:opts.sway;
 const direction=opts.direction||1;
 const lean=opts.lean||0,breath=Math.sin(t*2.7)*1.0*sway,bob=Math.abs(Math.sin(t*11))*walk*3;
 c.translate(x,y-bob);c.scale(direction,1);c.rotate(lean);
 c.imageSmoothingEnabled=true;c.imageSmoothingQuality='high';
 if('filter' in c)c.filter='brightness('+Math.round(94+power*26)+'%) saturate('+Math.round(94+power*8)+'%)';
 const strips=12,top=-h;
 for(let i=0;i<strips;i++){
  const a=i/strips,b=(i+1)/strips,mid=(a+b)*.5;
  const dx=(Math.sin(t*2.1+mid*1.8)*1.8*sway+walk*Math.sin(t*10+mid*2)*2.1)*(1-mid);
  const dy=breath*(1-mid)*(1-mid),sy=Math.floor(a*img.height),ey=Math.min(img.height,Math.ceil(b*img.height)+1);
  const dyHeight=(ey-sy)/img.height*h+.32;
  if(walk>.02&&mid>.62){
   const amount=(mid-.62)/.38*walk,half=Math.floor(img.width/2);
   for(let side=0;side<2;side++){const k=side?1:-1,sx=side?half:0,sw=side?img.width-half:half,phase=t*11+side*Math.PI;
    const stepX=amount*Math.sin(phase)*w*.024,stepY=amount*Math.max(0,Math.sin(phase))*h*.018;
    c.drawImage(img,sx,sy,sw,ey-sy,-w/2+sx/img.width*w+dx+stepX,top+a*h+dy-stepY,sw/img.width*w+.4,dyHeight);
   }
  }else c.drawImage(img,0,sy,img.width,ey-sy,-w/2+dx,top+a*h+dy,w,dyHeight);
 }
 c.restore();
}
function cinematicHero(c,id,t,f,x,y,scale,angle,light=0){
 const dragon=id==='dragos',art=cinematicImages[id+'-idle'],cast=cinematicImages[id+'-cast'];
 // Preserve the actual personal body measurements, hair and equipped outfit.
 const baseEquip=id==='prince'?['cape','crown']:id==='princess'?['crown']:[];
 const customGear=id!=='dragos'&&save.equip.some(e=>!baseEquip.includes(e));
 if(id==='custom'||customGear||!cinemaReady(art)||!cinemaReady(cast)){
  const shade=v=>{const a=customColor(v,[.5,.5,.5]);return '#'+a.map((k,i)=>Math.round(Math.max(0,Math.min(1,k*(.90+light*.16)+light*[.21,.09,.02][i]))*255).toString(16).padStart(2,'0')).join('')};
  paintCustomAvatar(c,gateHeroParts(id,t,f),x,y,scale,angle,shade,.13);
  return dragon?[x+scale*.85,y-scale*1.19]:[x+scale*.66,y-scale*1.48];
 }
 const blend=cinemaWeight(Math.max(f.charge||0, (f.release||0)*(1-cinemaWeight((f.releaseAge||0)/.9))*.80));
 const h=scale*(dragon?1.68:2.28),w=h*art.width/art.height,w2=h*cast.width/cast.height;
 const anchors=cinematicBodyAnchors[id]||[.5,.42],idleX=x+(.5-anchors[0])*w,castX=x+(.5-anchors[1])*w2;
 const walk=(f.approach||0)>0?Math.min(1,Math.sin(Math.PI*Math.min(1,f.approach))+.18):0;
 const sway=1+blend*.25,lean=dragon?-.012*blend:-.019*blend;
 if(blend<.999)paintCinematicSprite(c,art,idleX,y,w,h,t,{alpha:1-blend,light,walk,sway,lean});
 if(blend>.001)paintCinematicSprite(c,cast,castX,y,w2,h,t,{alpha:blend,light,walk,sway,lean});
 // Hand/muzzle position is authored per sprite, in normalized image coordinates.
 const emitter=cinematicAnchors[id]||[.93,.36];
 return [x+(emitter[0]-anchors[1])*w2,y-(1-emitter[1])*h];
}
const cinematicAnchors={prince:[.95,.18],princess:[.94,.16],court:[.95,.16],witch:[.95,.17],dragos:[.965,.28]};
const cinematicBodyAnchors={prince:[.57,.46],princess:[.50,.39],court:[.5,.43],witch:[.5,.43],dragos:[.63,.60]};
function cinematicDust(c,t,inside,heat=0){
 c.save();
 // Sparse backlit dust, grounded shadows and gentle drifting embers; not a heavy particle overlay.
 for(let i=0;i<36;i++){
  const q=(gateRandom(i+620)+t*.036)%1,x=gateRandom(i+330)*1600+Math.sin(t*.8+i)*12,y=180+q*620;
  gateGlow(c,x,y,1.3+gateRandom(i+950)*2,inside?'#ffe6b7':'#f6dfbd',(.07+.07*Math.sin(t+i)**2)*(1+heat*.2));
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
 if(heat>0){c.globalCompositeOperation='screen';const g=c.createRadialGradient(left+w*.5,top+h*.56,0,left+w*.5,top+h*.56,w*.65);g.addColorStop(0,'rgba(250,106,38,'+(heat*.12)+')');g.addColorStop(1,'#ef7a2000');c.fillStyle=g;c.fillRect(left,top,w,h)}
 if(cool>0){c.globalCompositeOperation='screen';const g=c.createRadialGradient(left+w*.5,top+h*.54,0,left+w*.5,top+h*.54,w*.65);g.addColorStop(0,'rgba(110,145,250,'+(cool*.09)+')');g.addColorStop(1,'#617cfc00');c.fillStyle=g;c.fillRect(left,top,w,h)}
 c.restore();
}
