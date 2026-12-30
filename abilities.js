/* v0.9 – deterministic, pose-relative magic, shared by both renderers.
   FX are cosmetic: collision, speed, rewards and durations remain in game.js. */
const abilityDescriptions={
 book:'Schwebende Runenseiten und magische Portale',bolt:'Elektrische Blitze und eine schnelle Lichtspur',
 magnet:'Pulsierende Magnetwellen ziehen Herzen an',rose:'Alle Herzen werden zu Gold; goldene Blüten umgeben dich',
 time:'Eine rotierende Zeitspirale und ein magisches Zifferblatt',phoenix:'Feurige Flügel und glühende Federn',
 dragon:'Ein Feuerstrahl direkt aus dem Mund',frost:'Eiskristalle und gefrorene bewegliche Hindernisse',
 ghost:'Ein durchscheinender Körper mit Geisternachbildern',vines:'Wachsende Ranken und eine Brücke über Abgründe',
 rift:'Ein kosmischer Wirbel und Sterne in der Zufallsdimension'
};
const goldHeart='#ffd05a';
const heartTint=()=>active.rose>0?goldHeart:heartColor;
const frostTarget=o=>o.kind==='ob'&&/Fallen|Pendelklinge|roll|Lore|Fallender|Dampf|Lawine/.test(o.ob[0]);
function abilityState(){return {...active,bolt:boost>0?1:0,rift:dimensionTime>0?dimensionTime:0}}
function ghostOpacity(){return active.ghost>0?.48:1}
function magnetPose(o,d,pose){
 if(o.kind!=='heart'||!(active.magnet>0)||d>13||d<0)return {x:laneX(o.l),y:pose.y};
 const f=easePickup(1-d/13);
 return {x:mixPickup(laneX(o.l),px,f*.92),y:pose.y+.36*Math.sin(f*Math.PI)};
}
function abilityFrame(s,t,pose){
 const items=[],tau=Math.PI*2,fract=x=>x-Math.floor(x);
 const point=(p,color,size,alpha=1,kind='spark')=>items.push({kind,p,color,size,alpha});
 const line=(a,b,color,width,alpha=1)=>items.push({kind:'line',a,b,color,size:width,alpha});
 const ring=(p,r,color,alpha=.7,flat=true)=>items.push({kind:'ring',p,color,size:r,alpha,flat});
 const on=id=>s[id]>0;
 const hip=pose.hip,head=pose.head,cy=hip[1]+.3;
 if(on('book')){
   ring([0,.045,0],.83,'#8ebdff',.65);
   for(let i=0;i<5;i++){const a=t*3+i*tau/5;point([Math.cos(a)*.9,cy+.25*Math.sin(a*2),Math.sin(a)*.65],'#b4d7ff',.17,.92,'page')}
 }
 if(on('bolt')){
   for(let j=0;j<4;j++){let a=[Math.sin(j*2.7+t*16)*.35,cy, -.12];for(let i=1;i<=5;i++){const b=[Math.sin(i*3+j*2+t*24)*(.25+i*.12),Math.max(.15,cy-i*.21+Math.cos(i+j+t*15)*.15),-i*.85];line(a,b,i%2?'#bcefff':'#fff17d',.045,1-i*.1);a=b}}
   for(let j=0;j<9;j++){let f=fract(t*3+j/9);line([Math.sin(j*2.4)*1.45,.12,-f*7],[Math.sin(j*2.4)*1.45,.12,-f*7-1.6],'#fde171',.035,.85*(1-f))}
 }
 if(on('magnet')){
   for(let i=0;i<3;i++){const f=fract(t*1.5+i/3);ring([0,.06,0],.55+f*2.1,'#ff6794',(1-f)*.7)}
   for(let side of [-1,1])for(let i=0;i<6;i++){const f=fract(t*1.8+i/6);point([side*(2.5*(1-f)+.15),cy+.28*Math.sin(f*Math.PI),2.1*(1-f)],'#ffb5ce',.09,.9,'heart')}
 }
 if(on('rose')){
   for(let i=0;i<12;i++){const a=t*2.5+i*tau/12,f=fract(t*.9+i/12);point([Math.cos(a)*(.65+f*.42),.2+f*2.25,Math.sin(a)*.63],'#ffd05a',.11,.85*(1-f*.6),'petal')}
   ring([0,.05,0],.78,'#ffd979',.65);
 }
 if(on('time')){
   ring([0,.055,0],1.17,'#ffe0a0',.85);
   for(let i=0;i<12;i++){let a=i*tau/12;line([Math.cos(a)*.95,.067,Math.sin(a)*.95],[Math.cos(a)*1.13,.067,Math.sin(a)*1.13],'#fff4c4',.045,.9)}
   for(let j=0;j<2;j++){let a=t*(j?1.8:.35);line([0,.075,0],[Math.cos(a)*(.7+j*.22),.075,Math.sin(a)*(.7+j*.22)],'#ffe0a0',.07,.95)}
   for(let i=0;i<10;i++){let f=fract(t*.6+i/10),a=t*1.7+i*1.25;point([Math.cos(a)*.92,.1+f*2.1,Math.sin(a)*.92],'#ffda82',.07,.8)}
 }
 if(on('phoenix')){
   for(let side of [-1,1]){const flap=.12+.22*Math.sin(t*7);for(let i=0;i<7;i++){const f=i/6,a=[side*.24,pose.shoulder[1]-.08,pose.shoulder[2]-.26];const b=[side*(.67+f*1.03),a[1]+.48+flap-f*.82,a[2]-.23-.67*f];line(a,b,i%2?'#ff8b38':'#ffce67',.105-f*.045,.93);point(b,'#ffe9a4',.095,.84,'petal')}}
   for(let i=0;i<7;i++){let f=fract(t*1.5+i/7);point([Math.sin(i*2.6)*f*.8,cy+.6*f,-f*2.4],'#ff632d',.10*(1-f*.5),1-f,'petal')}
 }
 if(on('dragon')){
   // The runner faces +Z. This point is on the lower front face of the head,
   // not the torso or the ground; the same anchor follows jump and slide.
   const mouth=[0,head[1]-.09,head[2]+.23];
   point(mouth,'#fff2a1',.14,.95,'flame');
   line(mouth,[0,mouth[1]+.05,mouth[2]+2.1],'#ff9728',.22,.82);line(mouth,[0,mouth[1]+.05,mouth[2]+1.7],'#fff4ba',.095,.95);
   for(let i=0;i<22;i++){let f=fract(t*2.8+i/22),a=i*2.399+t*7,r=f*(.15+.45*f),p=[mouth[0]+Math.cos(a)*r,mouth[1]+Math.sin(a)*r+.14*f,mouth[2]+f*5.2];point(p,f<.28?'#fff3a1':f<.68?'#ffb02e':'#f04c1c',.16+f*.27,(1-f*.78),'flame')}
   for(let i=0;i<8;i++){let f=fract(t*1.9+i/8);point([Math.sin(i*3.1)*f*.84,mouth[1]+f*.7,mouth[2]+f*5.6],'#ffc04e',.055,1-f)}
 }
 if(on('frost')){
   ring([0,.05,0],1.03,'#a8ecff',.8);
   for(let i=0;i<12;i++){let a=t*.95+i*tau/12,f=fract(t*.65+i/12);point([Math.cos(a)*(1+f*.25),.15+f*2.1,Math.sin(a)],'#c7f7ff',.13,.85,'ice')}
 }
 if(on('ghost')){
   for(let i=0;i<3;i++){let f=fract(t*1.35+i/3);point([Math.sin(i*2+t)*.28,cy+.12,-.45-f*2.3],'#b8e4ed',.42*(1-f*.3),.42*(1-f),'wisp')}
   for(let i=0;i<7;i++){let f=fract(t*.8+i/7),a=t*2+i*tau/7;point([Math.cos(a)*.74,cy+.6*f,Math.sin(a)*.55-.3],'#d2fff9',.09,1-f)}
 }
 if(on('vines')){
   for(let side of [-1,1]){let a=[side*.28,.08,0];for(let i=1;i<=9;i++){let u=i/9,b=[side*(.3+.36*u)+Math.sin(u*8+t*4)*.13,.09+u*.91, -.12-u*.6];line(a,b,'#378743',.09,.95);point(b,i%2?'#a1e970':'#54c76d',.14,.9,'petal');a=b}}
 }
 if(on('rift')){
   const entry=easePickup((10-s.rift)/.8);if(entry<1){ring([0,pose.head[1]-.3,1.3],.3+entry*2.2,'#d7a8ff',1-entry,false);ring([0,.05,0],.4+entry*3.1,'#e6b5ff',1-entry)}
   for(let j=0;j<3;j++){let a=t*2.4+j*tau/3;for(let i=0;i<7;i++){let f=i/7,b=a-f*1.45;point([Math.cos(b)*(1.1+f*.35),cy+Math.sin(b)*(.7+f*.4),Math.sin(b+t)*.7],'#c295ff',.13*(1-f*.65),.9*(1-f*.6))}}
   ring([0,.06,0],1.12,'#ba8bff',.75)
 }
 return items;
}
function renderAbilities3D(pose){
 const yaw=pose.sliding*.14,world=p=>[px+Math.cos(yaw)*p[0]+Math.sin(yaw)*p[2],p[1],4-Math.sin(yaw)*p[0]+Math.cos(yaw)*p[2]];
 for(const e of abilityFrame(abilityState(),sim,pose)){
   modelOpacity=e.alpha*runnerVisibility();const col=powerRGB(e.color);
   if(e.kind==='ring'){draw('portal-ring',...world(e.p),e.size,e.size,1,col,0,e.flat?Math.PI/2:0);continue}
   if(e.kind==='line'){const a=world(e.a),b=world(e.b),d=b.map((v,i)=>v-a[i]);draw('fx-line',...a.map((v,i)=>(v+b[i])/2),e.size,Math.hypot(...d),e.size,col,Math.atan2(d[0],d[2]),Math.atan2(Math.hypot(d[0],d[2]),d[1]));continue}
   if(e.kind==='heart'){renderHeart3D(...world(e.p),sim,e.size*3,sim*.5,heartTint());continue}
   const type=e.kind==='flame'||e.kind==='wisp'?'fx-cloud':e.kind==='ice'?'fx-ice':e.kind==='page'?'fx-page':'pickup-spark';
   draw(type,...world(e.p),e.size*(e.kind==='wisp'?1.7:1),e.size*(e.kind==='flame'?1.25:e.kind==='wisp'?2:1.55),e.size*(e.kind==='flame'?2.4:1),col,e.kind==='flame'?0:sim*2,0);
 }
 modelOpacity=1;
}
function paintAbilities2D(c,pose,screen,project,unit){
 const proj=p=>{const [x,y]=screen(p);if(p[2]<=.3)return [x,y,1];const [sx,gy,k]=project(px+p[0],p[2]);const mix=easePickup((p[2]-.3)/1.8);return [mixPickup(x,sx,mix),mixPickup(y,gy-p[1]*unit*k,mix),mixPickup(1,k,mix)]};
 c.save();
 for(const e of abilityFrame(abilityState(),sim,pose)){
   c.globalAlpha=e.alpha*runnerVisibility();c.strokeStyle=e.color;c.fillStyle=e.color;
   if(e.kind==='line'){let a=proj(e.a),b=proj(e.b);c.lineWidth=Math.max(1,e.size*unit*a[2]);c.lineCap='round';c.beginPath();c.moveTo(a[0],a[1]);c.lineTo(b[0],b[1]);c.stroke();continue}
   const [x,y,k]=proj(e.p),r=Math.max(.6,e.size*unit*k);
   if(e.kind==='ring'){c.lineWidth=Math.max(1,unit*.024);c.beginPath();c.ellipse(x,y,r,r*.27,0,0,Math.PI*2);c.stroke();continue}
   if(e.kind==='heart'){paintGemHeart(c,x,y,r);continue}
   if(e.kind==='flame'||e.kind==='wisp'){
     const rr=r*(e.kind==='wisp'?1.6:1),g=c.createRadialGradient(x,y,0,x,y,rr);g.addColorStop(0,e.kind==='flame'?'#fff3a1':e.color);g.addColorStop(.4,e.color);g.addColorStop(1,e.color+'00');if(e.kind==='flame'){c.fillStyle=g;c.beginPath();c.moveTo(x,y+rr*.75);c.bezierCurveTo(x-rr*1.1,y+rr*.3,x-rr*.82,y-rr*.55,x+Math.sin(sim*12+x)*rr*.47,y-rr*1.85);c.bezierCurveTo(x+rr*.23,y-rr*.55,x+rr*1.1,y+rr*.25,x,y+rr*.75);c.fill()}else artOval(c,x,y,rr,rr*1.8,g);continue;
   }
   if(e.kind==='page'){c.save();c.translate(x,y);c.rotate(Math.sin(sim*3+x)*.65);c.fillRect(-r*.7,-r,r*1.4,r*2);c.strokeStyle='#4b70aa';c.lineWidth=1;for(let j=-1;j<=1;j++){c.beginPath();c.moveTo(-r*.5,j*r*.45);c.lineTo(r*.5,j*r*.45);c.stroke()}c.restore();continue}
   artPoly(c,[[x,y-r*(e.kind==='ice'?1.8:1.2)],[x+r*.65,y],[x,y+r*1.2],[x-r*.65,y]],e.color);
 }
 c.restore();
}
// Local environmental feedback for abilities, without changing obstacle hitboxes.
function obstacleFX(o,d){
 if(o.kind!=='ob'||d>22||d< -3)return null;
 if(active.vines>0&&o.ob[2]==='gap')return 'vines';
 if(active.frost>0&&frostTarget(o))return 'frost';
 if(active.dragon>0&&o.ob[2]!=='gap'&&Math.abs(laneX(o.l)-px)<.95&&d<5.5)return 'dragon';
 return null;
}
function obstacleMagic3D(o,x,z){
 const fx=obstacleFX(o,z-4);if(!fx)return;
 if(fx==='vines'){const len=o.ob[1]==='side'?7:2.1;for(let i=0;i<12;i++){let zz=z-len/2+len*i/11;box(x,.10,zz,1.8,.13,.20,[.31,.53,.17]);for(let s of [-1,1])draw('fx-line',x+s*(.73+.08*Math.sin(i+sim*4)),.16,zz,.12,len/11+.13,.12,[.24,.64,.19],0,Math.PI/2)}}
 if(fx==='frost'){modelOpacity=.58;box(x,.7,z,1.72,1.4,.95,[.52,.83,.97]);modelOpacity=1;for(let i=0;i<5;i++)draw('fx-ice',x+(i-2)*.32,.2+(i%3)*.65,z-.48,.26,.56,.27,[.67,.94,1],i*.8)}
 if(fx==='dragon'){for(let i=0;i<7;i++){let f=(sim*3+i/7)%1;modelOpacity=1-f;draw('fx-cloud',x+Math.sin(i*2.4)*.65,.3+f*1.5,z-.35,.25+f*.25,.45,.28,[1,.32+f*.33,.06])}modelOpacity=1}
}
function obstacleMagic2D(c,o,x,y,s,d){
 const fx=obstacleFX(o,d);if(!fx)return;c.save();
 if(fx==='vines'){for(let i=0;i<6;i++){let yy=y-s*.04-i*s*.10;artOval(c,x,yy,s*.76,s*.075,'#497d2a');for(let side of [-1,1])artOval(c,x+side*s*.58,yy-s*.025,s*.15,s*.08,'#a5d569')}}
 if(fx==='frost'){c.globalAlpha=.6;c.fillStyle='#9feaff';c.fillRect(x-s*.69,y-s*1.15,s*1.38,s*1.12);c.globalAlpha=.9;for(let i=0;i<5;i++){let xx=x+(i-2)*s*.26,yy=y-s*(.18+i%3*.29);artPoly(c,[[xx,yy-s*.28],[xx+s*.10,yy],[xx,yy+s*.18],[xx-s*.10,yy]],'#d2f8ff')}}
 if(fx==='dragon'){for(let i=0;i<7;i++){let f=(sim*3+i/7)%1;c.globalAlpha=1-f;let xx=x+Math.sin(i*2.4)*s*.65,yy=y-s*(.15+f*1.5),r=s*(.12+f*.15);artOval(c,xx,yy,r,r*1.7,i%2?'#ffb62e':'#f36122')}}
 c.restore();
}
