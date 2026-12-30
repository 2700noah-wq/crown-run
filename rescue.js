/* v0.9.1 – single-use phoenix resurrection and climbable ice ramps.
   All timings are simulation seconds; the rescue never opens a dialog or portal. */
const abilityDurations={book:3.5,magnet:5,rose:5,time:3.5,phoenix:6,dragon:4,frost:4,ghost:3.5,vines:4,rift:5};
const boltDistance=100;
const rebirthLength=1.85;
const phoenixClocks={burn:.18,ash:.64,ignite:.93,form:1.13,clear:1.30,stand:1.57};
function phoenixFrame(elapsed){
 const t=Math.max(0,elapsed),e=easePickup,c=phoenixClocks;
 const fall=e(t/.34)*(1-e((t-c.form)/.44));
 const opacity=(1-e((t-c.burn)/(c.ash-c.burn)))+e((t-c.form)/(c.stand-c.form));
 const ash=e((t-.30)/.34)*(1-e((t-c.ignite)/.44));
 const fire=e(t/.18)*(1-e((t-.45)/.28));
 const glow=e((t-c.ignite)/.22)*(1-e((t-1.58)/.44));
 const obstacleOpacity=1-e((t-c.ignite)/(c.clear-c.ignite));
 return {t,fall,opacity:Math.min(1,opacity),ash,fire,glow,obstacleOpacity,wings:e((t-c.form)/.34),stage:t<c.ash?'Verbrennt':t<c.ignite?'Asche':t<c.stand?'Wiedergeburt':'Auferstanden'};
}
function beginPhoenix(o){
 delete active.phoenix;
 phoenixRebirth={started:sim,obstacle:o,hitX:px,l:o.l};
 jump=slide=0;iceRamp=null;sound('hit');
}
function phoenixNow(){return phoenixRebirth?phoenixFrame(sim-phoenixRebirth.started):null}
function phoenixVisualTint(){const r=phoenixNow();return r?{color:r.glow>0?'#ffe09a':'#35242c',amount:r.glow*.58+r.fire*.64}:phoenixAfterglow>0?{color:'#ffd88b',amount:phoenixAfterglow*.35}:null}
function phoenixTintHex(hex){
 const t=phoenixVisualTint();if(!t||!/^#[\da-f]{6}$/i.test(hex))return hex;
 return '#'+powerRGB(hex).map((v,i)=>Math.round(255*mixPickup(v,powerRGB(t.color)[i],Math.min(1,t.amount))).toString(16).padStart(2,'0')).join('');
}
function updatePhoenix(){
 const r=phoenixNow();if(!r)return;
 if(r.t>=phoenixClocks.clear&&!phoenixRebirth.obstacle.collected){phoenixRebirth.obstacle.collected=true;objects=objects.filter(o=>o!==phoenixRebirth.obstacle);sound('power')}
 if(r.t>=rebirthLength){phoenixRebirth=null;phoenixAfterglow=1;invul=Math.max(invul,1);return}
}
function phoenixParticles(r,pose){
 if(!r)return [];
 const items=[],p=(p,color,size,alpha,kind='spark')=>{if(alpha>.001)items.push({p,color,size,alpha:Math.min(1,alpha),kind})};
 const t=r.t;
 // A dark ash pile remains at the collision point while the character is absent.
 for(let i=0;i<30;i++){
   const a=i*2.39996,rr=.13+.63*((i*17%29)/29),f=(i*13%31)/31;
   const lift=easePickup((t-.93)/.42),fall=easePickup((t-.28)/.36);
   const y=.055+(.30+f*.9)*(1-fall)+lift*(.5+f*1.35);
   p([Math.cos(a+t*.4)*rr*(1-lift*.60),y,Math.sin(a+t*.4)*rr*.63],r.glow>.12?(i%3?'#ffc763':'#fff3c0'):(i%3?'#615257':'#342d30'),.07+f*.07,r.ash,'ash')
 }
 for(let i=0;i<22;i++){
   const f=(t*2.8+i/22)%1,a=i*2.399+t*5;
   p([Math.cos(a)*(.22+.39*f),.14+f*1.9,Math.sin(a)*(.2+f*.23)],f<.45?'#ffde72':'#f55a22',.19+f*.18,r.fire*(1-f*.7),'flame');
 }
 for(let i=0;i<22;i++){
   const f=(i/22+t*1.6)%1,a=i*2.399+t*4,rr=.22+f*.91;
   p([Math.cos(a)*rr,.12+f*2.0,Math.sin(a)*rr*.68],i%3?'#ffe097':'#fff9db',.08+f*.09,r.glow*(1-f*.6),'spark')
 }
 if(r.glow>0)items.push({kind:'ring',p:[0,.06,0],size:.65+1.05*r.glow,alpha:r.glow*.8,color:'#ffca67',flat:true});
 return items;
}
// One ramp per encountered jump obstacle. The same profile drives the mesh and the runner's elevation.
function frostTarget(o){return o.kind==='ob'&&o.ob?.[1]==='jump'&&!o.collected}
function rampProfile(o,from=-Infinity){
 const half=o.ob[2]==='gap'?1.5:1.25,topStart=o.at-half-.25,topEnd=o.at+half+.25;
 const rampLen=5.0;
 return {obstacle:o,l:o.l,start:Math.max(topStart-rampLen,from),topStart,topEnd,end:topEnd+rampLen,height:2.05,entered:false};
}
function iceRampHeight(r,at){
 if(!r||at<=r.start||at>=r.end)return 0;
 if(at<r.topStart)return r.height*easePickup((at-r.start)/(r.topStart-r.start));
 if(at<=r.topEnd)return r.height;
 return r.height*easePickup((r.end-at)/(r.end-r.topEnd));
}
function updateIceRamp(prev,now){
 if(iceRamp){
   if(now>=iceRamp.end||!iceRamp.entered&&(iceRamp.l!==lane||!(active.frost>0)||iceRamp.obstacle.collected))iceRamp=null;
   else if(now>=iceRamp.start){iceRamp.entered=true;slide=0;}
 }
 if(!iceRamp&&active.frost>0&&!portal&&!phoenixRebirth&&boost<=0){
   const candidate=objects.filter(o=>frostTarget(o)&&!o.done&&o.l===lane&&o.at>now&&o.at-now<24).sort((a,b)=>a.at-b.at)[0];
   if(candidate){const r=rampProfile(candidate,prev);if(r.topStart-r.start>=1.15){r.entered=now>=r.start;r.started=sim;iceRamp=r;if(r.entered)slide=0}}
 }
}
function rampProtects(o){return !!iceRamp&&iceRamp.obstacle===o&&iceRamp.entered&&local>=iceRamp.start&&local<=iceRamp.end&&iceRampHeight(iceRamp,local)>.7}
function currentRampHeight(){return iceRamp?.entered?iceRampHeight(iceRamp,local):0}
function runnerPoseForRescue(p){
 const r=phoenixNow(),height=currentRampHeight();
 if(!r&&!height)return p;
 const pts=[p.hip,p.shoulder,p.neck,p.head,...p.legs.flatMap(l=>[l.hip,l.knee,l.ankle]),...p.arms.flatMap(a=>[a.root,a.elbow,a.hand])];
 if(r){
   // Fall forward as a whole articulated body, rather than shrinking it.
   const tilt=r.fall*1.35,co=Math.cos(tilt),si=Math.sin(tilt),root=.18;
   for(const v of pts){let y=v[1]-root,z=v[2];v[1]=root+y*co-z*si;v[2]=y*si+z*co}
   const floor=Math.min(...pts.map(v=>v[1]));
   if(floor<.12)for(const v of pts)v[1]+=.12-floor;
   p.tilt+=tilt;p.sliding=Math.max(p.sliding,r.fall);p.air=0;
 }
 if(height){for(const v of pts)v[1]+=height;p.height+=height}
 return p;
}
const rampGrowth=r=>r.entered?1:easePickup((sim-(r.started??sim))/.32);
function rampVisible(){return iceRamp&&iceRamp.end>local-5&&iceRamp.start<local+40?iceRamp:null}
function buildIceRampMeshes(create){
 const up=[],plateau=[];
 // Shape contains curved rise, a full-width top and faceted icy sides.
 const tri=(arr,a,b,c,n)=>{for(const p of [a,b,c])arr.push(...p,...n)};
 const quad=(arr,a,b,c,d,n)=>{tri(arr,a,b,c,n);tri(arr,a,c,d,n)};
 for(let i=0;i<10;i++){
   const a=i/10,b=(i+1)/10,z=a-.5,Z=b-.5,y=easePickup(a),Y=easePickup(b);
   const n=[0,b-a,y-Y],len=Math.hypot(n[1],n[2]);n[1]/=len;n[2]/=len;
   quad(up,[-.5,y,z],[.5,y,z],[.5,Y,Z],[-.5,Y,Z],n);
   quad(up,[-.5,0,z],[-.5,y,z],[-.5,Y,Z],[-.5,0,Z],[-1,0,0]);quad(up,[.5,0,z],[.5,0,Z],[.5,Y,Z],[.5,y,z],[1,0,0]);
 }
 quad(plateau,[-.5,1,-.5],[.5,1,-.5],[.5,1,.5],[-.5,1,.5],[0,1,0]);
 quad(plateau,[-.5,0,-.5],[-.5,1,-.5],[-.5,1,.5],[-.5,0,.5],[-1,0,0]);
 quad(plateau,[.5,0,-.5],[.5,0,.5],[.5,1,.5],[.5,1,-.5],[1,0,0]);
 return {'ice-ramp-up':create(up),'ice-ramp-top':create(plateau)};
}
function renderIceRamp3D(){
 const r=rampVisible();if(!r)return;
 const x=laneX(r.l),w=1.88,col=[.46,.80,.94],top=[.68,.92,1],growth=rampGrowth(r);if(growth<.01)return;
 const seg=(type,a,b,yaw,c)=>draw(type,x,.035,(a+b)/2-local+4,w,r.height*growth,b-a,c,yaw);
 seg('ice-ramp-up',r.start,r.topStart,0,col);seg('ice-ramp-top',r.topStart,r.topEnd,0,top);seg('ice-ramp-up',r.topEnd,r.end,Math.PI,col);
 // Thin glowing frost seams follow the same curved top.
 for(let j=0;j<=12;j++){const d=mixPickup(r.start,r.end,j/12);if(d-local< -6)continue;const y=iceRampHeight(r,d)*growth+.04;box(x,y,d-local+4,w*.97,.035,.075,[.85,.97,1]);}
}
function paintIceRamp2D(c,project,unit){
 const r=rampVisible();if(!r)return;
 const x=laneX(r.l),hw=.94,growth=rampGrowth(r);if(growth<.01)return;
 const p=(side,at,height)=>{const [sx,y,k]=project(x+side*hw,at-local);return [sx,y-height*unit*k]};
 // Distant panels first. Top stays exactly aligned with the height used for the runner.
 const divisions=[r.start,r.topStart,r.topEnd,r.end].flatMap((a,i,arr)=>i===arr.length-1?[a]:Array.from({length:10},(_,k)=>mixPickup(a,arr[i+1],k/10)));
 c.save();for(let i=divisions.length-1;i>0;i--){
   const a=divisions[i-1],b=divisions[i];if(b-local< -2)continue;
   const h=iceRampHeight(r,a)*growth,H=iceRampHeight(r,b)*growth;
   const A=p(-1,a,h),B=p(1,a,h),C=p(1,b,H),D=p(-1,b,H);
   c.globalAlpha=.72;artPoly(c,[A,p(-1,a,0),p(-1,b,0),D],'#408eba');artPoly(c,[B,p(1,a,0),p(1,b,0),C],'#64b8da');c.globalAlpha=1;
   artPoly(c,[A,B,C,D],artGradient(c,A[0],A[1],C[0],C[1],['#bdeeff','#72bce9','#d9faff']));
   c.strokeStyle='#e7fcff99';c.lineWidth=1;c.beginPath();c.moveTo(...A);c.lineTo(...B);c.stroke();
 }c.restore();
}
