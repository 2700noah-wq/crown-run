'use strict';
// Original Crown Run creature: copper scales, jade membranes, charcoal horns,
// broad four-legged body and a luminous bronze crest.
function dragosParts(time,pose){
 const parts=[],red=[.65,.18,.10],rust=[.40,.085,.065],bronze=[.77,.43,.16],jade=[.12,.47,.42],light=[.29,.68,.55],horn=[.20,.22,.21],claw=[.91,.73,.43];
 const orb=(tag,center,w,h,d,color,pitch=0)=>parts.push({tag,kind:'sphere',center,w,h,d,color,pitch});
 const rod=(tag,a,b,w,d,color)=>parts.push({tag,kind:'rod',a,b,w,d,color});
 const membrane=(tag,points,color)=>parts.push({tag,kind:'panel',points,color});
 const a=pose.air,s=pose.sliding,ground=pose.height,flight=Math.min(1,a*2.7),gait=Math.sin(time*15)*(1-flight)*(1-s);
 const bodyY=ground+.76-.43*s+.055*Math.abs(gait),bodyZ=.10*s,headY=bodyY+.41*(1-s)+.08,headZ=bodyZ+.57+.23*s;
 const body=[0,bodyY,bodyZ],head=[0,headY,headZ],neck=[0,bodyY+.12,bodyZ+.39];
 orb('body',body,.65,.56,1.10,red);orb('belly',[0,bodyY-.15,bodyZ+.07],.52,.32,.94,bronze);
 orb('haunch',[0,bodyY-.01,bodyZ-.39],.62,.49,.59,rust);
 rod('neck',neck,head,.40,.38,red);orb('head',head,.51,.42,.55,red);
 orb('muzzle',[0,headY-.09,headZ+.25],.40,.23,.47,rust);for(const side of [-1,1])orb('brow',[side*.19,headY+.115,headZ+.12],.16,.10,.24,red);orb('jaw',[0,headY-.18,headZ+.23],.35,.13,.43,bronze);
 for(const side of [-1,1]){
  const x=side*.205;
  orb('eye',[x,headY+.025,headZ+.15],.105,.115,.095,[.99,.78,.26]);orb('pupil',[x*1.10,headY+.025,headZ+.17],.032,.085,.055,[.10,.10,.08]);
  orb('nostril',[side*.12,headY-.055,headZ+.455],.055,.035,.035,rust);
  const hornA=[side*.19,headY+.16,headZ-.11],hornB=[side*.29,headY+.31-.13*s,headZ-.30],hornC=[side*.32,headY+.33-.13*s,headZ-.42];
  rod('horn',hornA,hornB,.105,.10,horn);rod('horn-tip',hornB,hornC,.055,.05,horn);
  // Four independently articulated limbs. Tuck in flight and extend forward during a belly slide.
  for(const end of [-1,1]){
   const z=bodyZ+end*.36,phase=gait*side*end,root=[side*.24,bodyY-.05,z],knee=[side*(.29+.10*s),bodyY-.30+.13*flight+.14*s,z+.12+phase*.18],foot=[side*(.29+.13*s),Math.max(ground+.09,bodyY-.57+.25*flight+.30*s),z-.11+phase*.25+.34*s];
   rod('upper-leg',root,knee,.22,.22,red);orb('joint',knee,.22,.22,.22,rust);rod('lower-leg',knee,foot,.16,.17,red);orb('foot',foot,.23,.13,.31,rust);
   for(const toe of [-1,1])orb('claw',[foot[0]+toe*.056,foot[1]-.015,foot[2]+.135],.065,.055,.12,claw);
  }
  // Wings unfold with two powerful beats over a jump, then tuck tightly against the torso on slide.
  const beat=flight*Math.sin(time*19),spread=(.36+.56*flight)*(1-s)+.06*s,raise=(.38+.30*beat+.22*flight)*(1-s)+.045*s;
  const root=[side*.25,bodyY+.19,bodyZ+.22],wrist=[side*(.30+spread*.55),bodyY+raise,bodyZ-.02-.23*s],tip=[side*(.31+spread),bodyY+raise*.76,bodyZ-.40-.36*s];
  const finger1=[side*(.28+spread*.84),bodyY+raise*.18,bodyZ-.74-.20*s],finger2=[side*(.25+spread*.45),bodyY+raise*.03,bodyZ-.64-.18*s],base=[side*.25,bodyY+.10,bodyZ-.35];
  membrane('wing-leading',[root,wrist,base],light);const inset=(a,b,k)=>a.map((v,i)=>v+(b[i]-v)*k),scallop=(a,b)=>{const q=inset(a,b,.5);return inset(q,wrist,.18)};membrane('wing-middle',[wrist,tip,scallop(tip,finger1),finger1,base],jade);membrane('wing-trailing',[base,finger1,scallop(finger1,finger2),finger2],jade.map(v=>v*.76));
  rod('wing-arm',root,wrist,.105,.10,rust);rod('wing-spar',wrist,tip,.065,.060,bronze);rod('wing-spar',wrist,finger1,.055,.05,bronze);rod('wing-spar',wrist,finger2,.044,.04,rust);
 }
 let tail=[0,bodyY-.02,bodyZ-.60];for(let i=1;i<=5;i++){
  const t=i/5,n=[Math.sin(time*5-t*3)*.10*t*(1-s),bodyY-.07+.30*t*t*(1-s),bodyZ-.60-t*.86],r=.25*(1-t*.87);
  rod('tail',tail,n,r,r,rust);orb('tail-joint',n,r,r,r,red);tail=n;
 }
 for(let i=0;i<5;i++){const z=bodyZ+.27-i*.22,y=bodyY+.26-(i>2?(i-2)*.025:0);rod('crest',[0,y,z],[0,y+.13*(1-.65*s),z-.07],.11,.085,bronze);for(const side of [-1,1])orb('scale-plate',[side*.13,y-.045,z-.045],.15,.075,.17,i%2?rust:bronze)}
 return parts;
}
function dragosEffectPose(time,pose){
 const parts=dragosParts(time,pose),at=tag=>parts.find(p=>p.tag===tag).center;
 const head=at('head'),body=at('body');
 return {...pose,hip:body,shoulder:[0,body[1]+.20,body[2]+.20],head:[head[0],head[1],head[2]+.27]};
}
function dragosTriangleVertices(points){
 const data=[];for(let i=1;i<points.length-1;i++){const a=points[0],b=points[i],c=points[i+1],u=b.map((v,j)=>v-a[j]),v=c.map((v,j)=>v-a[j]),n=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]],l=Math.hypot(...n);if(l<1e-8)continue;const norm=n.map(v=>v/l);for(const p of [a,b,c])data.push(...p,...norm);for(const p of [a,c,b])data.push(...p,...norm.map(v=>-v));}return data;
}
function paintDragosPortraits(){
 for(const target of document.querySelectorAll('.dragos-portrait')){
  const c=target.getContext('2d');if(!c)continue;
  const w=target.width,h=target.height;const bg=c.createRadialGradient(w*.52,h*.43,5,w*.52,h*.43,w*.65);bg.addColorStop(0,'#426655');bg.addColorStop(1,'#12231d');c.fillStyle=bg;c.fillRect(0,0,w,h);
  paintCustomAvatar(c,dragosParts(.2,{air:.32,sliding:0,height:0}),w*.50,h*.83,Math.min(w*.34,h*.49),-.70);
 }
}
