'use strict';
// Crown Run 1.0: graphics profiles, stable atmospheric detail and angular bevel meshes.
const graphicPresets={
 auto:{resolution:1,view:1,particles:48},
 high:{resolution:1,view:1,particles:72},
 smooth:{resolution:.76,view:.72,particles:16}
};
function normalizeGraphics(raw){const p=raw&&typeof raw==='object'?raw:{};return {quality:Object.hasOwn(graphicPresets,p.quality)?p.quality:'auto',effects:p.effects!==false}}
let graphicsPrefs;try{graphicsPrefs=normalizeGraphics(JSON.parse(localStorage.getItem('crown-run-graphics')||'{}'))}catch{graphicsPrefs=normalizeGraphics()}
let adaptiveFactor=1,frameEMA=16.7,frameSamples=0;
function resetGraphicsMeter(){adaptiveFactor=1;frameEMA=16.7;frameSamples=0}
function observeFrame(ms,playing=true){
 if(!playing||!Number.isFinite(ms)||ms<2||ms>500||graphicsPrefs.quality!=='auto')return adaptiveFactor;
 frameEMA+=.045*(Math.min(ms,140)-frameEMA);
 if(++frameSamples>=85){frameSamples=0;if(frameEMA>26)adaptiveFactor=Math.max(.65,adaptiveFactor-.10);else if(frameEMA<18)adaptiveFactor=Math.min(1,adaptiveFactor+.04)}
 return adaptiveFactor;
}
function graphicsResolution(w,h,dpr=1){return qualityDpr(w,h,dpr)*graphicPresets[graphicsPrefs.quality].resolution*(graphicsPrefs.quality==='auto'?adaptiveFactor:1)}
function graphicsDetail(){return graphicPresets[graphicsPrefs.quality].view*(graphicsPrefs.quality==='auto'?Math.max(.74,adaptiveFactor):1)}
function graphicsParticleCount(){return graphicsPrefs.effects?Math.floor(graphicPresets[graphicsPrefs.quality].particles*(graphicsPrefs.quality==='auto'?adaptiveFactor:1)):0}
function setGraphicsPrefs(next){graphicsPrefs=normalizeGraphics({...graphicsPrefs,...next});resetGraphicsMeter();try{localStorage.setItem('crown-run-graphics',JSON.stringify(graphicsPrefs))}catch{}}
const zoneLight={
 meadow:{sun:[1.00,.84,.59],sky:[.67,.82,1],ground:[.62,.59,.37],dir:[-.62,.82,-.36],haze:.0108},
 forest:{sun:[.88,1,.65],sky:[.60,.83,.76],ground:[.33,.49,.30],dir:[-.58,.85,-.37],haze:.015},
 castle:{sun:[1,.73,.45],sky:[.65,.72,.92],ground:[.55,.47,.42],dir:[-.50,.65,-.48],haze:.0125},
 mountain:{sun:[.95,.98,1],sky:[.70,.85,1],ground:[.62,.69,.76],dir:[-.66,.85,-.31],haze:.010},
 cave:{sun:[.52,.88,1],sky:[.46,.63,.94],ground:[.32,.42,.55],dir:[-.48,.55,-.56],haze:.017},
 desert:{sun:[1,.79,.43],sky:[.86,.73,.70],ground:[.78,.53,.27],dir:[-.64,.72,-.44],haze:.012},
 dimension:{sun:[.83,.63,1],sky:[.70,.61,1],ground:[.49,.30,.67],dir:[-.48,.72,-.49],haze:.015}
};
function bevelGeometry(){
 const verts=[],r=.405,edge=.5;
 const unit=v=>{const n=Math.hypot(...v);return v.map(x=>x/n)};
 const tri=(a,b,c,n)=>{for(const p of [a,b,c])verts.push(...p,...n)};
 const quad=(a,b,c,d,n)=>{tri(a,b,c,n);tri(a,c,d,n)};
 // Six inset faces, twelve chamfer edges, eight corner triangles.
 for(let axis=0;axis<3;axis++)for(const sign of [-1,1]){
  const axes=[0,1,2].filter(v=>v!==axis),p=(u,v)=>{const a=[0,0,0];a[axis]=sign*edge;a[axes[0]]=u*r;a[axes[1]]=v*r;return a},n=[0,0,0];n[axis]=sign;
  quad(p(-1,-1),p(1,-1),p(1,1),p(-1,1),n);
 }
 for(let axis=0;axis<3;axis++){
  const [a,b]=[0,1,2].filter(i=>i!==axis);
  for(const s of [-1,1])for(const t of [-1,1]){
   const p=(u,flip)=>{let v=[0,0,0];v[axis]=u*r;v[a]=s*(flip?r:edge);v[b]=t*(flip?edge:r);return v};
   let n=[0,0,0];n[a]=s;n[b]=t;quad(p(-1,false),p(1,false),p(1,true),p(-1,true),unit(n));
  }
 }
 for(const sx of [-1,1])for(const sy of [-1,1])for(const sz of [-1,1])tri([sx*edge,sy*r,sz*r],[sx*r,sy*edge,sz*r],[sx*r,sy*r,sz*edge],unit([sx,sy,sz]));
 return verts;
}
// Stable low-cost atmospheric flecks in world space, outside of the collision system.
function atmosphericMotes(type,time,position,count){
 const list=[],snow=type==='mountain',sand=type==='desert',magic=type==='cave'||type==='dimension';
 for(let i=0;i<count;i++){
  const r=artRandom(892+i*3857+type.length*329),phase=r(),x0=(r()-.5)*16,base=r()*54;
  const z=((base-position*.72+time*(sand?2.2:.25))%54+54)%54+2;
  const drift=Math.sin(time*(snow?.5:.8)+phase*6.28)*(.45+phase*.6);
  let y=magic?.32+r()*5.4:sand?.16+r()*1.25:.25+r()*5.5;
  y+=snow?((phase-time*.12)%1+1)%1*.6:Math.sin(time*.6+i)*.22;
  const fade=Math.min(1,z/5,(56-z)/8),sz=(snow?.045:sand?.035:magic?.058:.032)*(1+phase*.65)*Math.max(.05,fade);
  list.push({x:x0+drift,y:Math.max(.15,y),z,size:sz,phase});
 }
 return list;
}
function motesVertices(list){const verts=[];for(const p of list){const {x,y,z,size:s}=p;for(const d of [[0,s],[-s,0],[0,-s],[0,s],[0,-s],[s,0]])verts.push(x+d[0],y+d[1],z,0,0,-1)}return verts}
function drawAtmosphere3D(type,time){
 const count=graphicsParticleCount();if(!count)return;
 const data=motesVertices(atmosphericMotes(type,time,local,count)),m=mesh['fx-motes'];gl.bindBuffer(gl.ARRAY_BUFFER,m.b);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(data),gl.DYNAMIC_DRAW);m.n=data.length/6;
 const old=modelOpacity;modelOpacity=.57;draw('fx-motes',0,0,0,1,1,1,zoneLight[type].sun);modelOpacity=old;
}
function paintAtmosphere2D(c,type,time,position,project,unit){
 const count=graphicsParticleCount();if(!count)return;
 c.save();c.fillStyle=worldArt[type].accent;c.globalAlpha=.55;
 for(const p of atmosphericMotes(type,time,position,count)){const [x,y,k]=project(p.x,p.z);const s=Math.max(.55,p.size*unit*k*1.5);c.beginPath();c.arc(x,y-p.y*unit*k,s,0,Math.PI*2);c.fill()}
 c.restore();
}
function qualityLandmark(type,x,z,n,side){
 // Scenery sits well outside the road. Only the main track contains obstacles.
 if(n%4!==0||z< -8||z>100*graphicsDetail())return;
 const shade=qualityThemes[type].land;
 if(type==='meadow'||type==='forest'){
  const xx=side*5.2;
  qualityRock(xx,z,1.35,1.05,[.56,.60,.44],n);
  for(let i=0;i<3;i++){const dx=side*(.35+i*.32);draw('q-grass',xx+dx,-.12,z+i*.65,1.2,.65,.95,shade,n*.3);if(z<35)ball(xx+dx,.41,z+i*.65,.22,.19,.22,i%2?[.85,.56,.27]:[.86,.78,.62])}
 }else if(type==='castle'){
  const xx=side*5.2;qualityMaterial(3,()=>{box(xx,.32,z,1.42,.65,1.42,[.71,.66,.54]);draw('q-bevel',xx,.95,z,.78,1.3,.73,[.55,.55,.49]);box(xx,1.66,z,1.05,.17,1.05,[.76,.70,.58])});
  cyl(xx,1.8,z,.85,.19,.85,[.32,.27,.25]);ball(xx,2.13,z,.44,.53,.44,[.97,.55,.10]);ball(xx,2.27,z,.22,.36,.25,[1,.85,.37])
 }else if(type==='mountain'){
  const xx=side*5.1;qualityRock(xx,z,3.8,2.3,[.44,.55,.62],n);draw('q-rock',xx,1.41,z,3.25,.78,2.15,[.86,.92,.95],n*.21)
 }else if(type==='cave'){
  const xx=side*5.0;for(let i=0;i<3;i++)draw('q-crystal',xx+i*side*.44,1.2+i*.45,z+i*.45,.68+i*.16,2.5+i*.8,.72,[.29+i*.09,.62+i*.07,.81],i*.8);
  draw('q-rock',xx,5.6,z,3.7,3.3,4.6,[.20,.28,.37],n*.15,Math.PI)
 }else if(type==='desert'){
  const xx=side*6.0;qualityMaterial(3,()=>{for(const dx of [-.85,.85]){box(xx+dx,.20,z,1.0,.4,1,[.74,.56,.35]);cyl(xx+dx,1.8,z,.66,3.2,.66,[.83,.64,.41]);box(xx+dx,3.43,z,.90,.2,.9,[.83,.65,.42])}draw('q-arch',xx,3.50,z,2.6,2.1,1.05,[.80,.58,.35])})
 }else{
  const xx=side*5.6;draw('q-rock',xx,1.42+Math.sin(sim+n)*.25,z,1.9,1.8,1.7,[.45,.32,.65],sim*.14);draw('portal-ring',xx,3.11,z,1.62,1.62,1,[.80,.62,.97],sim*.08,.20)
 }
}
function initGraphicsUI(){
 const dialog=document.getElementById('graphicsEditor'),open=document.getElementById('graphicsOpen'),close=document.getElementById('graphicsClose');
 if(!dialog||typeof dialog.showModal!=='function')return;
 const q=document.getElementById('graphicQuality'),e=document.getElementById('graphicEffects'),status=document.getElementById('graphicsStatus');
 function sync(){q.value=graphicsPrefs.quality;e.checked=graphicsPrefs.effects;status.textContent=graphicsPrefs.quality==='auto'?'Die Auflösung passt sich automatisch an die Leistung an.':graphicsPrefs.quality==='high'?'Höchste Detailstufe und volle Effekte.':'Weniger Grafiklast, gleiche Spielregeln.'}
 open.onclick=()=>{sync();dialog.showModal()};close.onclick=()=>dialog.close();
 q.onchange=()=>{setGraphicsPrefs({quality:q.value});sync()};e.onchange=()=>{setGraphicsPrefs({effects:e.checked});sync()};
}
function safeRecordNumber(value){return Number.isFinite(Number(value))?Math.max(0,Math.min(1e12,Math.floor(Number(value)))):0}
function normalizeRunStats(saved){const v=saved&&typeof saved==='object'?saved:{};return {runs:safeRecordNumber(v.runs),meters:safeRecordNumber(v.meters),furthestZone:Math.min(7,safeRecordNumber(v.furthestZone))}}
function addRunStats(stats,meters,zone){const v=normalizeRunStats(stats);return normalizeRunStats({runs:v.runs+1,meters:v.meters+safeRecordNumber(meters),furthestZone:Math.max(v.furthestZone,zone)})}
function zoneProgress(stage,local){return stage>=7?100:Math.max(0,Math.min(100,(stage+Math.min(1,local/800))/7*100))}
// A smoothly tilting projected ellipsoid matches the 3D silhouette at every viewing angle.
function projectEllipsoidShape(w,h,d,pitch,angle,incline=0){
 const cs=Math.cos(angle),sn=Math.sin(angle),cp=Math.cos(pitch),sp=Math.sin(pitch);
 const axes=[[w*.5,0,0],[0,h*.5*cp,h*.5*sp],[0,-d*.5*sp,d*.5*cp]];
 const uv=axes.map(([x,y,z])=>[x*cs+z*sn,-(y+(-x*sn+z*cs)*incline)]);
 const a=uv.reduce((s,p)=>s+p[0]*p[0],0),b=uv.reduce((s,p)=>s+p[0]*p[1],0),c=uv.reduce((s,p)=>s+p[1]*p[1],0);
 const delta=Math.sqrt((a-c)*(a-c)+4*b*b);
 return {rx:Math.sqrt(Math.max(.00001,(a+c+delta)*.5)),ry:Math.sqrt(Math.max(.00001,(a+c-delta)*.5)),angle:.5*Math.atan2(2*b,a-c)};
}
function heroCapeParts(pose,time,width,color){
 const panels=[],rows=5,cols=6,slide=pose.sliding||0;
 // Anchored at the shoulders, the cloth unfurls into the trailing air. It never stretches below the road.
 const point=(i,j)=>{const u=i/cols-.5,v=j/rows,flap=Math.sin(time*8-v*5+u*5)*(.025+.075*v)*(1-slide*.6);
 const x=u*width*(.72+v*.63)+Math.sin(time*4-v*5)*.045*v,y=Math.max(.15,pose.shoulder[1]-.06-(.78-.34*slide)*v-.12*v*v*slide),z=pose.shoulder[2]-.23-(.33+.36*(pose.air||0)+.25*slide)*v+flap+Math.sin(u*19)*.034*v;
 return [x,y,z]};
 for(let j=0;j<rows;j++)for(let i=0;i<cols;i++){
  const factor=.91+.09*Math.sin(i*1.6)+.06*(1-j/rows);panels.push({kind:'panel',tag:'cape-cloth',points:[point(i,j),point(i+1,j),point(i+1,j+1),point(i,j+1)],color:color.map(v=>Math.max(0,Math.min(1,v*factor)))});
 }
 for(const i of [0,cols-1])for(let j=0;j<rows;j++){const outer=i===0?0:cols,inner=i===0?.12:cols-.12;panels.push({kind:'panel',tag:'cape-edge',points:[point(outer,j),point(inner,j),point(inner,j+1),point(outer,j+1)],color:[.81,.61,.27]})}
 return panels;
}

function normalizeCrownSave(raw,defaults){
 const x=raw&&typeof raw==='object'?raw:{},arr=(v,f)=>Array.isArray(v)?[...new Set(v.filter(x=>typeof x==='string'))]:[...f],obj=v=>v&&typeof v==='object'&&!Array.isArray(v)?v:{};
 const owned=[...new Set([...defaults.owned,...arr(x.owned,defaults.owned)])],clothes=arr(x.clothes,defaults.clothes);
 const selected=owned.includes(x.selected)&&['princess','prince','witch','court','custom','dragos'].includes(x.selected)?x.selected:defaults.selected;
 return {...defaults,...x,hearts:safeRecordNumber(x.hearts),best:safeRecordNumber(x.best),owned,selected,skins:obj(x.skins),clothes,equip:arr(x.equip,defaults.equip).filter(c=>clothes.includes(c)),custom:{...defaults.custom,...obj(x.custom)},stats:normalizeRunStats({...x.stats,furthestZone:Math.max(safeRecordNumber(x.stats?.furthestZone),Math.min(7,Math.floor(safeRecordNumber(x.best)/800)))})};
}
function gestureDirection(dx,dy,threshold=20){if(Math.hypot(dx,dy)<threshold)return null;return Math.abs(dx)>Math.abs(dy)?[Math.sign(dx),0]:[0,Math.sign(dy)]}
const outfitIds=['tunic','robe','armor'];
function chosenOutfit(equip){return [...equip].reverse().find(x=>outfitIds.includes(x))||''}
function toggleEquipment(equip,id){if(equip.includes(id))return equip.filter(x=>x!==id);return [...equip.filter(x=>!outfitIds.includes(id)||!outfitIds.includes(x)),id]}
function outfitColor(equip,fallback){const id=chosenOutfit(equip);return id==='robe'?[.27,.23,.55]:id==='armor'?[.46,.51,.56]:id==='tunic'?[.71,.66,.48]:fallback}
function clothingPortraitMarkup(id){return '<canvas class="equipment-portrait token" width="240" height="130" data-equipment="'+id+'" aria-label="Vorschau der Ausrüstung"></canvas>'}
function paintEquipmentPortrait(target,id){
 const c=target.getContext('2d');if(!c)return;
 const w=target.width,h=target.height;const bg=c.createRadialGradient(w*.5,h*.44,2,w*.5,h*.48,w*.52);bg.addColorStop(0,'#426155');bg.addColorStop(1,'#13251d');c.fillStyle=bg;c.fillRect(0,0,w,h);
 c.save();c.translate(w*.5,h*.53);c.scale(h/110,h/110);c.lineJoin='round';c.lineCap='round';
 const grad=(x,y,x2,y2,stops)=>artGradient(c,x,y,x2,y2,stops),gold=grad(-35,-40,35,40,['#92612b','#ffe3a0','#b68a44','#f2ca78']),leather=grad(-38,0,38,0,['#33251d','#8d5837','#3a2a21']),metal=grad(-35,-35,35,30,['#4a5b66','#d0dfdf','#60737d','#26333b']);
 const cloth=id==='robe'?grad(-30,-30,30,30,['#53447a','#a393be','#36274f']):id==='cape'?grad(-30,-30,40,40,['#832535','#bc4b52','#4b1927']):grad(-30,-30,35,35,['#776d4b','#d5c4a0','#827150']);
 function path(pts,fill,stroke='#171b18',width=1.2){c.beginPath();pts.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath();c.fillStyle=fill;c.fill();if(stroke){c.lineWidth=width;c.strokeStyle=stroke;c.stroke()}}
 function line(a,b,col,width=1.7){c.beginPath();c.moveTo(...a);c.lineTo(...b);c.strokeStyle=col;c.lineWidth=width;c.stroke()}
 if(id==='crown'){
  path([[-35,24],[-40,-20],[-22,-7],[-13,-34],[0,-9],[13,-34],[22,-7],[40,-20],[35,24]],gold,'#ba914e',2);
  path([[-35,14],[35,14],[35,25],[-35,25]],gold,'#805827');for(const x of [-24,0,24]){c.beginPath();c.ellipse(x,18,5,4,0,0,Math.PI*2);c.fillStyle=x?'#b98cce':'#a82e3e';c.fill()}
 }else if(id==='boots'){
  for(const x of [-25,12]){path([[x-12,-36],[x+12,-36],[x+10,10],[x+27,23],[x+24,33],[x-15,33],[x-18,23]],leather,'#b17f50');path([[x-14,-36],[x+14,-36],[x+13,-25],[x-13,-25]],gold,'#8e6235');line([x-9,-16],[x+9,-16],'#d2af77',1.8);line([x-9,-10],[x+9,-10],'#d2af77',1.8)}
 }else if(id==='cape'){
  path([[-24,-35],[24,-35],[28,-15],[37,35],[0,42],[-37,35],[-28,-15]],cloth,'#a7814e',2);for(let x=-20;x<=20;x+=10)line([x,-26],[x*1.35,34],'#562030',2);path([[-27,-35],[27,-35],[25,-28],[-25,-28]],gold);c.beginPath();c.arc(0,-29,5,0,Math.PI*2);c.fillStyle='#bc7f38';c.fill()
 }else{
  const tall=id==='robe'?39:26,body=id==='armor'?metal:cloth;
  path([[-15,-36],[-29,-30],[-43,-10],[-32,0],[-23,-10],[-23,tall],[23,tall],[23,-10],[32,0],[43,-10],[29,-30],[15,-36],[0,-25]],body,'#806d4d',1.7);
  path([[-23,9],[23,9],[23,16],[-23,16]],leather,'#775234');path([[-6,8],[6,8],[6,18],[-6,18]],gold);
  if(id==='armor'){path([[-21,-27],[0,-19],[21,-27],[17,4],[0,8],[-17,4]],metal,'#d0b77f',1.1);for(const x of [-30,30]){c.beginPath();c.ellipse(x,-19,10,7,0,0,Math.PI*2);c.fillStyle=metal;c.fill()}}
  else{line([-15,-31],[-16,6],gold,1.8);line([15,-31],[16,6],gold,1.8);line([-19,tall-3],[19,tall-3],gold,2)}
 }
 c.restore()
}
function paintExtraPortraits(){
 for(const target of document.querySelectorAll('.custom-portrait'))renderCustomPreview(target,save.custom,save.equip,.38);
 for(const target of document.querySelectorAll('.equipment-portrait'))paintEquipmentPortrait(target,target.dataset.equipment);
}
