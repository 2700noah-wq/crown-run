/* Crown Run v0.9.2 – handcrafted stylized assets, light and scene detail.
   All decoration is visual only, never registered as a gameplay obstacle. */
const qualityThemes={
 meadow:{road:[.61,.49,.32],haze:'#b4c6b2',sun:'#ffe2a1',ambient:'#9bacbf',detail:'#d7c08d',land:[.41,.57,.27]},
 forest:{road:[.43,.34,.23],haze:'#95b8a2',sun:'#e5e9ae',ambient:'#79aab0',detail:'#8c9460',land:[.24,.42,.25]},
 castle:{road:[.49,.48,.43],haze:'#a8a2a3',sun:'#f6ce9b',ambient:'#9bafce',detail:'#ad9877',land:[.38,.40,.42]},
 mountain:{road:[.48,.5,.5],haze:'#bdcfd5',sun:'#f3f5dd',ambient:'#9abdd1',detail:'#c3cfcc',land:[.49,.56,.58]},
 cave:{road:[.30,.35,.40],haze:'#435c72',sun:'#8ddce3',ambient:'#718eae',detail:'#74c7d6',land:[.21,.31,.39]},
 desert:{road:[.73,.54,.32],haze:'#e9bc91',sun:'#ffe9ac',ambient:'#cf9c9b',detail:'#edc486',land:[.74,.51,.28]},
 dimension:{road:[.40,.29,.58],haze:'#695c96',sun:'#e3c2ff',ambient:'#a0a2e8',detail:'#c8abf1',land:[.45,.31,.65]}
};
// Restrict render resolution, rather than reducing scene quality on high-DPI phones.
function qualityDpr(w,h,dpr=1){return Math.max(.65,Math.min(dpr||1,1.8,Math.sqrt(2350000/Math.max(1,w*h))))}
function qualityLOD(z){const detail=graphicsDetail();return z<24*detail?2:z<64*detail?1:0}
function qualitySection(n,side){const r=artRandom((n+100000)*1387+(side+2)*1139);return Array.from({length:12},r)}
function qualityGeometry(create){
 const out={},cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
 const sub=(a,b)=>a.map((v,i)=>v-b[i]);const norm=v=>{let l=Math.hypot(...v)||1;return v.map(n=>n/l)};
 const tri=(m,a,b,c,n)=>{n=n||norm(cross(sub(b,a),sub(c,a)));if(Math.hypot(...n)<.001)return;for(const p of [a,b,c])m.push(...p,...n)};
 const quad=(m,a,b,c,d,n)=>{tri(m,a,b,c,n);tri(m,a,c,d,n)};
 // A tapered ring mesh with multiple rings, irregular silhouettes, genuine facet normals.
 function lathe(profile,n,seed,jag=0){
  const r=artRandom(seed),radii=Array.from({length:n},()=>1+(r()-.5)*jag),m=[];
  const point=(j,k)=>{let a=j*Math.PI*2/n,[y,rad,zScale=1]=profile[k];return [Math.cos(a)*rad*radii[j%n],y,Math.sin(a)*rad*radii[j%n]*zScale]};
  for(let k=0;k<profile.length-1;k++)for(let j=0;j<n;j++){let a=point(j,k),b=point(j,k+1),c=point(j+1,k+1),d=point(j+1,k);quad(m,a,b,c,d)}
  for(let j=0;j<n;j++){tri(m,[0,profile[0][0],0],point(j,0),point(j+1,0),[0,-1,0]);const k=profile.length-1;tri(m,[0,profile[k][0],0],point(j+1,k),point(j,k),[0,1,0])}
  return m;
 }
 out['q-rock']=lathe([[-.5,.20],[-.35,.49],[.14,.47],[.42,.34],[.5,.03]],9,92,.42);
 out['q-leaf']=lathe([[-.5,.04],[-.34,.40],[-.04,.52],[.26,.43],[.48,.17],[.53,.015]],13,18,.27);
 out['q-trunk']=lathe([[-.5,.53],[-.4,.34],[.15,.23],[.5,.13]],11,45,.24);
 out['q-pine']=lathe([[-.5,.51],[-.39,.45],[-.28,.35],[-.17,.41],[0,.28],[.1,.30],[.27,.15],[.29,.19],[.5,.012]],12,621,.16);
 out['q-roof']=lathe([[-.5,.5],[-.37,.48],[.08,.27],[.39,.09],[.5,.008]],12,80,.035);
 out['q-crystal']=lathe([[-.5,.17],[-.34,.47],[.25,.42],[.5,.003]],6,55,.15);
 out['q-barrel']=lathe([[-.5,.39],[-.44,.43],[-.13,.50],[.13,.50],[.44,.43],[.5,.39]],16,79,.02);
 out['q-coat']=lathe([[-.5,.51,.73],[-.31,.45,.8],[.0,.38,.76],[.33,.42,.83],[.5,.47,.86]],16,11,0);
 out['q-boot']=lathe([[-.5,.48,.9],[-.32,.50,1],[-.06,.40,.91],[.44,.35,.82],[.5,.30,.8]],12,22,0);
 const crown=[];
 for(let i=0;i<24;i++){
   const a=i*Math.PI/12,b=(i+1)*Math.PI/12,top=j=>j%4===0?.5:j%4===2?-.01:.17;
   const pt=(t,r,y)=>[Math.cos(t)*r,y,Math.sin(t)*r];
   quad(crown,pt(a,.48,-.5),pt(a,.48,top(i)),pt(b,.48,top(i+1)),pt(b,.48,-.5));
   quad(crown,pt(b,.40,-.5),pt(b,.40,top(i+1)),pt(a,.40,top(i)),pt(a,.40,-.5));
   quad(crown,pt(a,.48,top(i)),pt(a,.40,top(i)),pt(b,.40,top(i+1)),pt(b,.48,top(i+1)));
 }out['q-crown']=crown;
 const arch=[];for(let i=0;i<18;i++){let a=i*Math.PI/18,b=(i+1)*Math.PI/18,p=(t,r,z)=>[Math.cos(t)*r,Math.sin(t)*r,z];quad(arch,p(a,.42,-.5),p(a,.5,-.5),p(b,.5,-.5),p(b,.42,-.5),[0,0,-1]);quad(arch,p(a,.42,.5),p(b,.42,.5),p(b,.5,.5),p(a,.5,.5),[0,0,1]);quad(arch,p(a,.5,-.5),p(a,.5,.5),p(b,.5,.5),p(b,.5,-.5));quad(arch,p(a,.42,-.5),p(b,.42,-.5),p(b,.42,.5),p(a,.42,.5))}
 out['q-arch']=arch;
 const grass=[],r=artRandom(529);for(let i=0;i<17;i++){let a=r()*Math.PI*2,x=(r()-.5)*.8,z=(r()-.5)*.8,h=.24+r()*.65,w=.035+r()*.035;tri(grass,[x-w*Math.cos(a),0,z-w*Math.sin(a)],[x+w*Math.cos(a),0,z+w*Math.sin(a)],[x+Math.cos(a)*.18,h,z+Math.sin(a)*.18],[0,.75,-.66]);tri(grass,[x+w*Math.cos(a),0,z+w*Math.sin(a)],[x-w*Math.cos(a),0,z-w*Math.sin(a)],[x+Math.cos(a)*.18,h,z+Math.sin(a)*.18],[0,.75,.66])}out['q-grass']=grass;
 const banner=[];for(let i=0;i<8;i++){let a=i/8-.5,b=(i+1)/8-.5,z=x=>Math.sin(x*11)*.065,bot=x=>-.5+Math.abs(x)*.27;quad(banner,[a,.5,z(a)],[a,bot(a),z(a)],[b,bot(b),z(b)],[b,.5,z(b)],[0,0,-1])}out['q-banner']=banner;
 out['q-shadow']=[-.5,0,-.5,0,1,0,.5,0,-.5,0,1,0,.5,0,.5,0,1,0,-.5,0,-.5,0,1,0,.5,0,.5,0,1,0,-.5,0,.5,0,1,0];
 return Object.fromEntries(Object.entries(out).map(([id,m])=>[id,create(m)]));
}
function qualityMaterial(code,fn){const old=materialCode;materialCode=code;try{fn()}finally{materialCode=old}}
function qualityShadow(x,y,z,w,l,alpha=.55){
 const old=modelOpacity;modelOpacity=alpha*old;
 gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);gl.depthMask(false);
 qualityMaterial(9,()=>draw('q-shadow',x,y,z,w,1,l,[.09,.12,.15]));
 gl.depthMask(true);gl.disable(gl.BLEND);modelOpacity=old;
}
function qualityTree(x,z,seed,type){
 const v=qualitySection(seed,x<0?-1:1),L=qualityLOD(z),s=.80+v[1]*.48,forest=type==='forest',base=forest?[.17,.34,.23]:[.30,.47,.18];
 if(L>0)qualityShadow(x,-.145,z,5*s,4*s,.56);
 qualityMaterial(4,()=>draw('q-trunk',x,1.75*s,z,.94*s,3.8*s,.83*s,[.36,.23,.15],v[2]*6));
 if(forest&&v[0]>.46){
  for(let j=0;j<3;j++)draw('q-pine',x,2.7*s+j*1.25*s,z,(3.8-j*.65)*s,3.1*s,(3.8-j*.65)*s,[base[0]+j*.035,base[1]+j*.04,base[2]+j*.02],j*.25);return;
 }
 const lobes=[[0,4.2,0,4.4,3.5],[-1.2,3.9,.15,2.8,2.7],[1.2,4.35,-.3,2.8,3.0],[.15,5.65,.18,2.7,2.4],[-.5,4.5,-1.2,2.7,2.7],[.55,3.7,1.1,2.6,2.2],[1.65,4.9,.4,1.9,1.9]];
 for(let i=0;i<(L===2?lobes.length:L===1?5:3);i++){const [dx,y,dz,w,h]=lobes[i],shade=.88+v[(i+3)%v.length]*.34;qualityMaterial(5,()=>draw('q-leaf',x+dx*s,y*s,z+dz*s,w*s,h*s,w*.87*s,base.map(c=>c*shade),v[i]*6))}
}
function qualityRock(x,z,w,h,col,seed){
 const v=qualitySection(seed, x<0?-1:1);qualityMaterial(6,()=>draw('q-rock',x,h*.34,z,w,h,w*.66,col,v[0]*Math.PI*2));
}
function qualityTower(x,z,h,w=5){
 qualityMaterial(3,()=>{cyl(x,h*.47,z,w,h*.94,w,[.63,.61,.53]);cyl(x,h*.87,z,w*1.12,h*.10,w*1.12,[.74,.69,.58])});
 draw('q-roof',x,h+h*.14,z,w*1.22,h*.36,w*1.22,[.24,.33,.41]);
 cyl(x,h+h*.35,z,.12,h*.16,.12,[.78,.60,.28]);
 for(let j=0;j<2;j++){box(x,h*(.42+j*.23),z-w*.5-.035,w*.17,h*.16,.10,[.12,.19,.24]);draw('q-arch',x,h*(.50+j*.23),z-w*.5-.13,w*.32,h*.27,.2,[.80,.75,.62])}
}
function qualityPalace(z){
 qualityMaterial(3,()=>{box(0,7.3,z+10,25,14.6,9,[.70,.66,.57]);box(0,14.9,z+11,26,1.0,10,[.81,.75,.61]);box(0,12,z+16,12,24,9,[.70,.67,.59])});
 for(const s of [-1,1]){qualityTower(s*14,z+7,20,6);qualityTower(s*7,z+17,28,5.6);qualityTower(s*5,z+4,15,4.2);
  for(let j=0;j<3;j++){const x=s*(4.4+j*3);box(x,9.5,z+5.4,1.0,4,.1,[.16,.22,.29]);draw('q-arch',x,11.35,z+5.3,1.55,2,.2,[.87,.79,.63])}
  draw('q-banner',s*9,8,z+5.1,2.0,4.1,.7,[.55,.12,.22]);box(s*9,8.5,z+4.98,.65,.65,.07,[.93,.72,.28],Math.PI*.25);
 }
 box(0,3.1,z+5.35,6.2,6.2,.26,[.20,.15,.13]);draw('q-arch',0,6.1,z+5.1,7.6,6.5,.35,[.90,.80,.62]);
 for(let s of [-1,1])box(s*3.47,3.15,z+5.08,.55,6.3,.4,[.85,.76,.61]);
}
function qualityScenery(type,x,z,n,side){
 const v=qualitySection(n,side),L=qualityLOD(z),pal=qualityThemes[type];
 if(type==='meadow'||type==='forest'){
  qualityTree(x+v[0]*side*2,z,n,type);
  if(L>0){
   const gx=side*(lanes*1.05+1.05+v[2]*1.3);
   qualityMaterial(5,()=>draw('q-grass',gx,-.14,z-4,1.5,.7+v[3]*.4,1.9,pal.land,v[1]*6));
   draw('q-leaf',gx+side*1.15,.38,z-1,1.8,.85,1.3,[.28,.43,.20],v[2]*5);
   if(L===2){for(let j=0;j<2;j++){const xx=side*(lanes*1.05+.47+j*.46),zz=z-4+v[j]*4;draw('q-grass',xx,-.13,zz,.8,.55,.9,[.40,.57,.20],v[j]*5);ball(xx,.30,zz,.16,.13,.16,j%2?[.89,.59,.22]:[.95,.86,.54])}}
  }
 }else if(type==='castle'){
  const wall=side*(lanes*1.05+4.6);
  qualityMaterial(3,()=>{box(wall,4.0,z,2.7,8,16,[.49,.48,.44]);box(wall-side*1.5,4.6,z,1.1,9.2,1.85,[.67,.63,.54]);box(wall-side*1.55,8.65,z,1.4,.45,2.1,[.75,.71,.61]);box(wall,8.1,z,3.0,.38,16,[.66,.61,.52])});
  if(L>0){const xx=wall-side*1.4;box(xx,4.4,z-4,.18,4,1.6,[.20,.23,.29]);draw('q-banner',xx-side*.16,4.8,z-4,1.5,3.2,.6,[.49,.12,.22],side*Math.PI/2);box(xx-side*.1,3.0,z+3,.3,.85,.3,[.29,.27,.25]);ball(xx-side*.35,3.55,z+3,.25,.6,.25,[1,.68,.22]);}
 }else if(type==='mountain'){
  qualityRock(x+side*2,z,7+v[0]*4,5+v[1]*5,[.46,.53,.57],n);
  draw('q-rock',x+side*2,4.2+v[1],z,4.4,3.5,4.7,[.82,.88,.90],v[0]*3);
  if(L>0){draw('q-pine',side*(lanes*1.05+2.0),1.6,z-3,2.2,3.6,2.2,[.29,.43,.40],v[0]*5);qualityRock(side*(lanes*1.05+.7),z+1,1.2,.8,[.52,.60,.63],n);}
 }else if(type==='cave'){
  qualityRock(x+side*1.0,z,7.2,8.6,[.24,.34,.43],n);
  draw('q-rock',x,6.8,z,6,6.1,6.4,[.19,.28,.37],v[0]*5);
  for(let i=0;i<(L>0?4:2);i++){let xx=side*(lanes*1.05+1.3+i*.55),h=.9+v[i]*2.6;draw('q-crystal',xx,h*.36,z-2+i*.9,.68,h,.72,i%2?[.26,.65,.80]:[.40,.82,.92],v[i]*6,.16*(i-1))}
  if(L>0)draw('q-crystal',x,5.3,z-3,1.6,3.8,1.5,[.24,.43,.57],v[4]*6,Math.PI);
 }else if(type==='desert'){
  draw('q-rock',x+side*4,.75,z,14,2.8+v[0],13,[.77,.57,.34],v[1]*2);
  const xx=side*(lanes*1.05+2.2),h=1.6+v[1]*1.7;qualityMaterial(4,()=>draw('q-trunk',xx,h*.50,z,.65,h,.67,[.31,.48,.27],v[0]*6,Math.PI));
  if(L>0){for(let s of [-1,1]){box(xx+s*.38,h*.46,z,.56,.22,.29,[.32,.52,.28]);draw('q-trunk',xx+s*.61,h*.60,z,.34,h*.38,.35,[.39,.56,.30],0,Math.PI)}qualityRock(x- side*2,z-3,2.7,1.3,[.68,.46,.30],n)}
 }else{
  const c=[[.52,.30,.78],[.32,.62,.75],[.79,.40,.66]][dimTheme]||[.52,.30,.78];
  for(let i=0;i<(L>0?3:2);i++){const h=1.5+v[i]*3;draw('q-crystal',x+side*i*.75,h*.7+.4*Math.sin(sim*1.6+n),z+i*1.8,.7+h*.35,h,.8+h*.2,c,sim*.25+i,.19)}
  if(L>0)draw('portal-ring',x,3.8+Math.sin(sim+n)*.5,z,1.3,1.3,1,[.81,.64,.98],sim*.5,.35)
 }
}
function renderQualityWorld(z){
 const type=z.type,pal=qualityThemes[type],w=lanes*2.1,index=Math.floor(local/16),offset=local%16;
 for(let k=-1;k<11;k++){
  const p=k*16-offset,n=index+k;
  qualityMaterial(type==='castle'||type==='mountain'?7:type==='dimension'?8:1,()=>box(0,-.22,p,w,.35,16,pal.road));
  qualityMaterial(2,()=>{box(-w/2-12,-.37,p,24,.4,16,pal.land);box(w/2+12,-.37,p,24,.4,16,pal.land)});
  for(const side of [-1,1]){
   const edge=side*(w/2-.07);box(edge,-.035,p,.13,.13,16,type==='castle'?[.68,.65,.57]:[.54,.48,.33]);
   const v=qualitySection(n,side),x=side*(w/2+3.45+v[0]*2.2);
   if(p<115*graphicsDetail()+30){qualityScenery(type,x,p+7,n,side);qualityLandmark(type,x,p+7,n,side);}
   if(k>=-1&&k<4&&(type==='meadow'||type==='forest')){
    // Weathered roadside stone markers; outside of all three lanes.
    if(n%2===0){qualityRock(side*(w/2+.24),p-2,.6,.33,[.54,.57,.40],n);qualityRock(side*(w/2+.28),p+4,.56,.28,[.60,.62,.48],n+1)}
   }
  }
  for(let l=1;l<lanes;l++)box(laneX(l)-1.05,-.030,p,.025,.025,16,type==='dimension'?[.68,.51,.81]:[.66,.57,.42]);
 }
 if(type==='meadow'||type==='forest'||type==='mountain'){for(let i=0;i<4;i++)for(const side of [-1,1]){
   const x=side*(21+i*12),zz=106+i*12;
   draw('q-rock',x,3+i*1.3,zz,32,14+i*4,24,type==='mountain'?[.53,.65,.72]:[.35,.52,.40],i*.31);
   if(type==='mountain')draw('q-rock',x,11+i*2,zz,18,8+i*2,14,[.83,.90,.93],i*.31);
 }}
 if(type==='meadow')qualityPalace(Math.min(135,Math.max(28,800-local+15)));
 if(type==='mountain'){for(let side of [-1,1])qualityRock(side*6,Math.min(135,800-local+35),12,16,[.42,.54,.59],3)}
}
function qualityAvatarDetails(pose,world,rod,orb,w,cloth,hair,gold,id){
 const dark=cloth.map(c=>c*.56),light=cloth.map(c=>Math.min(1,c*1.24+.09)),tilt=pose.tilt;
 // Leather boot cuffs, stitched trousers and gold vambraces.
 for(const l of pose.legs){const a=l.ankle,b=l.knee;const c=a.map((v,i)=>mixPickup(v,b[i],.35));qualityMaterial(4,()=>rod(a,c,.25,.25,[.26,.16,.12],'q-boot'));rod(c,c.map((v,i)=>mixPickup(v,b[i],.14)),.275,.26,[.64,.45,.24]);}
 for(const a of pose.arms){const q=a.hand.map((v,i)=>mixPickup(v,a.elbow[i],.32));rod(a.hand,q,.19,.185,[.56,.36,.19]);orb(q,.20,.12,.18,gold)}
 if(pose.sliding<.26){
  // Fitted doublet / dress back with a woven panel, gold branching embroidery and brooch.
  const a=[0,pose.shoulder[1]-.11,pose.shoulder[2]-.265],b=[0,pose.hip[1]+.13,pose.hip[2]-.27];qualityMaterial(10,()=>rod(a,b,w*.76,.095,dark,'q-coat'));
  const mid=a.map((v,i)=>mixPickup(v,b[i],.46));
  for(let s of [-1,1]){
    rod([s*w*.29,a[1],a[2]-.035],[s*w*.30,b[1],b[2]-.035],.023,.024,gold);
    rod([s*w*.22,mid[1]+.10,mid[2]-.08],[0,mid[1]-.13,mid[2]-.11],.024,.024,gold);
  }
  orb([0,mid[1]+.07,mid[2]-.12],.16,.19,.075,gold);orb([0,mid[1]+.07,mid[2]-.165],.075,.09,.04,[.73,.13,.26]);
 }
 if(id==='princess'||id==='custom'&&save.custom.style==='Lang'){
  // Individual overlapping swept hair locks rather than a single spherical cap.
  for(let i=-1;i<=1;i++){const root=[i*.13,pose.head[1]+.04,pose.head[2]-.19],end=[i*.13+Math.sin(sim*6+i)*.035,pose.neck[1]-.18,pose.neck[2]-.34];qualityMaterial(4,()=>rod(root,end,.16,.14,hair.map(v=>v*(i===0?1.18:.82)),'q-coat'))}
 }
 if(id==='princess'||id==='prince'||save.equip.includes('crown')){
  const p=[0,pose.head[1]+.31,pose.head[2]];qualityMaterial(11,()=>draw('q-crown',...world(p),.47,.23,.45,[.92,.67,.19],sim*.0));
  orb([0,p[1]-.015,p[2]-.225],.12,.12,.045,[.78,.10,.26]);
 }else if(id==='witch'||id==='court'){
  const p=[0,pose.head[1]+.23,pose.head[2]];if(id==='witch'){cyl(...world(p),.66,.085,.65,dark);draw('q-roof',...world([0,p[1]+.20,p[2]]),.48,.45,.49,cloth);cyl(...world([0,p[1]+.07,p[2]]),.47,.065,.47,gold)}
  else{orb(p,.49,.22,.47,light);orb([0,p[1]+.045,p[2]-.22],.14,.11,.08,gold)}
 }
}

// High-detail Canvas equivalents; sprites are cached and generated only once per zone/variant.
function qualityBackdropDetails(c,w,h,horizon,type,rng){
 const a=worldArt[type];c.save();
 const glow=c.createLinearGradient(0,horizon*.60,0,horizon+h*.17);glow.addColorStop(0,'#ffffff00');glow.addColorStop(.46,qualityThemes[type].haze+'48');glow.addColorStop(1,'#ffffff00');c.fillStyle=glow;c.fillRect(0,horizon*.60,w,h*.36);
 if(type==='meadow'||type==='forest'||type==='mountain'){
  for(let i=0;i<94;i++){const x=i*w/93,y=horizon+(rng()-.5)*h*.024,hh=horizon*(.045+rng()*.105),ww=hh*(type==='forest'?.43:.29);artPoly(c,[[x-ww,y],[x,y-hh],[x+ww,y]],i%2?a.hills[3]+'a8':a.hills[2]+'cc')}
 }
 if(type==='dimension'||type==='cave'){
  for(let i=0;i<70;i++){const x=rng()*w,y=rng()*horizon,r=.35+rng()*1.15;artOval(c,x,y,r,r,a.accent+(i%3?'6b':'cc'));if(i%13===0){c.strokeStyle=a.accent+'80';c.lineWidth=.6;c.beginPath();c.moveTo(x-r*3,y);c.lineTo(x+r*3,y);c.moveTo(x,y-r*3);c.lineTo(x,y+r*3);c.stroke()}}
 }
 c.restore();
}
function qualityFieldDetails(c,w,h,horizon,type,rng){
 const a=worldArt[type];c.save();
 for(let i=0;i<1300;i++){
   const k=Math.pow(rng(),1.28),y=horizon+(h-horizon)*k,x=rng()*w,r=.3+k*(2+rng()*5);
   if(type==='meadow'||type==='forest'){
    artPoly(c,[[x-r*.55,y],[x-r*.28,y-r*1.1],[x,y-r*.33],[x+r*.5,y-r*1.65],[x+r*.45,y]],a.leaf[i%3]+'80');
    if(i%30===0&&k>.35)artOval(c,x+r*.45,y-r*1.5,r*.33,r*.29,i%2?'#e7d77f':'#ecc8b3');
   }else if(type==='desert'){
    artOval(c,x,y,r*1.8,r*.22,i%2?'#ebbf7a55':'#8c56342b');
   }else artPoly(c,[[x-r,y],[x-r*.4,y-r*.65],[x+r*.55,y-r*.56],[x+r,y]],i%2?a.ground[0]+'69':a.ground[1]+'55');
 }
 c.restore();
}
function qualityTreeSprite(c,type,variant,r){
 const a=worldArt[type],forest=type==='forest',P=(ps,col)=>artPoly(c,ps,col),O=(x,y,rx,ry,col)=>artOval(c,x,y,rx,ry,col);
 const trunk=artGradient(c,132,0,186,0,['#33251d','#825d39','#4b3529']);P([[124,420],[149,391],[145,241],[107,190],[113,173],[161,227],[197,153],[211,151],[179,237],[177,391],[199,420],[177,415],[157,423]],trunk);
 for(let j=0;j<14;j++){let x=148+r()*29;c.strokeStyle=j%3?'#3c2b2069':'#cca57e55';c.lineWidth=1+r()*2;c.beginPath();c.moveTo(x,409);c.bezierCurveTo(x-3,350,x+3,300,x-2,237);c.stroke()}
 if(forest&&variant===1){
  for(let i=0;i<6;i++){const y=55+i*48,w=25+i*17;P([[160,y-44],[160+w*.7,y+24],[160+w,y+39],[160,y+26],[160-w,y+39],[160-w*.7,y+24]],artGradient(c,160-w,y-28,160+w,y+35,[a.leaf[0],a.leaf[1],a.leaf[2]]));for(let j=0;j<9;j++){let x=160+(r()-.5)*w*1.6,yy=y+13+r()*18;P([[x-6,yy],[x,yy-7],[x+5,yy+1]],a.leaf[0]+'59')}}
  return;
 }
 // Overlapping asymmetrical canopies, dark underside, fine hand-painted foliage.
 const nodes=[[159,203,100],[95,196,67],[222,188,70],[126,125,70],[190,110,66],[162,61,44],[70,156,40],[251,143,41]];
 for(const [x,y,rx] of nodes){let ry=rx*.73,g=c.createRadialGradient(x-rx*.34,y-ry*.37,3,x,y,rx*1.09);g.addColorStop(0,a.leaf[0]);g.addColorStop(.64,a.leaf[1]);g.addColorStop(1,a.leaf[2]);let pts=[];for(let i=0;i<24;i++){let q=i*Math.PI/12,m=.87+r()*.19;pts.push([x+Math.cos(q)*rx*m,y+Math.sin(q)*ry*m])}P(pts,g);
   for(let j=0;j<39;j++){let ang=r()*Math.PI*2,k=Math.sqrt(r())*.88,xx=x+Math.cos(ang)*rx*k,yy=y+Math.sin(ang)*ry*k,sz=3+r()*8;P([[xx-sz,yy],[xx-sz*.1,yy-sz*.55],[xx+sz*.9,yy-sz*.06],[xx+sz*.1,yy+sz*.36]],(j%3===0?a.leaf[2]:a.leaf[0])+(j%3===0?'5b':'69'))}
 }
}
function qualityRoadDetail2D(c,project,j,d,z){
 if(d< -2||d>42)return;const r=artRandom((j+100000)*351+11),type=z.type;
 for(let i=0;i<7;i++){
  const x=(r()-.5)*5.85,dd=d+r()*3,[sx,y,k]=project(x,dd),rr=Math.max(.4,2.4*k*r());
  if(type==='castle'||type==='mountain'){artPoly(c,[[sx-rr,y],[sx-rr*.3,y-rr*.4],[sx+rr*.45,y-rr*.35],[sx+rr,y]],'#d6d3bc38')}
  else {artOval(c,sx,y,rr*1.4,rr*.36,'#322b2529');artOval(c,sx-rr*.16,y-rr*.16,rr*.7,rr*.25,'#efe0b443')}
 }
 for(const s of [-1,1]){
  const [x,y,k]=project(s*3.18,d+.9),rr=k*7;artOval(c,x,y,rr*1.25,rr*.45,'#182d2245');
  if(type==='meadow'||type==='forest'){for(let i=0;i<2;i++){let [gx,gy,gk]=project(s*(3.25+r()*.48),d+r()*2),sz=gk*10;artPoly(c,[[gx-sz*.6,gy],[gx-sz*.32,gy-sz],[gx,gy-sz*.27],[gx+sz*.5,gy-sz*1.24],[gx+sz*.4,gy]],worldArt[type].leaf[1])}}
 }
}
function qualityAvatar2D(c,pose,screen,scale,colors,id){
 const line=(a,b,width,col)=>{a=screen(a);b=screen(b);c.strokeStyle=col;c.lineWidth=scale*width;c.lineCap='round';c.beginPath();c.moveTo(...a);c.lineTo(...b);c.stroke()};
 const jewel=(p,r,col)=>{const [x,y]=screen(p);artOval(c,x,y,r*scale,r*scale,col)};
 c.save();
 if(pose.sliding<.25){
  const shoulder=pose.shoulder,hip=pose.hip,mid=shoulder.map((v,i)=>mixPickup(v,hip[i],.5));
  const top=screen([0,shoulder[1]-.08,shoulder[2]-.26]),bot=screen([0,hip[1]+.09,hip[2]-.29]);
  artPoly(c,[[top[0]-scale*.18,top[1]],[top[0]+scale*.18,top[1]],[bot[0]+scale*.21,bot[1]],[bot[0]-scale*.21,bot[1]]],artGradient(c,top[0]-scale*.23,0,top[0]+scale*.23,0,[colors[2],colors[1],colors[2]]));
  for(let s of [-1,1]){
   line([s*.19,shoulder[1]-.10,shoulder[2]-.3],[s*.21,hip[1]+.13,hip[2]-.31],.021,'#ddbc75');
   line([s*.14,mid[1]+.10,mid[2]-.31],[0,mid[1]-.13,mid[2]-.34],.024,'#edc67e');
  }
  jewel([0,mid[1]+.04,mid[2]-.36],.083,'#eec577');jewel([0,mid[1]+.04,mid[2]-.38],.044,'#9b2549');
 }
 for(const leg of pose.legs){const p=leg.ankle,q=p.map((v,i)=>mixPickup(v,leg.knee[i],.30));line(p,q,.23,'#4d3025');line(q,q.map((v,i)=>mixPickup(v,leg.knee[i],.13)),.24,'#ad8857')}
 for(const a of pose.arms){const q=a.hand.map((v,i)=>mixPickup(v,a.elbow[i],.32));line(a.hand,q,.16,'#a17a4b')}
 if(id==='witch'||id==='court'){const [x,y]=screen([0,pose.head[1]+.27,pose.head[2]]);if(id==='witch'){artOval(c,x,y,scale*.33,scale*.055,colors[2]);artPoly(c,[[x-scale*.23,y],[x-scale*.12,y-scale*.28],[x+scale*.06,y-scale*.40],[x+scale*.24,y]],artGradient(c,x-scale*.25,0,x+scale*.25,0,colors));artOval(c,x,y-scale*.04,scale*.20,scale*.026,'#e1bd70')}else{artOval(c,x,y,scale*.25,scale*.12,colors[0]);artOval(c,x,y,scale*.065,scale*.055,'#e3c184')}}
 c.restore();
}
