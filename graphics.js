/* Crown Run v0.6 – original stylized fantasy environment art. */
const worldArt={
 meadow:{sky:['#416b99','#84b8cf','#f8e3b2'],hills:['#91a7a5','#648782','#4c7255','#34583d'],ground:['#779552','#435b31'],road:['#d4be89','#90734b'],leaf:['#83a952','#527d38','#284c2e'],accent:'#f2dc98'},
 forest:{sky:['#223943','#507e78','#b8c5a0'],hills:['#78978a','#4e7362','#345a46','#203c33'],ground:['#506e42','#233c2c'],road:['#b9aa78','#64543c'],leaf:['#6d9856','#3d734b','#193d35'],accent:'#b1d5a0'},
 castle:{sky:['#172537','#52617a','#b79b8a'],hills:['#777d85','#5d616b','#434956','#373b44'],ground:['#555e64','#30373d'],road:['#a29d91','#5e6263'],leaf:['#8e9288','#62696a','#3e454c'],accent:'#ffcf7e'},
 mountain:{sky:['#386486','#89bbd1','#edeee1'],hills:['#92afbf','#668798','#526d82','#3f596b'],ground:['#a6b0ad','#596b70'],road:['#b9b8a9','#727d7b'],leaf:['#83a3a0','#416e69','#29474c'],accent:'#edf6f1'},
 cave:{sky:['#091323','#1c3244','#466071'],hills:['#3c5664','#2b4254','#1d3043','#152334'],ground:['#3c505d','#1b2b39'],road:['#87949a','#45515f'],leaf:['#7cd6e3','#448fbc','#304d83'],accent:'#82e5e9'},
 desert:{sky:['#a95f53','#e8a56d','#ffe4af'],hills:['#d9af83','#c48b63','#a96b4a','#88523c'],ground:['#d9a36c','#a16b40'],road:['#efd098','#b3834d'],leaf:['#9ca66a','#66884d','#375b3c'],accent:'#ffdf9a'},
 dimension:{sky:['#150f38','#4d326d','#a077a7'],hills:['#866ba9','#684b90','#493c79','#35275b'],ground:['#6d5090','#352858'],road:['#b49bc7','#685784'],leaf:['#b396f3','#8057b6','#483370'],accent:'#d8c6ff'}
};
function artRandom(seed){let n=seed>>>0;return ()=>{n=(Math.imul(n,1664525)+1013904223)>>>0;return n/4294967296}}
function artGradient(c,x0,y0,x1,y1,stops){const g=c.createLinearGradient(x0,y0,x1,y1);stops.forEach((v,i)=>g.addColorStop(i/(stops.length-1),v));return g}
function artPoly(c,points,fill){c.fillStyle=fill;c.beginPath();points.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath();c.fill()}
function artOval(c,x,y,rx,ry,fill){if(rx<=0||ry<=0)return;c.fillStyle=fill;c.beginPath();c.ellipse(x,y,rx,ry,0,0,Math.PI*2);c.fill()}
let sceneryBackdrop=null,backdropKey='';
function worldBackdrop(w,h,horizon,type){
 const quality=qualityDpr(w,h,window.devicePixelRatio||1),key=[w,h,type,quality].join(':');if(sceneryBackdrop&&backdropKey===key)return sceneryBackdrop;
 const cv=document.createElement('canvas');cv.width=Math.max(1,Math.round(w*quality));cv.height=Math.max(1,Math.round(h*quality));const c=cv.getContext('2d');if(!c)return null;c.setTransform(quality,0,0,quality,0,0);
 const a=worldArt[type], rng=artRandom(963+type.length*37);
 c.fillStyle=artGradient(c,0,0,0,horizon*1.35,a.sky);c.fillRect(0,0,w,h);
 // Soft sun/moon and individually layered clouds, or cave/dimension light.
 const sunX=w*.74,sunY=horizon*.32,rad=Math.min(w,h)*.15;
 let glow=c.createRadialGradient(sunX,sunY,rad*.06,sunX,sunY,rad);glow.addColorStop(0,a.accent+'dd');glow.addColorStop(.33,a.accent+'40');glow.addColorStop(1,a.accent+'00');artOval(c,sunX,sunY,rad,rad,glow);
 if(type!=='cave')artOval(c,sunX,sunY,rad*.13,rad*.13,a.accent);
 for(let i=0;i<11;i++){let x=rng()*w,y=rng()*horizon*.7,s=w*(.06+rng()*.13);if(type==='dimension'||type==='cave'){artOval(c,x,y,1+rng()*1.8,1+rng()*1.5,a.accent+'99');continue}
  for(let j=0;j<5;j++){let cx=x+j*s*.13,cy=y-Math.sin(j*.8)*s*.042,rx=s*(.25+rng()*.12),ry=s*(.05+rng()*.06);let cloud=c.createRadialGradient(cx,cy,1,cx,cy,rx);cloud.addColorStop(0,'#fff3df32');cloud.addColorStop(1,'#fff3df00');artOval(c,cx,cy,rx,ry,cloud)}
 }
 for(let layer=0;layer<4;layer++){const baseline=horizon+(layer-1)*horizon*.055;let pts=[[-w*.1,h]],n=type==='desert'?16:24;
   for(let j=0;j<=n;j++){let x=w*j/n,amp=horizon*(type==='mountain'?.65:.38)/(1+layer*.25),y=baseline-amp*(.13+rng()*.70);if(type==='desert')y=baseline-amp*(.25+.28*Math.sin(j*.75+layer));pts.push([x,y])}
   pts.push([w*1.1,h]);artPoly(c,pts,a.hills[layer]);
   if(type==='mountain'&&layer<2)for(let j=2;j<pts.length-2;j++){let [x,y]=pts[j];if(y<pts[j-1][1]&&y<pts[j+1][1])artPoly(c,[[x,y],[x+(pts[j+1][0]-x)*.36,y+(pts[j+1][1]-y)*.36],[x-3,y+8],[x+(pts[j-1][0]-x)*.36,y+(pts[j-1][1]-y)*.36]],'#e4f1ef')}
 }
 // Warm/cool layered distance haze and small distant flying silhouettes.
 const mist=c.createLinearGradient(0,horizon*.60,0,horizon*1.12);
 mist.addColorStop(0,'#ffffff00');mist.addColorStop(.64,a.accent+'2b');mist.addColorStop(1,'#ffffff00');c.fillStyle=mist;c.fillRect(0,horizon*.60,w,horizon*.52);
 if(type==='meadow'||type==='forest'||type==='mountain'||type==='desert'){
   for(let i=0;i<5;i++){const x=w*(.12+i*.055)+rng()*w*.035,y=horizon*(.26+rng()*.18),r=Math.max(2,w*.004);c.strokeStyle='#283c426e';c.lineWidth=Math.max(.65,w*.0008);c.beginPath();c.moveTo(x-r,y-r*.35);c.quadraticCurveTo(x-r*.42,y-r*.75,x,y);c.quadraticCurveTo(x+r*.42,y-r*.75,x+r,y-r*.35);c.stroke()}
 }
 qualityBackdropDetails(c,w,h,horizon,type,rng);
 if(type==='meadow'||type==='castle'){
   // Distant kingdom silhouette, architectural towers and banners.
   let x=w*.5,base=horizon+3,s=Math.min(w,h)*.062;
   c.fillStyle=artGradient(c,x-s*1.55,0,x+s*1.55,0,['#747d73','#a9a89a','#69736d']);c.fillRect(x-s*1.55,base-s*1.04,s*3.1,s*1.04);for(let j=-4;j<=4;j++){c.fillStyle='#98998a';c.fillRect(x+j*s*.33-s*.10,base-s*1.18,s*.20,s*.19)}artPoly(c,[[x-s*.22,base],[x-s*.22,base-s*.45],[x,base-s*.62],[x+s*.22,base-s*.45],[x+s*.22,base]],'#3c4d4c');
   for(let i=-2;i<=2;i++){let tx=x+i*s*.65,th=s*(1.4+(i%2===0?.45:0)),tw=s*.45;c.fillStyle=artGradient(c,tx-tw/2,0,tx+tw/2,0,['#8d9488','#b9b6a3','#596968']);c.fillRect(tx-tw/2,base-th,tw,th);artPoly(c,[[tx-tw*.7,base-th],[tx,base-th-tw*.75],[tx+tw*.7,base-th]],'#526264');if(i%2===0){c.fillStyle='#685c42';c.fillRect(tx-1,base-th-tw*.75-8,2,9);artPoly(c,[[tx,base-th-tw*.75-8],[tx+tw*.38,base-th-tw*.75-6],[tx,base-th-tw*.75-3]],'#914854')}for(let j=0;j<2;j++){c.fillStyle='#394c50';c.fillRect(tx-tw*.09,base-th+tw*.5+j*tw*.7,tw*.18,tw*.32)}}
 }
 c.fillStyle=artGradient(c,0,horizon,0,h,a.ground);c.fillRect(0,horizon,w,h-horizon);
 // Fixed texture in distant fields, no per-frame randomness.
 for(let i=0;i<70;i++){let y=horizon+(h-horizon)*rng(),x=rng()*w,k=(y-horizon)/(h-horizon),rx=(3+rng()*43)*k+1;let p=c.createRadialGradient(x,y,0,x,y,rx);p.addColorStop(0,i%2?'#fff5b914':'#10282222');p.addColorStop(1,'#10282200');artOval(c,x,y,rx,rx*.26,p)}
 for(let i=0;i<650;i++){let y=horizon+(h-horizon)*Math.pow(rng(),1.7),x=rng()*w,k=(y-horizon)/(h-horizon);c.fillStyle=i%3===0?'#f7e3a617':'#142b2618';c.fillRect(x,y,1+k*7,1+k*2)}
 qualityFieldDetails(c,w,h,horizon,type,rng);
 sceneryBackdrop=cv;backdropKey=key;return cv;
}
const scenerySprites=new Map();
function scenicSprite(type,variant){const key=type+variant;if(scenerySprites.has(key))return scenerySprites.get(key);const cv=document.createElement('canvas');cv.width=480;cv.height=648;const c=cv.getContext('2d');if(!c)return null;c.scale(1.5,1.5);const a=worldArt[type],r=artRandom(48+variant*73+type.length*91),P=(ps,col)=>artPoly(c,ps,col),O=(x,y,rx,ry,col)=>artOval(c,x,y,rx,ry,col);
 if(type==='meadow'||type==='forest'){
  qualityTreeSprite(c,type,variant,r);
 }else if(type==='castle'){
  c.fillStyle=artGradient(c,40,0,280,0,['#353e47','#a29b84','#64676b']);c.fillRect(66,86,188,336);for(let y=107;y<420;y+=28){c.strokeStyle='#303c455c';c.lineWidth=2;c.beginPath();c.moveTo(68,y);c.lineTo(252,y);c.stroke();for(let x=80+(Math.floor(y/28)%2)*28;x<251;x+=56){c.beginPath();c.moveTo(x,y);c.lineTo(x,y+27);c.stroke()}}
  c.fillStyle='#9f9986';c.fillRect(53,76,214,21);for(let j=0;j<4;j++)c.fillRect(53+j*59,49,35,38);for(let y of [145,248]){P([[138,y+57],[138,y+10],[160,y-10],[182,y+10],[182,y+57]],'#26323d');P([[145,y+48],[145,y+15],[160,y+1],[175,y+15],[175,y+48]],'#d3a762')}
  P([[114,105],[206,105],[206,207],[160,235],[114,207]],'#6c343f');P([[151,135],[169,135],[177,154],[160,177],[143,154]],'#e5ba65');
 }else if(type==='desert'){
  O(160,409,130,16,'#9b683c2b');P([[143,408],[139,132],[151,113],[171,114],[184,133],[182,408]],artGradient(c,136,0,190,0,['#35523d','#91a65d','#4d7147']));P([[145,275],[86,275],[68,255],[68,197],[85,188],[100,199],[100,236],[145,236]],'#6a8b4c');P([[177,213],[231,213],[241,194],[241,152],[257,143],[270,157],[270,215],[250,248],[177,248]],'#758e50');for(let j=0;j<6;j++){c.strokeStyle='#2e543755';c.beginPath();c.moveTo(145+j*6,143);c.lineTo(145+j*6,400);c.stroke()}
 }else if(type==='mountain'){
  P([[8,420],[127,142],[169,47],[312,420]],'#536e79');P([[169,47],[312,420],[204,362],[183,212]],'#354e60');P([[169,47],[127,142],[102,199],[144,183],[168,212],[192,171],[221,162]],'#dbe7e4');P([[169,47],[221,162],[192,171],[180,132]],'#b4c8cb');
 }else{
  for(let j=0;j<5;j++){let x=55+j*51,h=115+r()*230,w=22+r()*13,y=420,top=y-h;P([[x-w,y],[x-w,top+36],[x,top],[x+w,top+30],[x+w,y]],a.leaf[1]);P([[x,top],[x+w,top+30],[x+w,y],[x,y]],a.leaf[2]);P([[x-w,top+36],[x,top],[x,top+51]],a.leaf[0]);P([[x-4,top+63],[x+5,top+70],[x+5,y-21],[x-4,y-45]],a.accent+'70')}
 }
 scenerySprites.set(key,cv);return cv;
}
function paintObstacle(c,o,x,y,s,type,t){
 const [name,how,gap]=o.ob,a=worldArt[type],P=(p,col)=>artPoly(c,p,col),O=(x,y,rx,ry,col)=>artOval(c,x,y,rx,ry,col),G=(x1,y1,x2,y2,stops)=>artGradient(c,x1,y1,x2,y2,stops);
 c.save();c.translate(x,y);c.scale(s,s);c.lineJoin='round';
 if(gap){const d=how==='side'?.54:.25;P([[-.49,-d*.1],[-.37,-d], [.35,-d],[.49,-d*.1],[.40,.08],[-.38,.08]],G(0,-d,0,.1,['#0f1b22','#283039','#0a1419']));for(let i=0;i<6;i++)P([[-.45+i*.15,-d*.72],[-.35+i*.15,-d*.73],[-.40+i*.15,-d*.42]],'#a7a093');c.restore();return}
 O(.07,.025,.55,.09,'#14231c50');
 const wood=['#b78a50','#745035','#443429'],stone=['#bbc0ad','#858b7c','#555e59'],sand=['#e0c397','#b38b5d','#795e48'],metal=['#d3c4a0','#827c70','#454b50'];
 const material=type==='desert'?sand:stone;
 function solid(x,y,w,h,depth,pal){P([[x,y-h],[x+depth*.52,y-h-depth*.42],[x+w+depth*.52,y-h-depth*.42],[x+w,y-h]],pal[0]);P([[x+w,y-h],[x+w+depth*.52,y-h-depth*.42],[x+w+depth*.52,y-depth*.42],[x+w,y]],pal[2]);c.fillStyle=G(x,y-h,x+w,y,pal);c.fillRect(x,y-h,w,h)}
 function plank(x,y,w,h){solid(x,y,w,h,.14,wood);c.strokeStyle='#e2b7806a';c.lineWidth=.014;c.beginPath();c.moveTo(x+.04,y-h+.035);c.lineTo(x+w-.04,y-h+.035);c.stroke()}
 function crystal(cx,b,h,w,pal){P([[cx-w,b],[cx-w,b-h*.72],[cx,b-h],[cx+w,b-h*.72],[cx+w,b]],pal[1]);P([[cx-w,b-h*.72],[cx,b-h],[cx,b-h*.63],[cx-w,b]],pal[0]);P([[cx,b-h],[cx+w,b-h*.72],[cx+w,b],[cx,b]],pal[2])}
 if(o.challenge){
  const col=how==='jump'?'#54c8c0':how==='slide'?'#e7b450':'#c94d4c',pal=['#667879','#35494d','#202d32'];
  if(how==='jump'){solid(-.48,0,.96,.40,.19,pal);solid(-.49,-.34,.98,.08,.19,[col,col,'#297b7a'])}
  else if(how==='slide'){for(const sx of [-.48,.37])solid(sx,0,.11,.88,.15,pal);solid(-.49,-.69,.98,.21,.18,[col,col,'#986c32'])}
  else{solid(-.48,0,.96,1.15,.22,pal);solid(-.49,-1.08,.98,.08,.22,[col,col,'#713536'])}
  const yy=how==='jump'?-.21:how==='slide'?-.79:-.62;c.strokeStyle=how==='slide'?'#fff1c1':col;c.lineWidth=.055;c.beginPath();if(how==='side'){c.moveTo(-.15,yy-.15);c.lineTo(.15,yy+.15);c.moveTo(.15,yy-.15);c.lineTo(-.15,yy+.15)}else{const sign=how==='jump'?1:-1;c.moveTo(-.15,yy+.09*sign);c.lineTo(0,yy-.09*sign);c.lineTo(.15,yy+.09*sign)}c.stroke();c.restore();return;
 }
 if(how==='slide'){
  const magical=/Magisch|Nebel|Energie|Feuer|Ranken|Spinnennetz/.test(name);
  if(magical){for(const sx of [-.46,.46])solid(sx-.055,0,.11,.84,.12,material);const col=/Feuer/.test(name)?'#ffae50':/Ranken|Spinnennetz/.test(name)?'#a9d77b':'#9bc7ff';c.shadowColor=col;c.shadowBlur=8;c.strokeStyle=col;c.lineWidth=.07;c.beginPath();c.moveTo(-.45,-.78);for(let i=0;i<10;i++)c.lineTo(-.45+i*.1,-.78+Math.sin(i*1.6+t*4)*.045);c.stroke();c.shadowBlur=0}
  else {for(const sx of [-.47,.36]){solid(sx,0,.11,.92,.16,wood);solid(sx-.04,.04,.19,.12,.15,material)}solid(-.50,-.73,.99,.20,.2,/Stein|Fels|Gitter|Klinge/.test(name)?material:wood);for(let j=0;j<4;j++)O(-.37+j*.24,-.83,.028,.028,'#c7ab73');}
 }else if(/Fass|Krug/.test(name)){
  const h=.63;c.fillStyle=G(-.37,0,.37,0,wood);c.beginPath();c.moveTo(-.28,-h);c.bezierCurveTo(-.44,-.45,-.42,-.15,-.28,0);c.lineTo(.28,0);c.bezierCurveTo(.42,-.15,.44,-.45,.28,-h);c.closePath();c.fill();
  O(0,-h,.29,.09,'#c19562');O(0,-h,.24,.055,'#59422e');for(let i=-2;i<=2;i++){c.strokeStyle='#402e2070';c.lineWidth=.015;c.beginPath();c.moveTo(i*.09,-h+.02);c.quadraticCurveTo(i*.13,-.32,i*.09,0);c.stroke()}for(const yy of [-.49,-.13]){c.strokeStyle='#3c484a';c.lineWidth=.075;c.beginPath();c.ellipse(0,yy,.35,.075,0,0,Math.PI);c.stroke();c.strokeStyle='#d2c19a';c.lineWidth=.014;c.stroke()}
 }else if(/Kiste|Heuwagen|Kistenstapel/.test(name)){
  let h=how==='side'?.55:.58;for(let row=0;row<(how==='side'?2:1);row++){const b=-row*h,w=.82-row*.12,l=-w/2;solid(l,b,w,h,.24,wood);for(let j=1;j<4;j++){c.strokeStyle='#392d255c';c.lineWidth=.018;c.beginPath();c.moveTo(l+j*w/4,b-h+.018);c.lineTo(l+j*w/4,b);c.stroke()}plank(l,b,w,.075);plank(l,b-h+.075,w,.075);plank(l,b,.065,h);plank(l+w-.065,b,.065,h);P([[l+.07,b-.07],[l+.14,b-.07],[l+w-.08,b-h+.07],[l+w-.15,b-h+.07]],'#bb905b');for(const xx of [l+.035,l+w-.035])for(const yy of [b-.035,b-h+.035])O(xx,yy,.018,.018,'#d7c5a5');}
 }else if(/Baumstamm|Wurzel|Ast|Balken/.test(name)){
  solid(-.48,0,.96,.39,.45,wood);O(-.39,-.20,.12,.18,'#c89b5c');for(let i=1;i<4;i++){c.strokeStyle='#624b36';c.lineWidth=.012;c.beginPath();c.ellipse(-.39,-.2,.03*i,.045*i,0,0,Math.PI*2);c.stroke()}for(let j=0;j<4;j++){c.strokeStyle='#ddaa6950';c.lineWidth=.014;c.beginPath();c.moveTo(-.24,-.31+j*.07);c.lineTo(.46,-.29+j*.07);c.stroke()}
 }else if(/Kristall|Magisch|Runen|Energie|Nebel|Feuer/.test(name)){
   const pal=/Feuer/.test(name)?['#fff2a1','#f09d38','#a9422b']:['#c4faff','#67b0e5','#524b9b'];for(let j=-1;j<=1;j++)crystal(j*.26,0,(how==='side'?1.0:.54)*(j===0?1:.66),.14,pal)
 }else if(/Fels|Stein|Schnee|Geröll|Düne|Eis/i.test(name)){
   const h=how==='side'?1.03:.48;P([[-.48,0],[-.46,-h*.55],[-.25,-h],[.12,-h*.91],[.41,-h*.62],[.47,-.04]],material[1]);P([[-.46,-h*.55],[-.25,-h],[.12,-h*.91],[-.08,-h*.55]],material[0]);P([[-.08,-h*.55],[.12,-h*.91],[.41,-h*.62],[.47,-.04],[.06,-.12]],material[2]);P([[-.48,0],[-.46,-h*.55],[-.08,-h*.55],[.06,-.12]],material[1])
 }else if(/Kaktus/.test(name)){for(let j=-1;j<=1;j++){let h=(how==='side'?.9:.55)*(j===0?1:.7);solid(j*.26-.07,0,.14,h,.08,['#8ca85c','#557e47','#315536'])}}
 else{let h=how==='side'?1.05:.50;solid(-.44,0,.88,h,.22,material);for(let i=1;i<3;i++){c.strokeStyle='#393d3b65';c.lineWidth=.016;c.beginPath();c.moveTo(-.42,-i*h/3);c.lineTo(.42,-i*h/3);c.stroke();c.moveTo(i%2?-.12:.12,-i*h/3);c.lineTo(i%2?-.12:.12,-(i-1)*h/3);c.stroke()}solid(-.47,-h+.075,.94,.10,.19,metal)}
 c.restore();
}
