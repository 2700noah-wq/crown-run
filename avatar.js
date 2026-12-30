'use strict';
// The same clothed character geometry drives the editor, WebGL and Canvas fallback.
function customBodyProfile(settings={}){
 const n=k=>{const x=Number(settings[k]??50);return Number.isFinite(x)?Math.max(0,Math.min(100,x))/100:.5};
 const male=settings.sex==='Männlich', muscle=n('muscle'),chest=n('chest'),hip=n('hip'),seat=n('seat');
 const build=male?({Bodybuilder:.10,Gymfreak:.06,Shredded:.025,Durchtrainiert:0,Dünn:-.045}[settings.body]||0):0;
 return {shoulder:(male?.58:.49)+muscle*.18+build,waist:(male?.43:.37)+muscle*.10+build*.4,
 chestWidth:(male?.47:.42)+muscle*.10+chest*.14+build*.6,chestDepth:.31+chest*.25+muscle*.05,
 pelvis:(male?.45:.49)+hip*.30,seatDepth:.33+seat*.28,upperArm:.17+muscle*.15+build*.45,
 forearm:.12+muscle*.10+build*.25,thigh:.21+muscle*.10+hip*.04+build*.25,calf:.18+muscle*.07+build*.15};
}
function customColor(value,fallback){return /^#[0-9a-f]{6}$/i.test(value||'')?[1,3,5].map(i=>parseInt(value.slice(i,i+2),16)/255):fallback}
function customAvatarParts(pose,settings={},equip=[],time=0){
 const p=customBodyProfile(settings),parts=[],skin=customColor(settings.skin,[.78,.60,.46]),hair=customColor(settings.hair,[.27,.14,.08]),cloth=outfitColor(equip,[.67,.67,.59]),pants=[.22,.25,.25],gold=[.87,.66,.30],leather=[.27,.17,.11],dark=cloth.map(x=>x*.63),light=cloth.map(x=>Math.min(1,x*1.12+.05));
 const orb=(tag,center,w,h,d,color)=>parts.push({tag,kind:'sphere',center,w,h,d,color,pitch:['pelvis','chest','shoulders','buckle','waist','upper-torso'].includes(tag)?pose.tilt:0}),rod=(tag,a,b,w,d,color)=>parts.push({tag,kind:'rod',a,b,w,d,color});
 const mix=(a,b,k)=>a.map((v,i)=>v+(b[i]-v)*k),shift=(a,x=0,y=0,z=0)=>[a[0]+x,a[1]+y,a[2]+z];
 const axis=[0,Math.cos(pose.tilt),Math.sin(pose.tilt)],forward=[0,-Math.sin(pose.tilt),Math.cos(pose.tilt)];
 const body=(height,depth=0,x=0)=>[pose.hip[0]+x,pose.hip[1]+axis[1]*height+forward[1]*depth,pose.hip[2]+axis[2]*height+forward[2]*depth];
 // The pelvis and shoulder offsets move complete limb chains without altering bone lengths.
 for(const l of pose.legs){const side=Math.sign(l.hip[0]),dx=side*(p.pelvis*.28-.17),a=shift(l.hip,dx),b=shift(l.knee,dx),c=shift(l.ankle,dx);
  rod('thigh',a,b,p.thigh,p.thigh*.95,pants);orb('knee',b,p.calf,.22,p.calf,pants);rod('calf',b,c,p.calf,p.calf*.96,pants);
  rod('boot',c,mix(c,b,.35),.24,.24,leather);orb('boot-foot',shift(c,0,0,.11),.26,.19,.40,leather);rod('boot-trim',mix(c,b,.30),mix(c,b,.40),.26,.25,gold);
 }
 orb('pelvis',body(-.045,-(p.seatDepth-.33)*.37),p.pelvis,.40,p.seatDepth,pants);
 const upper=body(.405,(p.chestDepth-.31)*.25);
 orb('waist',body(.205),p.waist,.42,.37,cloth);
 orb('upper-torso',body(.36),p.shoulder*.87,.53,.38,cloth);
 orb('chest',upper,p.chestWidth,.40,p.chestDepth,cloth);
 orb('shoulders',body(.53),p.shoulder,.25,.37,cloth);
 // Single fitted garment silhouette, with trim following the outer surface.
 const belt=body(.10);rod('belt',body(.065),body(.13),p.waist*1.11,Math.max(.39,p.seatDepth*.78),leather);
 orb('buckle',body(.10,.22),.15,.095,.065,gold);
 for(const arm of pose.arms){const side=Math.sign(arm.root[0]),dx=side*(p.shoulder*.54-.34),a=shift(arm.root,dx),b=shift(arm.elbow,dx),c=shift(arm.hand,dx);
  orb('pauldron',a,p.upperArm*1.15,.22,p.upperArm*1.02,light);rod('upper-arm',a,b,p.upperArm,p.upperArm*.94,cloth);
  orb('elbow',b,p.forearm*1.12,.18,p.forearm*1.09,dark);rod('forearm',b,c,p.forearm,p.forearm*.92,skin);
  rod('bracer',mix(b,c,.55),mix(b,c,.92),p.forearm*1.12,p.forearm*1.1,leather);orb('hand',c,.17,.19,.17,skin);
 }
 rod('neck',pose.shoulder,pose.neck,.19,.19,skin);orb('head',pose.head,.46,.54,.43,skin);
 // Small facial details are visible only from the appropriate view.
 for(const side of [-1,1]){orb('eye',shift(pose.head,side*.087,.018,.194),.056,.038,.038,[.19,.15,.13]);orb('eye-light',shift(pose.head,side*.086+.009,.024,.213),.014,.014,.012,[.94,.94,.87]);}
 orb('nose',shift(pose.head,0,-.038,.218),.075,.095,.09,skin.map(v=>v*.93));
 if(settings.style!=='Kahl'){orb('hair',shift(pose.head,0,.109,-.025),.49,.34,.45,hair);
  if(settings.style==='Lang')for(const s of [-1,0,1])rod('hair-lock',shift(pose.head,s*.135,.065,-.14),shift(pose.neck,s*.14,-.17,-.26),.17,.16,hair.map(v=>v*(s===0?1.12:.9)));
  if(settings.style==='Zopf'){orb('hair-tie',shift(pose.head,0,.12,-.22),.16,.14,.13,gold);rod('ponytail',shift(pose.head,0,.10,-.27),shift(pose.neck,0,-.16,-.31),.20,.18,hair)}
 }
 if(settings.sex==='Männlich'&&settings.beard!=='Kein'){orb('beard',shift(pose.head,0,settings.beard==='Lang'?-.22:-.15,.13),.30,settings.beard==='Lang'?.31:.15,.20,hair)}
 if(equip.includes('crown')){orb('crown-band',shift(pose.head,0,.25,0),.48,.10,.46,gold);for(let i=0;i<7;i++){const a=i*Math.PI*2/7;orb('crown-point',shift(pose.head,Math.sin(a)*.19,.32,Math.cos(a)*.19),.08,.16,.08,gold)}}
 if(equip.includes('cape'))parts.push(...heroCapeParts(pose,time,p.shoulder,dark));
 return parts;
}
function customPreviewPose(){
 return {hip:[0,.90,0],shoulder:[0,1.53,0],neck:[0,1.63,0],head:[0,1.89,0],tilt:0,sliding:0,air:0,height:0,
 legs:[-1,1].map(s=>({hip:[s*.17,.90,0],knee:[s*.19,.51,0],ankle:[s*.20,.12,0]})),
 arms:[-1,1].map(s=>({root:[s*.34,1.47,0],elbow:[s*.42,1.19,0],hand:[s*.45,.93,.025]}))};
}
function paintCustomAvatar(c,parts,x,ground,scale,angle,tint=v=>v,incline=0){
 const cs=Math.cos(angle),sn=Math.sin(angle),screen=p=>[x+(p[0]*cs+p[2]*sn)*scale,ground-(p[1]+(-p[0]*sn+p[2]*cs)*incline)*scale],depth=p=>-p[0]*sn+p[2]*cs;
 const shade=(col,k)=>tint('#'+col.map(v=>Math.max(0,Math.min(255,Math.round(v*k*255))).toString(16).padStart(2,'0')).join(''));
 const center=o=>o.kind==='panel'?o.points[0].map((_,i)=>o.points.reduce((v,p)=>v+p[i],0)/o.points.length):o.kind==='rod'?o.a.map((v,i)=>(v+o.b[i])/2):o.center;
 const sorted=parts.map((o,i)=>({o,i,z:depth(center(o))})).sort((a,b)=>a.z-b.z||a.i-b.i);
 c.save();for(const {o} of sorted){if(o.kind==='panel'){c.beginPath();o.points.forEach((p,i)=>{const a=screen(p);i?c.lineTo(...a):c.moveTo(...a)});c.closePath();const a=screen(o.points[0]),b=screen(o.points[o.points.length-1]),g=c.createLinearGradient(...a,...b);g.addColorStop(0,shade(o.color,1.11));g.addColorStop(1,shade(o.color,.75));c.fillStyle=g;c.fill();if(!o.tag.startsWith('cape')){c.strokeStyle=shade(o.color,.67);c.lineWidth=Math.max(.6,scale*.012);c.stroke()}continue}const width=Math.hypot(o.w*cs,o.d*sn)*scale;
  if(o.kind==='rod'){const a=screen(o.a),b=screen(o.b);c.beginPath();c.moveTo(...a);c.lineTo(...b);c.lineCap='round';c.lineWidth=Math.max(.5,width);c.strokeStyle=shade(o.color,.63);c.stroke();c.lineWidth=Math.max(.4,width*.79);c.strokeStyle=shade(o.color,1.04);c.stroke()}
  else{const [cx,cy]=screen(o.center),e=projectEllipsoidShape(o.w,o.h,o.d,o.pitch||0,angle,incline),rx=Math.max(.25,e.rx*scale),ry=Math.max(.25,e.ry*scale);const g=c.createRadialGradient(cx-rx*.32,cy-ry*.37,0,cx,cy,Math.max(rx,ry));g.addColorStop(0,shade(o.color,1.23));g.addColorStop(.63,shade(o.color,1));g.addColorStop(1,shade(o.color,.62));c.fillStyle=g;c.beginPath();c.ellipse(cx,cy,rx,ry,e.angle,0,Math.PI*2);c.fill()}
 }c.restore();
}
function renderCustomPreview(target,settings,equip,angle){
 const c=target.getContext('2d');if(!c)return;
 const w=target.width,h=target.height; c.clearRect(0,0,w,h);
 const g=c.createRadialGradient(w*.5,h*.4,8,w*.5,h*.45,w*.66);g.addColorStop(0,'#42604b');g.addColorStop(1,'#111f19');c.fillStyle=g;c.fillRect(0,0,w,h);
 const ground=h*.87,scale=Math.min(w*.63,h*.35),shadow=c.createRadialGradient(w*.5,ground,1,w*.5,ground,scale*.6);shadow.addColorStop(0,'#08120ca0');shadow.addColorStop(1,'#08120c00');c.fillStyle=shadow;c.beginPath();c.ellipse(w*.5,ground,scale*.61,scale*.13,0,0,Math.PI*2);c.fill();
 paintCustomAvatar(c,customAvatarParts(customPreviewPose(),settings,equip),w*.5,ground,scale,angle);
}
