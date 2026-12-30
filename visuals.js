/* Lightweight perspective renderer for browsers where WebGL is unavailable. */
function renderFallback(t){
  const c=fallback, w=canvas.clientWidth,h=canvas.clientHeight;if(!w||!h)return;
  const dpr=graphicsResolution(w,h,window.devicePixelRatio||1);if(canvas.width!==Math.round(w*dpr)||canvas.height!==Math.round(h*dpr)){canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr)}c.setTransform(dpr,0,0,dpr,0,0);
  const z=currentZone(),a=worldArt[z.type],horizon=h*.29,center=w*.5-px*Math.min(w*.020,7),road=Math.min(w*.93,h*.89),laneW=road/lanes;
  const bg=worldBackdrop(w,h,horizon,z.type);if(bg)c.drawImage(bg,0,0,w,h);
  const poly=(points,fill)=>artPoly(c,points,fill);
  const ellipse=(x,y,rx,ry,col)=>artOval(c,x,y,rx,ry,col);
  const project=(x,d)=>{let k=11/(11+Math.max(-2,d));return [center+x/(lanes*2.1)*road*k,horizon+(h*.90-horizon)*k,k]};
  const pickupUnit=Math.min(w*.16,h*.15)*.73;
  const left=project(-lanes*1.05,-2),right=project(lanes*1.05,-2),bottom=h+4;
  poly([[center-road*.025,horizon],[center+road*.025,horizon],[right[0],bottom],[left[0],bottom]],artGradient(c,0,horizon,0,h,a.road));
  paintRoadLight2D(c,center,horizon,w,h,road,z.type);
  // Road texture is attached to world distance; individual stone slabs and dirt streaks scroll naturally.
  let start=Math.floor(local/3)-1;
  for(let j=start+49;j>=start;j--){let d=j*3-local;if(d< -2||d>155)continue;const r=artRandom((j+100000)*31),p1=project(-lanes*1.05,d),p2=project(lanes*1.05,d),q1=project(-lanes*1.05,d+3),q2=project(lanes*1.05,d+3);
    poly([p1.slice(0,2),p2.slice(0,2),q2.slice(0,2),q1.slice(0,2)],j%2?'#ffffff06':'#281e160b');
    if(z.type==='castle'||z.type==='mountain'||z.type==='cave'){c.strokeStyle='#242e3435';c.lineWidth=Math.max(.5,p1[2]*2);c.beginPath();c.moveTo(...p1.slice(0,2));c.lineTo(...p2.slice(0,2));c.stroke();for(let l=0;l<lanes*2;l++){let x=-lanes*1.05+(l+(j%2)*.5)*1.05;let p=project(x,d),q=project(x,d+3);c.beginPath();c.moveTo(...p.slice(0,2));c.lineTo(...q.slice(0,2));c.stroke()}}
    for(let n=0;n<(p1[2]>.18?10:p1[2]>.08?4:0);n++){let x=(r()-.5)*lanes*2.02,dd=d+r()*3;let [xx,yy,k]=project(x,dd);ellipse(xx,yy,1+k*(1+r()*4),.45+k*.8,n%3?'#3b302118':'#fff4cd33')}
    qualityRoadDetail2D(c,project,j,d,z);
    for(const side of [-1,1]){let [x,y,k]=project(side*(lanes*1.05+.12),d),size=Math.max(1,laneW*k*.08);ellipse(x,y,size,size*.39,'#142a273b');ellipse(x-size*.1,y-size*.18,size*.80,size*.48,z.type==='desert'?'#d7af7a':'#a2a691');if(z.type==='meadow'||z.type==='forest'){for(let n=0;n<(k>.16?4:k>.07?1:0);n++){let [gx,gy,gk]=project(side*(lanes*1.05+.28+r()*1.7),d+r()*2),sz=laneW*gk*.065;poly([[gx-sz*.55,gy],[gx-sz*.9,gy-sz],[gx,gy-sz*.34],[gx+sz*.4,gy-sz*1.4],[gx+sz*.6,gy]],n%2?a.leaf[1]:a.leaf[0]);if(n===0&&j%3===0){ellipse(gx+sz*.4,gy-sz*1.4,sz*.24,sz*.24,a.accent);if(gk>.24){ellipse(gx+sz*.52,gy-sz*1.53,sz*.14,sz*.13,'#fff1c5');ellipse(gx+sz*.4,gy-sz*1.4,sz*.08,sz*.08,'#b67b42')}}}}}
  }
  for(let l=1;l<lanes;l++){let p=project(laneX(l)-1.05,-2);c.strokeStyle='#fff0c748';c.lineWidth=1.5;c.beginPath();c.moveTo(center,horizon);c.lineTo(p[0],p[1]);c.stroke()}
  // Distant irregular scenery clusters enrich the horizon without hiding track cues.
  for(let j=25;j>=1;j--){const d=j*6-(local%6),n=Math.floor(local/6)+j;for(const side of [-1,1]){
    const r=artRandom((n+92000)*519+(side+1)*137);if(r()>.72)continue;
    const [x,y,k]=project(side*(6+r()*7),d),sprite=scenicSprite(z.type,Math.floor(r()*3));if(!sprite)continue;
    const size=Math.min(w*.70,h*.56)*k*(.72+r()*.70);
    c.globalAlpha=.54+.25*k;c.drawImage(sprite,x-size*.34,y-size,size*.72,size);c.globalAlpha=1;
  }}
  // Stable perspective-scaled painted sprites with ground contact shadows.
  for(let j=17;j>=0;j--){let d=j*8-(local%8);if(d< -1)continue;const i=Math.floor(local/8)+j;for(const side of [-1,1]){const r=artRandom((i+12000)*13+(side+1)*79),[x,y,k]=project(side*(lanes*1.05+1.4+r()*4.6),d+(r()-.5)*3.1),height=Math.min(h*.60,w*.48)*(0.65+r()*.45)*k,width=height*320/432;let sprite=scenicSprite(z.type,i%3);if(sprite){const shade=c.createRadialGradient(x+width*.065,y,0,x+width*.065,y,Math.max(1,width*.54));shade.addColorStop(0,'#14261f70');shade.addColorStop(1,'#14261f00');ellipse(x+width*.065,y,width*.56,height*.055,shade);if(k>.24){const long=c.createRadialGradient(x+width*.30,y-height*.013,0,x+width*.30,y-height*.013,Math.max(1,width*.67));long.addColorStop(0,'#14231e57');long.addColorStop(1,'#14231e00');ellipse(x+width*.30,y-height*.013,width*.67,height*.085,long)}c.globalAlpha=.55+.45*Math.min(1,k*4);c.drawImage(sprite,x-width*.5,y-height,width,height);c.globalAlpha=1}}}
  const portalItems=mode==='menu'?[]:portalVisuals().map(v=>({...v,kind:'portal'}));
  function paintPortal(v){const d=v.at-local;if(d< -5||d>40)return;const k=11/(11+Math.max(-5,d)),x=center+v.x/(lanes*2.1)*road*k,ground=horizon+(h*.90-horizon)*k,scale=Math.min(w*.16,h*.15)*.52*k*v.open,rx=.88*scale,ry=1.19*scale,y=ground-1.15*scale;if(scale<.5)return;const fire=v.id==='phoenix',outer=fire?'#ff8b38':'#758cff',light=fire?'#ffe5a0':'#b9fcff';c.save();c.translate(x,y);const g=c.createRadialGradient(0,0,0,0,0,ry);g.addColorStop(0,fire?'#ffb74c70':'#818bff70');g.addColorStop(.7,fire?'#e6534070':'#3e2eac90');g.addColorStop(1,'#11132900');c.fillStyle=g;c.beginPath();c.ellipse(0,0,rx,ry,0,0,Math.PI*2);c.fill();c.shadowColor=outer;c.shadowBlur=scale*.26;c.strokeStyle=outer;c.lineWidth=Math.max(1,scale*.12);c.stroke();c.shadowBlur=scale*.12;c.strokeStyle=light;c.lineWidth=Math.max(1,scale*.045);for(let i=0;i<3;i++){c.beginPath();const a=sim*4+i*Math.PI*2/3;c.ellipse(0,0,rx*.91,ry*.91,0,a,a+1.6);c.stroke()}c.shadowBlur=0;for(let i=0;i<14;i++){const a=sim*5+i*Math.PI*2/14,r=1.05+.12*Math.sin(sim*7+i*2);ellipse(Math.cos(a)*rx*r,Math.sin(a)*ry*r,scale*.035,scale*.035,light)}c.restore()}
  for(const o of [...objects,...portalItems].sort((a,b)=>b.at-a.at)){if(o.collected)continue;if(o.kind==='portal'){paintPortal(o);continue}let d=o.at-local+1;if(d<(o.burn?-2:0)||d>145)continue;let [x,y,k]=project(laneX(o.l),d),s=laneW*k*.68;
    if(o.kind==='heart'||o.kind==='power'){if(!o.collected)paintPickupIdle2D(c,o,project,pickupUnit,t)}else {c.save();if(phoenixRebirth?.obstacle===o)c.globalAlpha=phoenixNow().obstacleOpacity;const b=burnFrame(o);if(b){c.globalAlpha*=b.body;c.translate(x,y);c.scale(1-b.dissolve*.12,1-b.dissolve*.48);c.translate(-x,-y);c.filter='brightness('+Math.max(.22,1-b.dissolve*.91)+') saturate(.72)'}if(!b||b.body>.015)paintObstacle(c,o,x,y,s,z.type,t);c.restore();obstacleMagic2D(c,o,x,y,s,o.at-local)}}
  paintAtmosphere2D(c,z.type,t,local,project,pickupUnit);if(mode==='menu')return;paintIceRamp2D(c,project,pickupUnit);const opacity=runnerVisibility()*ghostOpacity();
  const pose=runnerPose(sim,jump,slide), [x]=project(px,0), scale=pickupUnit, ground=h*.90;
  // Oblique projection makes the forward legs and reclined torso readable from behind.
  const screen=p=>[x+(p[0]+p[2]*.26)*scale,ground-(p[1]+p[2]*.36)*scale];
  if(opacity<.01){paintAbilities2D(c,pose,screen,project,pickupUnit);paintPickupEffects2D(c,project,pickupUnit);return}c.save();c.globalAlpha=opacity;
  const id=save.selected,baseColors=({princess:['#e17c90','#a13a59','#62263f'],prince:['#bd6454','#813a38','#482b35'],witch:['#8e77b7','#594377','#33294e'],court:['#8fae8a','#45694e','#243e37'],custom:['#d4c7a6','#9a8b77','#5d5851']}[id]||['#b694d4','#634c84','#342840']).map(phoenixTintHex);
  const colors=chosenOutfit(save.equip)&&id!=='dragos'?[1.32,.93,.58].map(k=>phoenixTintHex('#'+outfitColor(save.equip,[.67,.67,.59]).map(v=>Math.max(0,Math.min(255,Math.round(v*k*255))).toString(16).padStart(2,'0')).join(''))):baseColors;
  const color=artGradient(c,x-scale*.36,0,x+scale*.36,0,colors),skin=artGradient(c,x-scale*.24,0,x+scale*.25,0,['#f2c69a','#bd805e','#8f554b'].map(phoenixTintHex)),pants=artGradient(c,x-scale*.27,0,x+scale*.27,0,['#71605a','#39353e','#27282d'].map(phoenixTintHex));
  const limb=(a,b,width,col)=>{a=screen(a);b=screen(b);c.strokeStyle=col;c.lineWidth=scale*width;c.lineCap='round';c.beginPath();c.moveTo(...a);c.lineTo(...b);c.stroke()};
  const oval=(p,rx,ry,col)=>ellipse(...screen(p),scale*rx,scale*ry,col);
  const shadowY=ground-currentRampHeight()*scale,sg=c.createRadialGradient(x,shadowY,1,x,shadowY,scale*.65);sg.addColorStop(0,'#13201885');sg.addColorStop(1,'#13201800');ellipse(x,shadowY,scale*(.65-.15*pose.air),scale*.17,sg);
  if(pose.sliding>.25){for(let i=0;i<8;i++){const f=(sim*5+i/8)%1;c.globalAlpha=opacity*(1-f)*.45;ellipse(x+Math.sin(i*2.7)*scale*(.3+f*.4)-f*scale*.14,ground+f*scale*.30,scale*(.10+f*.18),scale*(.04+f*.06),'#dfc39b')}c.globalAlpha=opacity}
  if(id==='dragos'){
    paintCustomAvatar(c,dragosParts(sim,pose),x,ground,scale,Math.PI-.26,phoenixTintHex,.30);
    c.restore();paintAbilities2D(c,pose,screen,project,pickupUnit);paintPickupEffects2D(c,project,pickupUnit);return;
  }
  if(id==='custom'){
    paintCustomAvatar(c,customAvatarParts(pose,save.custom,save.equip,sim),x,ground,scale,Math.PI-.26,phoenixTintHex,.30);
    c.restore();paintAbilities2D(c,pose,screen,project,pickupUnit);paintPickupEffects2D(c,project,pickupUnit);return;
  }
  if(id==='prince'||save.equip.includes('cape'))paintCustomAvatar(c,heroCapeParts(pose,sim,.70,[.40,.11,.14]),x,ground,scale,Math.PI-.26,phoenixTintHex,.30);
  for(const leg of pose.legs){limb(leg.hip,leg.knee,.24,pants);limb(leg.knee,leg.ankle,.20,pants);limb(leg.ankle,[leg.ankle[0],leg.ankle[1],leg.ankle[2]+.22],.23,'#5a3d2c')}
  for(const arm of pose.arms){limb(arm.root,arm.elbow,.23,colors[2]);limb(arm.root,arm.elbow,.19,color);limb(arm.elbow,arm.hand,.15,skin);oval(arm.hand,.09,.09,skin);oval(arm.root,.15,.13,colors[0]);oval(arm.elbow,.105,.08,'#d1ac69')}
  limb(pose.hip,pose.shoulder,.61,colors[2]);limb(pose.hip,pose.shoulder,.54,color);oval(pose.hip,.28,.15,color);
  if(pose.sliding<.2){const top=screen(pose.shoulder),bot=screen(pose.hip),flutter=Math.sin(sim*12)*scale*.04;poly([[top[0]-scale*.27,top[1]+scale*.12],[top[0]+scale*.24,top[1]+scale*.10],[bot[0]+scale*.35+flutter,bot[1]+scale*.25],[bot[0]-scale*.30+flutter,bot[1]+scale*.26]],artGradient(c,top[0]-scale*.25,0,top[0]+scale*.32,0,[colors[2],colors[1],colors[0],colors[2]]));c.strokeStyle='#dfbd74';c.lineWidth=scale*.022;c.beginPath();c.moveTo(top[0]-scale*.22,top[1]+scale*.13);c.lineTo(bot[0]-scale*.25+flutter,bot[1]+scale*.22);c.stroke()}
  if(save.selected==='princess'||chosenOutfit(save.equip)==='robe'){const hem=[0,Math.max(.14,pose.hip[1]-.25*Math.cos(pose.tilt)),pose.hip[2]-.25*Math.sin(pose.tilt)];limb(hem,pose.hip,.71,color);limb([-.24,hem[1],hem[2]],[.24,hem[1],hem[2]],.075,'#e1ba65')}
  const belt=[0,pose.hip[1]+.12*Math.cos(pose.tilt),pose.hip[2]+.12*Math.sin(pose.tilt)];
  limb([-.25,belt[1],belt[2]],[.25,belt[1],belt[2]],.075,'#d7ad60');
  limb(pose.shoulder,pose.neck,.19,skin);oval(pose.head,.23,.27,skin);const hair=id==='court'||id==='witch'?['#d2c9b4','#8d887e','#514c53']:['#9b6840','#5b3928','#30231f'];oval([0,pose.head[1]+.09,pose.head[2]-.05],.245,.19,artGradient(c,x-scale*.23,0,x+scale*.22,0,hair));if(id==='princess'){limb([-.10,pose.head[1],pose.head[2]-.1],[-.12,pose.neck[1]-.16,pose.neck[2]-.18],.14,hair[1]);limb([.09,pose.head[1],pose.head[2]-.1],[.1,pose.neck[1]-.15,pose.neck[2]-.18],.14,hair[0])}
  if(save.selected==='princess'||save.selected==='prince'||save.equip.includes('crown')){
    const [hx,hy]=screen([0,pose.head[1]+.28,pose.head[2]]);c.fillStyle=artGradient(c,hx-scale*.2,hy,hx+scale*.2,hy,['#9c652c','#ffe2a0','#c28a37']);c.fillRect(hx-scale*.19,hy,scale*.38,scale*.08);
    for(let j=-1;j<2;j++)poly([[hx+j*scale*.12-scale*.05,hy],[hx+j*scale*.12,hy-scale*.13],[hx+j*scale*.12+scale*.05,hy]],'#f7d68e');ellipse(hx,hy+scale*.04,scale*.033,scale*.029,'#972b4d')
  }
  qualityAvatar2D(c,pose,screen,scale,colors,id);
  c.restore();
  paintAbilities2D(c,pose,screen,project,pickupUnit);
  paintPickupEffects2D(c,project,pickupUnit);
}
