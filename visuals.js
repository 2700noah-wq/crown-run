/* Lightweight perspective renderer for browsers where WebGL is unavailable. */
function renderFallback(t){
  const c=fallback, w=canvas.clientWidth,h=canvas.clientHeight;if(!w||!h)return;
  const dpr=Math.min(window.devicePixelRatio||1,1.5);if(canvas.width!==Math.round(w*dpr)||canvas.height!==Math.round(h*dpr)){canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr)}c.setTransform(dpr,0,0,dpr,0,0);
  const z=currentZone(), colors={meadow:['#8bb6ce','#f4e3b2','#58774a','#a79268'],forest:['#426d6c','#c9d4a0','#233c34','#827552'],castle:['#283345','#aa9a89','#4d4b4b','#8b8172'],mountain:['#7196b1','#e6e2cf','#63787d','#a0a9a6'],cave:['#0c1826','#47556b','#253040','#616879'],desert:['#d49a66','#f5dab0','#ba8351','#c4a06b'],dimension:['#281d52','#916db1','#422d68','#796ba1']}[z.type];
  const horizon=h*.29, center=w*.5, road=Math.min(w*.93,h*1.03), laneW=road/lanes;
  const grd=c.createLinearGradient(0,0,0,horizon);grd.addColorStop(0,colors[0]);grd.addColorStop(1,colors[1]);c.fillStyle=grd;c.fillRect(0,0,w,horizon+2);c.fillStyle=colors[2];c.fillRect(0,horizon,w,h-horizon);
  const poly=(points,fill)=>{c.fillStyle=fill;c.beginPath();points.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath();c.fill()};
  for(let i=0;i<7;i++){const x=i*w/6;poly([[x-w*.25,horizon],[x,horizon-h*(.08+(i%3)*.035)],[x+w*.21,horizon]],colors[2]);}
  const project=(x,d)=>{let k=11/(11+Math.max(0,d));return [center+x/ (lanes*2.1)*road*k,horizon+(h-horizon)*k,k]};
  const left=project(-lanes*1.05,0),right=project(lanes*1.05,0);poly([[center-road*.025,horizon],[center+road*.025,horizon],right.slice(0,2),left.slice(0,2)],colors[3]);
  for(let j=0;j<20;j++){let d=j*6-(local%6);if(d<0)continue;let a=project(-lanes*1.05,d),b=project(lanes*1.05,d),e=project(lanes*1.05,d+3),f=project(-lanes*1.05,d+3);poly([a.slice(0,2),b.slice(0,2),e.slice(0,2),f.slice(0,2)],'#ffffff0c')}
  for(let l=1;l<lanes;l++){let a=project(laneX(l)-1.05,0);c.strokeStyle='#e7d2ab5c';c.lineWidth=1.5;c.beginPath();c.moveTo(center,horizon);c.lineTo(a[0],a[1]);c.stroke()}
  function ellipse(x,y,rx,ry,col){c.fillStyle=col;c.beginPath();c.ellipse(x,y,Math.max(1,rx),Math.max(1,ry),0,0,Math.PI*2);c.fill()}
  function scenery(x,y,k,i){let s=Math.min(h*.28,135)*k;if(z.type==='meadow'||z.type==='forest'){c.fillStyle='#594634';c.fillRect(x-s*.075,y-s*.65,s*.15,s*.65);ellipse(x,y-s*.85,s*.38,s*.43,i%2?'#5c8250':'#355d3f');ellipse(x-s*.23,y-s*.7,s*.25,s*.30,'#426b41')}else if(z.type==='castle'){c.fillStyle='#5e5a56';c.fillRect(x-s*.35,y-s*1.2,s*.7,s*1.2);c.fillStyle='#d5ad66';c.fillRect(x-s*.07,y-s*.87,s*.14,s*.27);for(let n=-1;n<=1;n++)c.fillRect(x+n*s*.25-s*.07,y-s*1.32,s*.14,s*.12)}else if(z.type==='mountain'){poly([[x-s,y],[x,y-s*1.6],[x+s,y]],'#647c87');poly([[x-s*.25,y-s*1.2],[x,y-s*1.6],[x+s*.25,y-s*1.2]],'#e0e8e8')}else if(z.type==='desert'){ellipse(x,y-s*.07,s*.8,s*.22,'#cd995d');c.fillStyle='#53734d';c.fillRect(x-s*.06,y-s*.63,s*.12,s*.63);c.fillRect(x-s*.27,y-s*.39,s*.5,s*.10)}else{poly([[x-s*.28,y],[x,y-s*1.1],[x+s*.28,y]],z.type==='cave'?'#6e91b4':'#af8ddd')}}
  for(let j=15;j>=0;j--){let d=j*9-(local%9);if(d<0)continue;for(let side of [-1,1]){let [x,y,k]=project(side*(lanes*1.05+2.4+(j%3)),d);scenery(x,y,k,j)}}
  const portalItems=mode==='menu'?[]:portalVisuals().map(v=>({...v,kind:'portal'}));
  function paintPortal(v){const d=v.at-local;if(d< -5||d>40)return;const k=11/(11+Math.max(-5,d)),x=center+v.x/(lanes*2.1)*road*k,ground=horizon+(h*.90-horizon)*k,scale=Math.min(w*.16,h*.15)*.52*k*v.open,rx=.88*scale,ry=1.19*scale,y=ground-1.15*scale;if(scale<.5)return;const fire=v.id==='phoenix',outer=fire?'#ff8b38':'#758cff',light=fire?'#ffe5a0':'#b9fcff';c.save();c.translate(x,y);const g=c.createRadialGradient(0,0,0,0,0,ry);g.addColorStop(0,fire?'#ffb74c70':'#818bff70');g.addColorStop(.7,fire?'#e6534070':'#3e2eac90');g.addColorStop(1,'#11132900');c.fillStyle=g;c.beginPath();c.ellipse(0,0,rx,ry,0,0,Math.PI*2);c.fill();c.shadowColor=outer;c.shadowBlur=scale*.26;c.strokeStyle=outer;c.lineWidth=Math.max(1,scale*.12);c.stroke();c.shadowBlur=scale*.12;c.strokeStyle=light;c.lineWidth=Math.max(1,scale*.045);for(let i=0;i<3;i++){c.beginPath();const a=sim*4+i*Math.PI*2/3;c.ellipse(0,0,rx*.91,ry*.91,0,a,a+1.6);c.stroke()}c.shadowBlur=0;for(let i=0;i<14;i++){const a=sim*5+i*Math.PI*2/14,r=1.05+.12*Math.sin(sim*7+i*2);ellipse(Math.cos(a)*rx*r,Math.sin(a)*ry*r,scale*.035,scale*.035,light)}c.restore()}
  for(const o of [...objects,...portalItems].sort((a,b)=>b.at-a.at)){if(o.kind==='portal'){paintPortal(o);continue}let d=o.at-local+1;if(d<0||d>145)continue;let [x,y,k]=project(laneX(o.l),d),s=laneW*k*.78;
    if(o.kind==='heart'){c.fillStyle='#ec5874';c.font=`bold ${Math.max(8,s*.54)}px sans-serif`;c.textAlign='center';c.fillText('♥',x,y-s*.46)}else if(o.kind==='power'){renderPowerIcon(c,o.id,x,y-s*.67+Math.sin(t*4+o.l)*s*.08,Math.max(14,s*.76),save.skins[o.id],t*4)}else {let [name,how,gap]=o.ob;if(gap){ellipse(x,y-s*.06,s*.48,s*.14,'#182125');continue}if(how==='slide'){c.fillStyle='#694932';c.fillRect(x-s*.49,y-s*.9,s*.98,s*.22);c.fillRect(x-s*.48,y-s*.75,s*.1,s*.75);c.fillRect(x+s*.38,y-s*.75,s*.1,s*.75)}else{let tall=how==='side'?1.1:.48;c.fillStyle='#352b25';c.fillRect(x-s*.49,y-s*tall,s*.98,s*tall);c.fillStyle='#99734e';c.fillRect(x-s*.44,y-s*tall,s*.88,s*tall*.8);c.strokeStyle='#c29e70';c.lineWidth=Math.max(1,s*.03);c.strokeRect(x-s*.40,y-s*tall*.92,s*.80,s*tall*.72)}}}
  if(mode==='menu')return;const opacity=runnerVisibility();if(opacity<.01)return;c.save();c.globalAlpha=opacity;
  const pose=runnerPose(sim,jump,slide), [x]=project(px,0), scale=Math.min(w*.16,h*.15)*.52, ground=h*.90;
  // Oblique projection makes the forward legs and reclined torso readable from behind.
  const screen=p=>[x+(p[0]+p[2]*.26)*scale,ground-(p[1]+p[2]*.36)*scale];
  const color=save.selected==='princess'?'#a83752':save.selected==='prince'?'#8f292b':'#59427b', skin='#d3a17b', pants='#352c32';
  const limb=(a,b,width,col)=>{a=screen(a);b=screen(b);c.strokeStyle=col;c.lineWidth=scale*width;c.lineCap='round';c.beginPath();c.moveTo(...a);c.lineTo(...b);c.stroke()};
  const oval=(p,rx,ry,col)=>ellipse(...screen(p),scale*rx,scale*ry,col);
  ellipse(x,ground,scale*(.48-.12*pose.air),scale*.13,'#0005');
  if(pose.sliding>.25){for(let i=0;i<8;i++){const f=(sim*5+i/8)%1;c.globalAlpha=opacity*(1-f)*.45;ellipse(x+Math.sin(i*2.7)*scale*(.3+f*.4)-f*scale*.14,ground+f*scale*.30,scale*(.10+f*.18),scale*(.04+f*.06),'#dfc39b')}c.globalAlpha=opacity}
  for(const leg of pose.legs){limb(leg.hip,leg.knee,.24,pants);limb(leg.knee,leg.ankle,.20,pants);limb(leg.ankle,[leg.ankle[0],leg.ankle[1],leg.ankle[2]+.22],.23,'#5a3d2c')}
  for(const arm of pose.arms){limb(arm.root,arm.elbow,.20,color);limb(arm.elbow,arm.hand,.15,skin);oval(arm.hand,.09,.09,skin)}
  limb(pose.hip,pose.shoulder,.57,color);oval(pose.hip,.28,.15,color);
  if(save.selected==='princess'){const hem=[0,Math.max(.14,pose.hip[1]-.25*Math.cos(pose.tilt)),pose.hip[2]-.25*Math.sin(pose.tilt)];limb(hem,pose.hip,.71,color);limb([-.24,hem[1],hem[2]],[.24,hem[1],hem[2]],.075,'#e1ba65')}
  const belt=[0,pose.hip[1]+.12*Math.cos(pose.tilt),pose.hip[2]+.12*Math.sin(pose.tilt)];
  limb([-.25,belt[1],belt[2]],[.25,belt[1],belt[2]],.075,'#d7ad60');
  limb(pose.shoulder,pose.neck,.19,skin);oval(pose.head,.23,.27,skin);oval([0,pose.head[1]+.09,pose.head[2]-.05],.245,.19,'#5b3928');
  if(save.selected==='princess'||save.selected==='prince'||save.equip.includes('crown')){
    const [hx,hy]=screen([0,pose.head[1]+.28,pose.head[2]]);c.fillStyle='#edc878';c.fillRect(hx-scale*.19,hy,scale*.38,scale*.08);
    for(let j=-1;j<2;j++)poly([[hx+j*scale*.12-scale*.05,hy],[hx+j*scale*.12,hy-scale*.13],[hx+j*scale*.12+scale*.05,hy]],'#f7d68e')
  }
  c.restore();
}
