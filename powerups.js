/* Crown Run v0.4 — original collectible art: shared 3D relief and 2D icons. */
const powerArt={
  book:{colors:['#344e8a','#192849','#87b6f4','#ffdc91'],shapes:[]},
  bolt:{colors:['#ffc344','#c67a13','#fff7ad','#fffdf0'],shapes:[]},
  magnet:{colors:['#bd354a','#632338','#ff7585','#b4d9f6'],shapes:[]},
  rose:{colors:['#edb444','#a97121','#ffe29a','#fff2c4'],shapes:[]},
  time:{colors:['#dca650','#765029','#ffe3aa','#97d4df'],shapes:[]},
  phoenix:{colors:['#e95e36','#9f2926','#ffd26a','#fff0ad'],shapes:[]},
  dragon:{colors:['#f26728','#ac242a','#ffbd40','#fff3a1'],shapes:[]},
  frost:{colors:['#63cdf6','#246ca7','#b8f1ff','#f4ffff'],shapes:[]},
  ghost:{colors:['#b8c5f8','#6571aa','#e9edff','#bdefff'],shapes:[]},
  vines:{colors:['#57a85e','#255e3d','#a2d177','#d9e89f'],shapes:[]},
  rift:{colors:['#ab61eb','#49256e','#ebb2ff','#f6ddff'],shapes:[]}
};
function artPoly(id,points,color,depth=.13){powerArt[id].shapes.push({points,color,depth});}
function artOval(id,x,y,rx,ry,color,angle=0,depth=.12,n=14){let ps=[];for(let i=0;i<n;i++){let a=i*2*Math.PI/n,u=rx*Math.cos(a),v=ry*Math.sin(a);ps.push([x+u*Math.cos(angle)-v*Math.sin(angle),y+u*Math.sin(angle)+v*Math.cos(angle)])}artPoly(id,ps,color,depth)}
function artBox(id,x,y,w,h,color,angle=0,depth=.16){artPoly(id,[[-w/2,-h/2],[w/2,-h/2],[w/2,h/2],[-w/2,h/2]].map(([u,v])=>[x+u*Math.cos(angle)-v*Math.sin(angle),y+u*Math.sin(angle)+v*Math.cos(angle)]),color,depth)}
function artBar(id,x1,y1,x2,y2,width,color,depth=.14){const dx=x2-x1,dy=y2-y1;artBox(id,(x1+x2)/2,(y1+y2)/2,Math.hypot(dx,dy),width,color,Math.atan2(dy,dx),depth)}
function artArc(id,rx,ry,a,b,width,color,x=0,y=0,depth=.14,n=16){for(let i=0;i<n;i++){let t=a+(b-a)*i/n,u=a+(b-a)*(i+1)/n;artPoly(id,[[x+rx*Math.cos(t),y+ry*Math.sin(t)],[x+rx*Math.cos(u),y+ry*Math.sin(u)],[x+(rx-width)*Math.cos(u),y+(ry-width)*Math.sin(u)],[x+(rx-width)*Math.cos(t),y+(ry-width)*Math.sin(t)]],color,depth)}}
function artHeart(id,x,y,size,color){artPoly(id,[[-.48,.10],[-.50,.28],[-.37,.43],[-.19,.47],[0,.32],[.19,.47],[.37,.43],[.50,.28],[.48,.10],[0,-.43]].map(([u,v])=>[x+u*size,y+v*size]),color,.10)}
// Spellbook: a midnight blue binding, ivory pages and golden arcane seal.
artPoly('book',[[-.91,-.50],[-.91,.56],[-.18,.66],[0,.49],[.18,.66],[.91,.56],[.91,-.50],[.12,-.70],[0,-.59],[-.12,-.70]],1,.29);
artPoly('book',[[-.82,-.44],[-.82,.60],[-.23,.70],[-.03,.49],[-.03,-.56],[-.26,-.43]],0,.22);
artPoly('book',[[.82,-.44],[.82,.60],[.23,.70],[.03,.49],[.03,-.56],[.26,-.43]],0,.22);
artPoly('book',[[-.73,-.34],[-.73,.51],[-.26,.59],[-.09,.43],[-.09,-.46],[-.26,-.34]],'#f6e1bb',.10);
artPoly('book',[[.73,-.34],[.73,.51],[.26,.59],[.09,.43],[.09,-.46],[.26,-.34]],'#ead3a5',.10);
for(let y of [.27,.05,-.16]){artBar('book',-.63,y,-.28,y+.06,.045,'#9b7955',.05);artBar('book',.28,y+.06,.63,y,.045,'#9b7955',.05)}
artBox('book',0,-.02,.08,.95,3,0,.06);artOval('book',.43,.14,.23,.23,1,0,.07);artPoly('book',[[.43,.34],[.50,.18],[.65,.14],[.50,.08],[.43,-.08],[.36,.08],[.21,.14],[.36,.18]],3,.05);
// Lightning: a sharp, angular golden thunderbolt.
artPoly('bolt',[[-.02,.95],[.67,.95],[.12,.19],[.67,.19],[-.42,-.96],[-.18,-.21],[-.69,-.21]],1,.25);
artPoly('bolt',[[.02,.86],[.53,.86],[-.04,.10],[.51,.10],[-.35,-.73],[-.08,-.13],[-.54,-.13]],0,.18);
artPoly('bolt',[[.03,.82],[.24,.82],[-.35,-.04],[-.19,-.04],[-.29,-.45],[-.45,-.08]],2,.07);
// Heart magnet: horseshoe opening upward, red and blue poles, captured heart.
artArc('magnet',.76,.75,Math.PI,2*Math.PI,.34,1,0,.04,.32,12);
artArc('magnet',.70,.69,Math.PI,2*Math.PI,.24,0,0,.04,.22,12);
artBox('magnet',-.58,.38,.35,.72,0,0,.28);artBox('magnet',.58,.38,.35,.72,0,0,.28);
artBox('magnet',-.58,.77,.38,.24,'#f77c88',0,.28);artBox('magnet',.58,.77,.38,.24,'#77c8fc',0,.28);
artHeart('magnet',0,.37,.71,'#fdc1c6');artOval('magnet',-.10,.54,.08,.07,'#fff1da');
// Golden rose: stem, two green leaves and layered golden blossom.
artBar('rose',-.23,-.88,.13,.31,.12,'#367b52',.16);
artPoly('rose',[[-.08,-.47],[-.67,-.29],[-.43,-.67]],'#78ae69',.14);
artPoly('rose',[[.03,-.39],[.57,-.11],[.37,-.59]],'#4d9a5c',.14);
artBar('rose',-.08,-.52,-.49,-.41,.035,'#c6d68d',.06);
for(let i=0;i<7;i++){let a=i*2*Math.PI/7;artOval('rose',.13+.31*Math.cos(a),.38+.31*Math.sin(a),.30,.23,1,a,.20)}
for(let i=0;i<6;i++){let a=i*2*Math.PI/6+.3;artOval('rose',.13+.26*Math.cos(a),.38+.26*Math.sin(a),.29,.21,0,a,.13)}
for(let i=0;i<5;i++){let a=i*2*Math.PI/5;artOval('rose',.13+.13*Math.cos(a),.38+.13*Math.sin(a),.19,.12,2,a,.10)}
artOval('rose',.13,.38,.12,.10,3);
// Hourglass: ornate frame, two glass bulbs and a descending grain of sand.
artBox('time',0,.84,1.30,.18,1,0,.30);artBox('time',0,-.84,1.30,.18,1,0,.30);
for(let x of [-.54,.54]){artBox('time',x,0,.10,1.60,1,0,.22);artBox('time',x,0,.045,1.60,2,0,.08)}
artPoly('time',[[-.44,.69],[.44,.69],[.35,.35],[.08,.04],[.35,-.35],[.44,-.69],[-.44,-.69],[-.35,-.35],[-.08,.04],[-.35,.35]],'#377d93',.25);
artPoly('time',[[-.35,.63],[.35,.63],[.25,.34],[0,.02],[-.25,.34]],'#abdfdf',.12);
artPoly('time',[[0,-.02],[.25,-.34],[.35,-.63],[-.35,-.63],[-.25,-.34]],'#abdfdf',.12);
artPoly('time',[[-.23,.49],[.23,.49],[0,.08]],0,.08);artPoly('time',[[0,-.32],[.28,-.61],[-.28,-.61]],0,.08);
artBar('time',0,.12,0,-.36,.035,3,.06);artBox('time',0,.78,1.32,.06,2,0,.06);artBox('time',0,-.78,1.32,.06,2,0,.06);
// Phoenix feather: swept red-orange plume with pale quill and barbs.
artPoly('phoenix',[[-.70,-.83],[-.36,-.43],[-.45,-.15],[-.26,.22],[-.03,.44],[.46,.86],[.82,.99],[.70,.52],[.51,.16],[.27,-.11],[.05,-.23],[-.15,-.21]],1,.20);
artPoly('phoenix',[[-.40,-.44],[-.35,-.05],[-.12,.35],[.37,.75],[.69,.86],[.54,.42],[.22,.02],[-.03,-.15],[-.17,-.14]],0,.14);
for(let i=0;i<4;i++){let x=-.19+i*.20,y=-.13+i*.22;artBar('phoenix',x,y,x-.10,y+.31,.055,2,.07);artBar('phoenix',x,y,x+.28,y+.05,.055,2,.07)}
artBar('phoenix',-.62,-.72,.58,.76,.068,3,.08);
// Dragon breath: broad, upward forked fire with hot inner core.
artPoly('dragon',[[-.10,-.91],[-.56,-.73],[-.78,-.34],[-.62,.12],[-.38,.42],[-.48,.83],[-.08,.55],[.07,.95],[.35,.59],[.50,.20],[.73,.48],[.74,-.13],[.61,-.58],[.28,-.87]],1,.26);
artPoly('dragon',[[-.13,-.78],[-.55,-.56],[-.62,-.22],[-.41,.12],[-.21,.35],[-.28,.58],[-.03,.30],[.10,.77],[.30,.39],[.38,.03],[.58,.24],[.57,-.25],[.43,-.60],[.16,-.77]],0,.18);
artPoly('dragon',[[-.07,-.73],[-.31,-.55],[-.32,-.28],[-.12,-.05],[.02,.39],[.16,.08],[.13,-.22],[.34,-.16],[.33,-.43],[.19,-.68]],2,.12);
artPoly('dragon',[[0,-.65],[-.13,-.48],[.02,-.16],[.14,-.38],[.13,-.56]],3,.08);
// Frost crystal: three ice spires, each with a reflective facet.
artPoly('frost',[[-.35,-.77],[-.72,-.44],[-.80,.11],[-.53,.57],[-.22,.27],[-.08,.99],[.22,.63],[.36,.11],[.57,.55],[.80,.20],[.69,-.48],[.25,-.81]],1,.28);
for(const [x,y,rx,ry] of [[-.48,-.10,.25,.58],[.04,.11,.34,.81],[.50,-.13,.24,.53]]){
 artPoly('frost',[[x,y+ry],[x+rx,y+ry*.14],[x+rx*.70,y-ry*.63],[x,y-ry],[x-rx*.7,y-ry*.63],[x-rx,y+ry*.14]],0,.22);
 artPoly('frost',[[x,y+ry],[x,y-ry],[x-rx*.7,y-ry*.63],[x-rx,y+ry*.14]],2,.08);
 artBar('frost',x,y+ry*.56,x,y-ry*.42,.035,3,.06)
}
// Ghost cloak: hood opening, flowing fabric and translucent-looking pale hem.
artPoly('ghost',[[-.05,.94],[-.35,.78],[-.53,.41],[-.55,.09],[-.76,-.55],[-.90,-.88],[-.40,-.68],[-.08,-.88],[.22,-.70],[.56,-.90],[.83,-.65],[.54,-.20],[.45,.40],[.30,.78]],1,.22);
artPoly('ghost',[[-.05,.84],[-.28,.68],[-.40,.33],[-.47,-.10],[-.75,-.72],[-.31,-.58],[-.04,-.77],[.22,-.57],[.60,-.70],[.42,-.18],[.34,.34],[.20,.69]],0,.15);
artOval('ghost',-.015,.49,.25,.31,'#263455',0,.20);
artOval('ghost',-.015,.48,.17,.22,'#171e3b',0,.06);
artOval('ghost',-.08,.49,.035,.045,3);artOval('ghost',.055,.49,.035,.045,3);
artPoly('ghost',[[-.44,-.02],[-.65,-.61],[-.37,-.46],[-.22,.19]],2,.08);
artPoly('ghost',[[.12,.10],[.18,-.54],[.43,-.62],[.32,.19]],2,.08);
// Thorn vine: coiled living vine with sharp thorns and leaves.
artArc('vines',.75,.80,-.08*Math.PI,1.75*Math.PI,.20,1,0,0,.26,16);
artArc('vines',.68,.73,-.08*Math.PI,1.75*Math.PI,.11,0,0,0,.12,16);
artArc('vines',.36,.39,-.30*Math.PI,1.52*Math.PI,.14,0,.10,.03,.20,10);
for(let i=0;i<7;i++){let a=i*Math.PI*2/7+.15,px=.68*Math.cos(a),py=.73*Math.sin(a);artPoly('vines',[[px-.10*Math.sin(a),py+.10*Math.cos(a)],[1.00*Math.cos(a+.13),1.00*Math.sin(a+.13)],[px+.10*Math.sin(a),py-.10*Math.cos(a)]],3,.11)}
for(let a of [.65,2.1,3.8,5.1])artOval('vines',.62*Math.cos(a),.62*Math.sin(a),.24,.12,2,a+.7,.13);
// Dimensional rift: dark portal, violet ring and jagged fracture rays.
artOval('rift',0,0,.62,.78,'#17152f',0,.29,20);
artArc('rift',.79,.94,0,2*Math.PI,.18,0,0,0,.23,16);
artArc('rift',.64,.77,.15,6.0,.07,2,0,0,.09,15);
artPoly('rift',[[-.16,.75],[.17,.23],[-.04,.04],[.30,-.14],[.06,-.73],[-.17,-.20],[.02,.04],[-.28,.22]],2,.10);
artPoly('rift',[[-.07,.57],[.08,.23],[-.015,.035],[.16,-.14],[.055,-.44],[-.06,-.18],[.05,.04],[-.10,.22]],3,.06);
for(let i=0;i<6;i++){let a=i*2*Math.PI/6+.30;artPoly('rift',[[.73*Math.cos(a-.10),.86*Math.sin(a-.10)],[.96*Math.cos(a+.06),.99*Math.sin(a+.06)],[.79*Math.cos(a+.12),.89*Math.sin(a+.12)]],2,.13)}
const powerVariants={Gold:['#e2af45','#78501b','#ffe193','#fff5c7'],Kristall:['#65cfee','#31588d','#b9efff','#f4ffff']};
function powerColor(id,color,variant){return typeof color==='number'?(powerVariants[variant]||powerArt[id].colors)[color]:color}
function powerRGB(hex){return [parseInt(hex.slice(1,3),16)/255,parseInt(hex.slice(3,5),16)/255,parseInt(hex.slice(5,7),16)/255]}
function renderPowerIcon(ctx,id,x,y,size,variant='',pulse=0){
  const art=powerArt[id];if(!art)return;ctx.save();ctx.translate(x,y);ctx.scale(size/2.2,-size/2.2);
  const glow=powerColor(id,0,variant);ctx.shadowColor=glow;ctx.shadowBlur=Math.max(2,size*.10);ctx.globalAlpha*=.95+.05*Math.sin(pulse);ctx.lineJoin='round';
  art.shapes.forEach((s,i)=>{ctx.beginPath();s.points.forEach(([u,v],j)=>j?ctx.lineTo(u,v):ctx.moveTo(u,v));ctx.closePath();ctx.fillStyle=powerColor(id,s.color,variant);ctx.fill();ctx.shadowBlur=0;if(i===0){ctx.strokeStyle='#18202a';ctx.lineWidth=.035;ctx.stroke()}});
  ctx.restore();
}
const powerIconCache={};
function powerIconUrl(id,variant=''){const key=id+':'+variant;if(powerIconCache[key])return powerIconCache[key];const c=document.createElement('canvas'),ctx=c.getContext('2d');if(!ctx||!c.toDataURL)return '';c.width=c.height=144;renderPowerIcon(ctx,id,72,72,124,variant);return powerIconCache[key]=c.toDataURL('image/png')}
function powerIconMarkup(id,variant='',className='power-icon'){const url=powerIconUrl(id,variant);return url?'<img class="'+className+'" src="'+url+'" alt="" aria-hidden="true">':''}
// Ear clipping keeps concave lightning, cloak and flame silhouettes solid in 3D.
function triangulatePower(points){
 const cross=(a,b,c)=>(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]);
 const area=points.reduce((s,p,i)=>s+p[0]*points[(i+1)%points.length][1]-points[(i+1)%points.length][0]*p[1],0);
 let ids=points.map((_,i)=>i);if(area<0)ids.reverse();const tris=[];
 while(ids.length>3){let cut=false;for(let i=0;i<ids.length;i++){const a=ids[(i+ids.length-1)%ids.length],b=ids[i],c=ids[(i+1)%ids.length];if(cross(points[a],points[b],points[c])<=1e-8)continue;
  const inside=ids.some(j=>j!==a&&j!==b&&j!==c&&cross(points[a],points[b],points[j])>1e-8&&cross(points[b],points[c],points[j])>1e-8&&cross(points[c],points[a],points[j])>1e-8);if(inside)continue;
  tris.push([a,b,c]);ids.splice(i,1);cut=true;break}
 if(!cut)throw Error('Invalid power-up polygon');
 }tris.push(ids);return tris;
}
function powerGeometry(shape,index){
 const p=shape.points,front=-.12-index*.005,back=front+shape.depth,vertices=[];
 const emit=(a,b,c,n)=>{for(const v of [a,b,c])vertices.push(...v,...n)},point=(j,z)=>[p[j][0],p[j][1],z];
 for(const [a,b,c] of triangulatePower(p)){emit(point(a,front),point(c,front),point(b,front),[0,0,-1]);emit(point(a,back),point(b,back),point(c,back),[0,0,1])}
 const signed=p.reduce((s,a,i)=>s+a[0]*p[(i+1)%p.length][1]-p[(i+1)%p.length][0]*a[1],0)>0?1:-1;
 for(let i=0;i<p.length;i++){let j=(i+1)%p.length,dx=p[j][0]-p[i][0],dy=p[j][1]-p[i][1],len=Math.hypot(dx,dy)||1,n=[signed*dy/len,-signed*dx/len,0];emit(point(i,front),point(j,front),point(j,back),n);emit(point(i,front),point(j,back),point(i,back),n)}
 return vertices;
}
const powerMaterialGroups=Object.fromEntries(Object.entries(powerArt).map(([id,art])=>[id,[...new Set(art.shapes.map(s=>s.color))].map((color,index)=>({color,key:'power-'+id+'-'+index}))]));
function buildPowerMeshes(create){const result={};for(const [id,art] of Object.entries(powerArt))for(const group of powerMaterialGroups[id]){const vertices=[];art.shapes.forEach((s,i)=>{if(s.color===group.color)vertices.push(...powerGeometry(s,i))});result[group.key]=create(vertices)}return result}
function renderPower3D(id,x,y,z,t,variant='',size=1){if(!powerArt[id])return;const yaw=Math.sin(t*1.7)*.34,scale=.65*size;for(const group of powerMaterialGroups[id])draw(group.key,x,y,z,scale,scale,scale,powerRGB(powerColor(id,group.color,variant)),yaw)}
