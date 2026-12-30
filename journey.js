/* v1.1: continuous zone travel and persistent obstacle combustion. */
const journeyStories=[
 ['Ein Feuerball sprengt das verschlossene Schlosstor.','fire'],
 ['Der König wehrt deinen Feuerball ab – ein Portal reißt dich ins Gebirge.','rift'],
 ['Der Bergpass führt tief unter die Erde.','mist'],
 ['Hinter den Kristallen öffnet sich ein immergrüner Wald.','mist'],
 ['Die Bäume weichen einer weiten Wiese.','mist'],
 ['Dein Feuerball öffnet das Schlosstor ein zweites Mal.','fire'],
 ['Der Feuerball trifft den König. Du entkommst in die Wüste.','fire']
];
let journeyArrival=null;
function clearJourney(){journeyArrival=null;$('zoneVeil').style.opacity=0;$('zoneStory').style.opacity=0;$('zoneStory').textContent=''}
function arriveJourney(name,story,theme){journeyArrival={at:sim,theme};$('zoneStory').textContent=name+' · '+story;updateJourney()}
function journeyPreview(){
 if(dimensionTime>0&&dimensionTime<.55)return {alpha:easePortal(1-dimensionTime/.55),theme:'rift'};
 if(stage<7&&dimensionTime<=0){return {alpha:easePortal((local-784)/16),theme:journeyStories[stage][1]}}
 return {alpha:0,theme:'mist'};
}
function updateJourney(){
 const pre=journeyPreview(),age=journeyArrival?sim-journeyArrival.at:99,after=easePortal(1-age/.65);
 const v=$('zoneVeil'),n=$('zoneStory'),arrival=journeyArrival&&after>pre.alpha;
 v.style.opacity=Math.max(after,pre.alpha).toFixed(3);
 v.dataset.theme=arrival?journeyArrival.theme:pre.theme;
 n.style.opacity=(journeyArrival?easePortal(age/.3)*easePortal((3.8-age)/.65):0).toFixed(3);
 if(age>=3.8&&journeyArrival){journeyArrival=null;n.textContent=''}
}
const burnDuration=1.38;
function dragonReach(v){return Math.max(8.5,v*.54+1)}
function igniteObstacle(o){
 if(o.burn||o.ob[2]==='gap')return false;
 o.burn={started:sim,seed:o.at*.713+o.l*7.37};o.done=true;return true;
}
function updateDragonBurns(){
 if(!(active.dragon>0))return;
 const reach=dragonReach(speed);
 for(const o of objects){
  if(o.kind!=='ob'||o.done||o.l!==lane||o.ob[2]==='gap'||Math.abs(laneX(o.l)-px)>.85)continue;
  const d=o.at-local;
  if(d>=-1&&d<=reach)igniteObstacle(o);
 }
}
function burnFrame(o){
 if(!o.burn)return null;
 const t=Math.max(0,sim-o.burn.started),dissolve=easePortal((t-.045)/.46);
 return {t,dissolve,body:1-dissolve,flame:easePortal(t/.09)*(1-easePortal((t-.53)/.40)),smoke:easePortal((t-.18)/.34)*(1-easePortal((t-.75)/.63))};
}
function burnParticles(o){
 const b=burnFrame(o);if(!b)return [];
 const s=o.burn.seed,h=o.ob[1]==='side'?1.65:o.ob[1]==='slide'?1.42:.70,out=[];
 for(let i=0;i<20;i++){
  const a=s+i*2.399,f=(b.t*3.1+i*.137)%1,spread=.58+f*.42;
  out.push({kind:'flame',x:Math.cos(a)*spread,y:.12+h*(.12+f*.88)+f*.8,z:Math.sin(a)*.37,size:.12+Math.sin(f*Math.PI)*.24,alpha:b.flame*(1-f*.70),col:f<.30?'#fff1a4':f<.62?'#ffac34':'#ee5625'});
 }
 for(let i=0;i<19;i++){
  const a=s+i*2.399,t=b.t-i*.018;if(t<0)continue;const life=Math.max(0,1-t/1.26),r=.35+t*(.8+(i%3)*.17);
  out.push({kind:'ember',x:Math.cos(a)*r,y:Math.max(.045,h*(.2+i%4*.19)+t*(2.5+i%3*.45)-t*t*2.1),z:Math.sin(a)*r-.65*t,size:.036+life*.053,alpha:life*easePortal(t/.12),col:i%3===0?'#ffe9a7':'#ff7429'});
 }
 for(let i=0;i<7;i++){
  const f=(b.t*.9+i/7)%1,a=s+i*3.1;
  out.push({kind:'smoke',x:Math.cos(a)*(.26+f*.54)+f*.25,y:h*.25+f*2.5,z:Math.sin(a)*.55-f*.38,size:.25+f*.41,alpha:b.smoke*(1-f)*.43,col:'#494044'});
 }
 return out.filter(p=>p.alpha>.008);
}
function renderBurn3D(o,x,z){
 const b=burnFrame(o);if(!b)return;
 modelOpacity=b.smoke*.7;qualityMaterial(9,()=>draw('q-shadow',x,.014,z,2.2,1,1.8,[.12,.06,.025]));modelOpacity=1;
 for(const p of burnParticles(o)){modelOpacity=p.alpha;draw(p.kind==='ember'?'pickup-spark':'fx-cloud',x+p.x,p.y,z+p.z,p.size,p.size*(p.kind==='flame'?2.2:1.2),p.size,powerRGB(p.col),0,p.kind==='flame'?.18:0)}
 modelOpacity=1;
}
function paintBurn2D(c,o,x,y,s){
 const b=burnFrame(o);if(!b)return;c.save();
 c.globalAlpha=b.smoke*.66;artOval(c,x,y,s*.7,s*.17,'#30211b');
 c.globalCompositeOperation='source-over';
 for(const p of burnParticles(o)){
  const xx=x+p.x*s*.68,yy=y-p.y*s*.67+p.z*s*.11,r=Math.max(.4,p.size*s*.72);c.globalAlpha=p.alpha;
  if(p.kind==='ember'){c.fillStyle=p.col;c.shadowColor='#ff882a';c.shadowBlur=r*2;c.fillRect(xx-r*.55,yy-r,r,2*r);c.shadowBlur=0;continue}
  const g=c.createRadialGradient(xx,yy,0,xx,yy,r*1.1);g.addColorStop(0,p.kind==='flame'?'#fff6b8':p.col);g.addColorStop(.4,p.col);g.addColorStop(1,p.col+'00');
  if(p.kind==='smoke')artOval(c,xx,yy,r*1.25,r*.92,g);
  else{c.fillStyle=g;c.beginPath();c.moveTo(xx,yy+r);c.bezierCurveTo(xx-r*1.5,yy+r*.1,xx-r*.7,yy-r*.6,xx+Math.sin(sim*12+p.x)*r*.8,yy-r*2);c.bezierCurveTo(xx+r*.2,yy-r*.4,xx+r*1.4,yy+r*.25,xx,yy+r);c.fill()}
 }
 c.restore();
}
function paintRoadLight2D(c,x,y,w,h,road,type){
 const glow=c.createLinearGradient(x-road*.52,0,x+road*.52,0);glow.addColorStop(0,'#1c2a282a');glow.addColorStop(.32,'#ffffff00');glow.addColorStop(.62,'#fff6db19');glow.addColorStop(1,'#22231c36');
 c.save();c.beginPath();c.moveTo(x,y);c.lineTo(x+road*.63,h);c.lineTo(x-road*.63,h);c.closePath();c.clip();c.fillStyle=glow;c.fillRect(0,y,w,h-y);c.restore();
}
