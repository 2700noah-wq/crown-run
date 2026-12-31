'use strict';
const $=id=>document.getElementById(id), canvas=$('world'), gl=canvas.getContext('webgl',{antialias:true,alpha:false});
const sound=id=>window.CrownAudio?.play(id), audioMode=m=>window.CrownAudio?.setMode(m);
const rand=a=>a[Math.floor(Math.random()*a.length)], clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
const common=[['Holzkiste','jump'],['Fass','jump'],['Steinbarriere','jump'],['Bodenriss','jump','gap'],['Feuerlinie','slide'],['Magische Barriere','slide'],['Runenring','jump'],['Kistenstapel','side'],['Trümmer','side'],['Abgrund','side','gap']];
const meadow=[['Baumstamm','jump'],['Dornenhecke','jump'],['Ast','slide'],['Felsbrocken','side'],['Heuwagen','side']];
const castle=[['Fallenbalken','jump'],['Fallgitter','slide'],['Pendelklinge','slide'],['Ritterstatue','side'],['Marmorsäule','side']];
const rocky=[['Felskante','jump'],['Felsspalt','jump','gap'],['Felsüberhang','slide'],['Geröll','side'],['Fallender Fels','side']];
const mountain=[['Brückenlücke','jump','gap'],['Bergkiefer','jump'],['Schneeverwehung','jump'],['Sicherungsseil','jump'],['Kiefernast','slide'],['Brückenträger','slide'],['Schneebogen','slide'],['Eisblock','side'],['Wegrand','side','gap'],['Lawine','side']];
const cave=[['Stalagmiten','jump'],['Kristallbogen','jump'],['Wasserrinne','jump','gap'],['Minenmauer','jump'],['Stalaktiten','slide'],['Stützbalken','slide'],['Wurzelgeflecht','slide'],['Kristallsäule','side'],['Grubenlore','side'],['Dampfstrahl','side']];
const forest=[['Wurzel','jump'],['Pilzgruppe','jump'],['Waldbach','jump','gap'],['Baumstumpf','jump'],['Ranken','slide'],['Spinnennetz','slide'],['Laubtunnel','slide'],['Uralter Baum','side'],['Bienenstock','side'],['Sumpf','side','gap']];
const desert=[['Sandwall','jump'],['Sandriss','jump','gap'],['Kaktusreihe','jump'],['Krug','jump'],['Knochen','jump'],['Niedrige Ruine','jump'],['Tuchdach','slide'],['Felsbogen','slide'],['Zeltstange','slide'],['Schwebender Sandstein','slide'],['Obelisk','side'],['Düne','side'],['Treibsand','side','gap'],['Skorpion','side'],['Sandwirbel','side']];
const dimension=[['Schwebender Würfel','side'],['Sternenbrücke','jump','gap'],['Energieband','slide'],['Sternkristall','jump'],['Schwerkraftsäule','side'],['Nebelbogen','slide']];
const zones=[{name:'Wiese',type:'meadow',pool:[...common,...meadow],sky:[.57,.76,.88],ground:[.25,.44,.19]}, {name:'Schloss',type:'castle',pool:[...common,...castle],sky:[.25,.23,.27],ground:[.42,.39,.33]}, {name:'Gebirge',type:'mountain',pool:[...rocky,...mountain],sky:[.57,.68,.78],ground:[.43,.46,.48]}, {name:'Höhle',type:'cave',pool:[...rocky,...cave],sky:[.09,.12,.17],ground:[.22,.25,.29]}, {name:'Wald',type:'forest',pool:forest,sky:[.34,.55,.44],ground:[.18,.32,.16]}, {name:'Wiese',type:'meadow',pool:[...common,...meadow],sky:[.65,.78,.85],ground:[.25,.44,.19]}, {name:'Schloss',type:'castle',pool:[...common,...castle],sky:[.28,.22,.25],ground:[.42,.39,.33]}, {name:'Wüste',type:'desert',pool:desert,sky:[.86,.68,.45],ground:[.66,.47,.23]}];
const powers=[
 ['book','Zauberbuch','✦',15,abilityDurations.book],['bolt','Blitz','ϟ',10,0],['magnet','Herzmagnet','◈',12,abilityDurations.magnet],['rose','Goldene Rose','❀',10,abilityDurations.rose],['time','Sanduhr der Zeit','⌛',9,abilityDurations.time],['phoenix','Phönixfeder','✶',5,abilityDurations.phoenix],['dragon','Drachenatem','♨',14,abilityDurations.dragon],['frost','Frostkristall','❄',8,abilityDurations.frost],['ghost','Geistermantel','◇',9,abilityDurations.ghost],['vines','Dornenranke','❧',8,abilityDurations.vines],['rift','Dimensionsriss','◉',0,abilityDurations.rift]];
const chars=[['princess','Prinzessin',0,'starter',0],['prince','Prinz',0,'starter',64],['witch','Hexenmagier',1800,'mages',0],['court','Hofmagier',2000,'mages',64],['custom','Eigener Charakter',3000,null,0],['dragos','Dragos',2500,null,0]];
const clothing=[['tunic','Leinentunika',150],['robe','Magierrobe',350],['armor','Reiserüstung',500],['cape','Königlicher Umhang',250],['crown','Goldene Krone',300],['boots','Lederstiefel',120]];
const defaults={hearts:0,best:0,stats:{runs:0,meters:0,furthestZone:0},owned:['princess','prince'],selected:'princess',skins:{},clothes:[],equip:[],custom:{sex:'Weiblich',skin:'#e0bd9e',hair:'#50301d',style:'Lang',beard:'Kein',body:'Durchtrainiert',muscle:50,chest:50,hip:50,seat:50}};
// Preview-only shop: the published GitHub Pages site always uses its real balance.
function isPreviewLocation(loc){return !!loc&&loc.protocol==='https:'&&loc.hostname==='raw.githack.com'&&/^\/2700noah-wq\/crown-run\/(?:test|[a-f0-9]{40})\/(?:index\.html)?$/.test(loc.pathname)}
const unlimitedHearts=isPreviewLocation(typeof location==='undefined'?null:location);
const canAfford=cost=>unlimitedHearts||save.hearts>=cost;
let save;try{save=normalizeCrownSave(JSON.parse(localStorage.getItem('crown-run-v1')||'{}'),defaults)}catch{save=normalizeCrownSave({},defaults)};function persist(){try{localStorage.setItem('crown-run-v1',JSON.stringify(save))}catch{}$('wallet').textContent='♥ '+(unlimitedHearts?'∞':save.hearts)}
function buy(id,cost,list,title='',visual=''){if(list.includes(id)||!canAfford(cost))return false;if(!unlimitedHearts)save.hearts-=cost;list.push(id);persist();drawMenu();if(title)celebratePurchase(title,visual);return true}
function celebratePurchase(title,visual){sound('power');const notice=$('purchaseNotice');notice.classList.remove('purchase-show');notice.innerHTML='<div class="purchase-medallion">'+visual+'</div><div class="purchase-text"><strong>Freigeschaltet</strong><span></span></div><div class="purchase-rays" aria-hidden="true"></div>';notice.querySelector('.purchase-text span').textContent=title;void notice.offsetWidth;notice.classList.add('purchase-show');paintDragosPortraits();paintExtraPortraits();notice.onanimationend=e=>{if(e.target===notice)notice.classList.remove('purchase-show')}}
let page='home',shopTab='Charaktere',invTab='Charaktere';
function showPage(p){sound('click');page=p;document.querySelectorAll('.page').forEach(e=>e.classList.toggle('hidden',e.id!==p));document.querySelectorAll('nav button').forEach(e=>e.classList.toggle('active',e.dataset.page===p));drawMenu()}
document.querySelectorAll('nav button').forEach(e=>e.onclick=()=>showPage(e.dataset.page));
function tile(container,title,desc,visual,button,action,disabled=false,extra=null){const e=document.createElement('div');e.className='item';e.innerHTML=visual+'<h3>'+title+'</h3><small>'+desc+'</small><button '+(disabled?'disabled':'')+'>'+button+'</button>';e.querySelector('button').onclick=action;if(extra){const b=document.createElement('button');b.textContent=extra[0];b.className='custom-edit-button';b.onclick=extra[1];e.append(b)}container.append(e)}
function tabs(el,active,fn){el.innerHTML='';for(const s of ['Charaktere','Power-up-Skins','Kleidung & Accessoires']){let b=document.createElement('button');b.textContent=s;b.classList.toggle('active',s===active);b.onclick=()=>fn(s);el.append(b)}}
function drawMenu(){persist();$('bestRecord').textContent=Math.floor(save.best).toLocaleString('de-AT')+' Punkte';$('runRecord').textContent=save.stats.runs.toLocaleString('de-AT');$('worldRecord').textContent=zones[save.stats.furthestZone].name;for(const isShop of [true,false]){let tab=isShop?shopTab:invTab,el=$(isShop?'shopItems':'invItems');el.innerHTML='';tabs($(isShop?'shopTabs':'invTabs'),tab,s=>{if(isShop)shopTab=s;else invTab=s;drawMenu()});
if(tab==='Charaktere')for(const [id,n,c,img,x] of chars){let owned=save.owned.includes(id);if(!isShop&&!owned)continue;let visual=id==='custom'?'<canvas class="custom-portrait portrait" width="300" height="185" aria-label="Vorschau eigener Charakter"></canvas>':id==='dragos'?'<canvas class="dragos-portrait portrait" width="300" height="185" aria-label="Dragos, Feuerdrache"></canvas>':img?'<div class="portrait" style="background-image:url(assets/'+img+'.webp);background-size:auto 100%;background-position:'+x+'% center"></div>':'<div class="token">♙</div>';tile(el,n,c?c+' Herzen':'Kostenlos',visual,isShop&&!owned?'Kaufen':save.selected===id?'Ausgewählt':'Auswählen',()=>{if(!owned)buy(id,c,save.owned,n,visual);else{save.selected=id;persist();drawMenu()}},!owned&&!canAfford(c),!isShop&&id==='custom'&&owned?['Anpassen',openCharacterEditor]:null)}
if(tab==='Power-up-Skins')for(const [id,n,icon] of powers){for(const variant of ['Gold','Kristall']){let key=id+variant,owned=save.owned.includes(key);if(!isShop&&!owned)continue;tile(el,n+' · '+variant,'350 Herzen · kosmetisch','<div class="token power-token">'+(powerIconMarkup(id,variant)||icon)+'</div>',!owned?'Kaufen':save.skins[id]===variant?'Aktiv':'Ausrüsten',()=>{if(!owned)buy(key,350,save.owned,n+' · '+variant,'<div class="token power-token">'+(powerIconMarkup(id,variant)||icon)+'</div>');else{save.skins[id]=variant;persist();drawMenu()}},!owned&&!canAfford(350))}}
if(tab==='Kleidung & Accessoires')for(const [id,n,c] of clothing){let owned=save.clothes.includes(id);if(!isShop&&!owned)continue;const visual=clothingPortraitMarkup(id);tile(el,n,c+' Herzen',visual,!owned?'Kaufen':save.equip.includes(id)?'Ablegen':'Anlegen',()=>{if(!owned)buy(id,c,save.clothes,n,visual);else{save.equip=toggleEquipment(save.equip,id);persist();drawMenu()}},!owned&&!canAfford(c))}
}paintDragosPortraits();paintExtraPortraits()}
function openCharacterEditor(){
 if(!save.owned.includes('custom'))return;
 const dialog=$('characterEditor'),fields=$('characterFields'),preview=$('characterPreview'),angle=$('characterAngle');
 fields.innerHTML='';angle.value=25;
 const definitions=[['sex','Körpervariante',['Weiblich','Männlich']],['skin','Hautfarbe','color'],['hair','Haarfarbe','color'],['style','Frisur',['Kahl','Kurz','Lang','Zopf']],['beard','Bart',['Kein','Kurz','Lang']],['body','Körperbau',['Bodybuilder','Gymfreak','Shredded','Durchtrainiert','Dünn']],['muscle','Muskulatur','range'],['chest','Brustgröße','range'],['hip','Hüftgröße','range'],['seat','Gesäßgröße','range']];
 const update=()=>renderCustomPreview(preview,save.custom,save.equip,Number(angle.value)*Math.PI/180);
 const build=()=>{fields.innerHTML='';for(const [key,name,kind] of definitions){
  if((key==='body'||key==='beard')&&save.custom.sex!=='Männlich')continue;
  const label=document.createElement('label'),heading=document.createElement('span'),control=document.createElement(Array.isArray(kind)?'select':'input');heading.textContent=name;label.append(heading);control.id='custom-'+key;label.htmlFor=control.id;
  if(Array.isArray(kind)){for(const value of kind){const option=document.createElement('option');option.value=value;option.textContent=value;control.append(option)}}else{control.type=kind;if(kind==='range'){control.min=0;control.max=100;control.step=1}}
  control.value=save.custom[key];label.append(control);let valueLabel;
  if(kind==='range'){valueLabel=document.createElement('output');valueLabel.textContent=control.value+' %';label.append(valueLabel)}
  control.addEventListener('input',()=>{save.custom[key]=kind==='range'?Number(control.value):control.value;if(valueLabel)valueLabel.textContent=control.value+' %';persist();if(key==='sex')build();update()});
  fields.append(label);
 }};
 angle.oninput=update;for(const b of dialog.querySelectorAll('[data-angle]'))b.onclick=()=>{angle.value=b.dataset.angle;update()};
 $('characterClose').onclick=()=>dialog.close();$('characterDone').onclick=()=>dialog.close();dialog.onclose=()=>drawMenu();
 build();dialog.showModal();update();
}

drawMenu();
initGraphicsUI();
const powerGallery=$('powerGallery');if(powerGallery)for(const [id,name,icon] of powers){const item=document.createElement('div');item.className='power-gallery-item';item.innerHTML=(powerIconMarkup(id)||icon)+'<span>'+name+'</span>';powerGallery.append(item)}
const lanes=3; // Fixed left, middle and right tracks in every world.
let mode='menu',stage=0,distance=0,local=0,speed=10,runHearts=0,sim=0,lane=1,px=0,jump=0,slide=0,active={},objects=[],nextGroup=40,boost=0,dimensionTime=0,mult=1,dimTheme=0,branch=null,invul=0,turnVisual=0,portal=null,portalDemo=false,abilityDemo=null,phoenixRebirth=null,phoenixAfterglow=0,iceRamp=null;
const laneX=(l,n=lanes)=>(l-(n-1)/2)*2.1;
function currentZone(){return dimensionTime>0?{name:'Zufallsdimension ×'+mult,type:'dimension',pool:dimension,sky:[[.22,.13,.4],[.08,.32,.33],[.4,.15,.25]][dimTheme],ground:[[.35,.16,.48],[.1,.45,.4],[.48,.21,.34]][dimTheme]}:zones[stage]}
let guideLane=1,lastPattern='',lastPowerSpawnAt=-Infinity,pickupEffects=[],pickupNotices=[],lastPowerAt=-Infinity,pickupFeedKey='';
function resetGroups(){portal=null;phoenixRebirth=null;phoenixAfterglow=0;iceRamp=null;pickupEffects=[];pickupNotices=[];lastPowerAt=-Infinity;pickupFeedKey='';$('pickupFeed').innerHTML='';objects=[];nextGroup=local+40;branch=null;guideLane=lane;lastPattern='';lastPowerSpawnAt=-Infinity}
let runStartArea='0';
function validStartArea(choice){return unlimitedHearts&&typeof choice==='string'&&(/^[0-7]$/.test(choice)||choice==='dimension')?choice:'0'}
function start(choice='0'){runStartArea=validStartArea(choice);clearGateScene();clearJourney();touch=null;portalDemo=false;abilityDemo=null;window.CrownAudio?.unlock();sound('click');stage=runStartArea==='dimension'?7:Number(runStartArea);distance=local=sim=runHearts=jump=slide=boost=dimensionTime=invul=0;speed=stage===0?10:25;mult=1;dimTheme=0;lane=1;px=laneX(lane);active={};resetGroups();mode='run';if(runStartArea==='dimension')activate('rift');$('menu').classList.add('hidden');$('overlay').classList.add('hidden');$('hud').classList.remove('hidden');$('hint').textContent='Wische zum Ausweichen · Hoch = Springen · Runter = Rutschen';refreshHud(true)}
$('previewStartArea').hidden=!unlimitedHearts;
$('start').onclick=()=>start(unlimitedHearts?$('startArea').value:'0');
// Isolated demonstration: no hearts, records or unlocks are awarded.
$('portalDemo').onclick=()=>{start();portalDemo=true;speed=12;nextGroup=1e6;objects=[{kind:'ob',at:31,l:lane,ob:['Kistenstapel','side']}];activate('book');};
// Standalone collection demonstration, without rewards or record changes.
$('pickupDemo').onclick=()=>{start();portalDemo=true;speed=12;nextGroup=1e6;objects=[
  {kind:'heart',at:10,l:1},{kind:'heart',at:13,l:1},{kind:'heart',at:16,l:1},
  {kind:'power',at:22,l:0,id:'bolt'},{kind:'power',at:22,l:1,id:'book'},{kind:'power',at:22,l:2,id:'frost'},
  {kind:'heart',at:29,l:1},{kind:'heart',at:32,l:1},{kind:'power',at:40,l:1,id:'rose'}];};
$('challengeDemo').onclick=()=>{
 start();portalDemo=true;abilityDemo={id:'challenge',end:9};speed=12;nextGroup=1e6;
 const types=['jump','slide','side'],names={jump:'Sprunghürde',slide:'Ducktor',side:'Sperrmauer'};
 // Two choices at each gate; three spaced rows demonstrate the visual language.
 objects=[21,48,75].flatMap((at,i)=>[0,1,2].map(l=>({kind:'ob',at,l,ob:[names[types[(l+i)%3]],types[(l+i)%3]],challenge:true})));
};
function startAbilityDemo(id){
  start();portalDemo=true;abilityDemo={id,end:id==='bolt'?1.9:id==='rift'?abilityDurations.rift-.25:id==='phoenix'?5.8:id==='book'?4.8:Math.min(7,powers.find(p=>p[0]===id)[4]+.8)};
  speed=12;nextGroup=1e6;
  if(id==='rift'){stage=7;activate(id);nextGroup=1e6}else activate(id);
  const target=id==='vines'?['Abgrund','side','gap']:id==='frost'?['Holzkiste','jump']:['Kistenstapel','side'];
  objects=Array.from({length:18},(_,i)=>({kind:'heart',at:8+i*5,l:id==='magnet'?i%3:1}));
  if(['book','phoenix','dragon','ghost','frost','vines','bolt'].includes(id))objects.push({kind:'ob',at:24,l:1,ob:target});
  objects.sort((a,b)=>a.at-b.at);if(id==='frost')updateIceRamp(local,local);recordPickup({kind:'power',id,at:0,l:1});
}
const abilityGallery=$('abilityGallery');if(abilityGallery)for(const [id,name] of powers){
 const button=document.createElement('button');button.className='ability-demo-button';
 button.innerHTML=powerIconMarkup(id)+'<span><strong>'+name+'</strong><small>'+abilityDescriptions[id]+'</small></span>';
 button.onclick=()=>startAbilityDemo(id);abilityGallery.append(button);
}
$('phoenixDemo').onclick=()=>startAbilityDemo('phoenix');
$('frostDemo').onclick=()=>startAbilityDemo('frost');
$('dragonDemo').onclick=()=>startAbilityDemo('dragon');
for(const [id,name,,,seconds] of powers){const li=document.createElement('li');li.textContent=name+': '+(id==='bolt'?boltDistance+' Punkte':seconds.toLocaleString('de-AT')+' s');$('durationList').append(li)}
function recordPickup(o,value=1){
  const variant=o.kind==='power'?(save.skins[o.id]||''):'',idle=pickupIdle(o,sim);
  const event={kind:o.kind,id:o.id,value,variant,color:pickupColor(o.kind,o.id,variant),x:magnetPose(o,o.at-local,idle).x,y:magnetPose(o,o.at-local,idle).y,z:o.at-local,started:sim,duration:o.kind==='heart'?.66:.87,seed:(o.at*1.72+o.l)%6.28};
  pickupEffects.push(event);if(pickupEffects.length>12)pickupEffects.shift();
  pickupNotices.push(event);updatePickupFeed();
}
function updatePickupFeed(){
  pickupEffects=pickupEffects.filter(e=>sim-e.started<e.duration);
  pickupNotices=pickupNotices.filter(e=>sim-e.started<1.10);
  const hs=pickupNotices.filter(e=>e.kind==='heart'),p=[...pickupNotices].reverse().find(e=>e.kind==='power');
  const hearts=hs.reduce((n,e)=>n+e.value,0),key=(hearts?hearts+':'+hs[hs.length-1].started+':'+hs[hs.length-1].color:'')+'|'+(p?p.id+':'+p.started:'');
  if(key===pickupFeedKey)return;pickupFeedKey=key;
  $('pickupFeed').innerHTML=(hearts?'<div class="pickup-notice heart-notice" style="color:'+hs[hs.length-1].color+'"><span style="color:inherit">♥</span> +'+hearts+'</div>':'')+(p?'<div class="pickup-notice power-notice" style="--pickup-color:'+p.color+'">'+powerIconMarkup(p.id,p.variant)+'<span>'+powers.find(a=>a[0]===p.id)[1]+'</span></div>':'');
}
function dialog(type,title,msg,buttons){$('sceneType').textContent=type;$('sceneTitle').textContent=title;$('sceneText').textContent=msg;$('sceneButtons').innerHTML='';for(const [label,fn] of buttons){let b=document.createElement('button');b.textContent=label;b.onclick=fn;$('sceneButtons').append(b)}$('overlay').classList.remove('hidden')}
function resume(){mode='run';$('overlay').classList.add('hidden')}
function menu(){clearGateScene();clearJourney();abilityDemo=null;phoenixRebirth=null;phoenixAfterglow=0;iceRamp=null;active={};boost=dimensionTime=0;portal=null;pickupEffects=[];pickupNotices=[];pickupFeedKey='';$('pickupFeed').innerHTML='';portalDemo=false;mode='menu';$('overlay').classList.add('hidden');$('hud').classList.add('hidden');$('menu').classList.remove('hidden');showPage('home')}
function pauseRun(){if(mode!=='run')return;mode='pause';dialog('Pause','Verschnaufpause','Dein Lauf ist angehalten.',[['Weiter',resume],['Hauptmenü',menu]])}
$('pause').onclick=pauseRun;document.addEventListener?.('visibilitychange',()=>{if(document.hidden)pauseRun()});window.addEventListener('blur',()=>{if(mode==='run'&&document.hidden)pauseRun()});
function pickPower(){let p=Math.random()*100;for(let a of powers){let w=a[3];if(stage===7&&a[0]==='dragon')w=8;if(stage===7&&a[0]==='rift')w=6;if((p-=w)<0)return a[0]}return 'book'}
// A gradual, deterministic difficulty curve. Skill gates are special rows with
// a jump lane and a slide lane; the third lane is blocked. They never require a power-up.
const trackPatterns=[
 {id:'single',rows:[1],weights:[38,18,8,4,3]},
 {id:'stagger',rows:[1,1],weights:[31,26,17,12,8]},
 {id:'slalom',rows:[1,1,1],weights:[17,20,19,17,15]},
 {id:'gate',rows:[1,2],weights:[8,14,17,17,17]},
 {id:'split',rows:[2,1,1],weights:[4,10,15,16,15]},
 {id:'mixed',rows:[1,1,1],types:['jump','slide','jump'],weights:[2,7,9,10,10]},
 {id:'trial',rows:[1,3,1],weights:[0,10,16,19,21]},
 {id:'trial-switch',rows:[2,3,2],weights:[0,0,9,20,25]}
];
function difficultyProfile(at=local){
 const level=dimensionTime>0?4:stage===0?(at<220?0:1):stage===1?1:stage<=3?2:stage<=6?3:4;
 return {level,cap:stage===7?40:30,powerChance:[.35,.30,.26,.23,.20][level],powerCooldown:[2.2,2.7,3.3,3.8,4.2][level],rowTime:[.92,.80,.72,.68,.65][level],groupTime:[1.08,.97,.86,.81,.76][level]};
}
function choosePattern(at){const level=difficultyProfile(at).level,options=trackPatterns.filter(p=>p.id!==lastPattern&&p.weights[level]>0);let n=Math.random()*options.reduce((a,p)=>a+p.weights[level],0);for(const p of options){n-=p.weights[level];if(n<0)return p}return options[0]}
function predictedSpeed(at){const cap=stage===7?40:30;return Math.min(cap,speed*Math.pow(1.2,Math.max(0,at-local)/Math.max(10,speed)/7))}
function rowSpacing(at,skillAdjacent=false){const d=difficultyProfile(at);return skillAdjacent?Math.max(14,d.cap*1.12)+Math.random()*2:Math.max(10,(d.level===0?predictedSpeed(at):d.cap)*d.rowTime)+Math.random()*2.5}
function shuffle(a){a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
function addGroup(at){
 const z=currentZone(),d=difficultyProfile(at),pattern=choosePattern(at),limit=(stage===7||dimensionTime>0)?Infinity:778;
 const rows=[],group=[];
 let rowAt=at,previousBlocked=-1;lastPattern=pattern.id;
 for(let i=0;i<pattern.rows.length&&rowAt<=limit;i++){
  const prevGuide=guideLane,neighbors=[0,1,2].filter(l=>Math.abs(l-prevGuide)<=1),count=pattern.rows[i];
  guideLane=rand((pattern.id==='slalom'||pattern.id==='split')&&i>0?neighbors.filter(l=>l!==prevGuide):neighbors);
  if(count===3){
   // Two ways through every gate. The designated route remains within one swipe
   // of the previous traversable lane, even when both outside lanes are occupied.
   const other=rand([0,1,2].filter(l=>l!==guideLane)),jumpLane=Math.random()<.5?guideLane:other,slideLane=jumpLane===guideLane?other:guideLane;
   const sideLane=[0,1,2].find(l=>l!==jumpLane&&l!==slideLane);
   const shapes=[[jumpLane,['Sprunghürde','jump']],[slideLane,['Ducktor','slide']],[sideLane,['Sperrmauer','side']]];
   for(const [l,ob] of shapes)group.push({kind:'ob',at:rowAt,l,ob,route:guideLane,challenge:true});
   rows.push({at:rowAt,safe:guideLane,blocked:[sideLane],skill:true,open:[jumpLane,slideLane]});
  }else{
   let blocked=shuffle([0,1,2].filter(l=>l!==guideLane));
   if(pattern.id==='slalom'&&guideLane!==prevGuide)blocked=[prevGuide,...blocked.filter(l=>l!==prevGuide)];
   else if(blocked.length>1&&blocked[0]===previousBlocked)blocked.reverse();
   const type=pattern.types?.[i],pool=type?z.pool.filter(a=>a[1]===type):z.pool;
   blocked=blocked.slice(0,count);previousBlocked=blocked[0];
   rows.push({at:rowAt,safe:guideLane,blocked,open:[0,1,2].filter(l=>!blocked.includes(l))});
   for(const l of blocked)group.push({kind:'ob',at:rowAt,l,route:guideLane,ob:rand(pool.length?pool:z.pool)});
  }
  rowAt+=rowSpacing(rowAt,count===3||pattern.rows[i+1]===3);
 }
 if(!rows.length)return at+30;
 // Power-ups occur per row instead of multiplying with the number of blockers.
 // Minimum separation limits protection chaining; a pickup never overlaps an obstacle.
 const picked=[];
 for(const r of rows){
  if(r.skill||Math.random()>=d.powerChance)continue;
  const gap=Math.max(5,Math.min(10,predictedSpeed(r.at)*.25+3)),atPower=r.at+(Math.random()<.5?-1:1)*gap,l=rand(r.blocked);
  if(atPower>limit||atPower-lastPowerSpawnAt<d.cap*d.powerCooldown||picked.length>=2||picked.some(p=>p.l===l))continue;
  if([...objects,...group].some(o=>o.kind==='ob'&&o.l===l&&Math.abs(o.at-atPower)<3))continue;
  picked.push({kind:'power',at:atPower,l,id:pickPower()});lastPowerSpawnAt=atPower;
 }
 // Hearts remain optional rewards. On tougher tracks they no longer mark one
 // perfect route, but always stay on a traversable normal lane.
 const normal=rows.filter(r=>!r.skill),first=normal[0],last=normal[normal.length-1],middle=normal[Math.min(1,normal.length-1)];
 const trail=normal.length===1?[-6,-3,2,5].map(delta=>({r:first,delta})):[{r:first,delta:-4},{r:first,delta:2},{r:middle,delta:-3},{r:last,delta:3}];
 const hearts=trail.map(({r,delta})=>({kind:'heart',at:r.at+delta,l:d.level<2?r.safe:rand(r.open)})).filter(h=>h.at<=limit&&!group.some(o=>o.l===h.l&&Math.abs(o.at-h.at)<1.9));
 objects.push(...group,...picked,...hearts);
 objects.sort((a,b)=>a.at-b.at);
 const end=rows[rows.length-1].at;
 let next=end+Math.max(14,(d.level===0?predictedSpeed(end):d.cap)*d.groupTime)+(rows[rows.length-1].skill?d.cap*.38:0)+Math.random()*4;
 if(z.type==='castle'&&end>80&&end<675&&Math.random()<.15&&!branch){branch={at:end+31,choice:0};next=Math.max(next,branch.at+4+Math.max(14,predictedSpeed(branch.at)*.83))}
 return next;
}
function activate(id){sound('power');let p=powers.find(a=>a[0]===id);if(id==='bolt'){boost=boltDistance;return}if(id==='rift'){if(stage!==7||dimensionTime>0)return;dimensionTime=abilityDurations.rift;arriveJourney('Dimensionsriss','Eine fremde Welt öffnet sich.', 'rift');mult=2+Math.floor(Math.random()*3);dimTheme=Math.floor(Math.random()*3);resetGroups();invul=1;return}active[id]=p[4];}

function passiveProtection(o){let gap=o.ob[2]==='gap';return invul>0||boost>0||!!portal||(gap&&active.vines>0)||(!gap&&(active.dragon>0||active.ghost>0))||rampProtects(o)||!!phoenixRebirth}
function avoids(o){return o.ob[1]==='jump'&&jump>.10&&jump<.72||o.ob[1]==='slide'&&slide>0}
function portalBounds(o){const half=o.ob[2]==='gap'&&o.ob[1]==='side'?3.5:1.1;return {entry:o.at-half-.55,exit:o.at+half+Math.max(1.0,speed*.08)}}
const easePortal=x=>{x=clamp(x,0,1);return x*x*(3-2*x)};
function beginPortal(o,id){const {entry,exit}=portalBounds(o);portal={entry,exit,l:o.l,x:laneX(o.l),id,obstacle:o,started:sim,fade:Math.max(.7,speed*.045),end:exit+Math.max(2.4,speed*.17)};delete active[id];jump=slide=0;sound('portal')}
// Preview opens in world space before impact, but does not consume the power.
function portalPreview(){if(portal||phoenixRebirth||!(active.book>0))return null;const range=Math.max(4,speed*.38);let candidate=null;for(const o of objects){if(o.kind!=='ob'||o.done||o.l!==lane||passiveProtection(o)||iceRamp?.obstacle===o||avoids(o))continue;const {entry}=portalBounds(o);const d=entry-local;if(d<-.1||d>range||candidate&&entry>candidate.at)continue;candidate={at:entry,x:laneX(o.l),id:'book',open:easePortal(1-d/range)}}return candidate}
function portalVisuals(){if(!portal){const v=portalPreview();return v?[v]:[]}const p=portal,span=p.exit-p.entry,travel=local-p.entry;return [
{at:p.entry,x:p.x,id:p.id,open:1-easePortal((travel-p.fade)/Math.max(1.0,speed*.15))},
{at:p.exit,x:p.x,id:p.id,open:easePortal(travel/Math.max(.8,span*.55))*(1-easePortal((local-p.exit-p.fade)/Math.max(.5,p.end-p.exit-p.fade)))}
].filter(v=>v.open>.015)}
function runnerVisibility(){if(phoenixRebirth)return phoenixNow().opacity;if(!portal)return 1;const p=portal;return Math.max(1-easePortal((local-p.entry+.05)/p.fade),easePortal((local-p.exit+.15)/p.fade))}
function survive(o){if(active.dragon>0&&o.ob[2]!=='gap'){igniteObstacle(o);return true}if(passiveProtection(o))return true;if(active.book>0){beginPortal(o,'book');return true}if(active.phoenix>0){beginPhoenix(o);return true}return false}
function die(){if(portalDemo){menu();showPage('updates');return}sound('hit');mode='dead';const newRecord=Math.floor(distance)>save.best;save.best=Math.max(save.best,Math.floor(distance));save.stats=addRunStats(save.stats,distance,stage);persist();dialog(newRecord?'Neuer Rekord':'Lauf beendet',Math.floor(distance).toLocaleString('de-AT')+' Punkte','♥ '+runHearts+' gesammelt · Rekord '+save.best.toLocaleString('de-AT')+' Punkte',[['Nochmal',()=>start(runStartArea)],['Hauptmenü',menu]])}
function advance(){if(stage>=7)return;sound('portal');stage++;local=Math.max(0,local-800);lane=clamp(lane,0,lanes-1);resetGroups();speed=25;invul=Math.max(invul,1);refreshHud(true)}
function transition(){const old=stage;if(old===0||old===5){beginGateScene();return}if(old===1||old===6){beginGateScene(false,'king',old===6);return}advance();const story=journeyStories[old];arriveJourney(zones[stage].name,story[0],story[1]);}
function input(dx,dy){if(mode!=='run'||boost>0||phoenixRebirth||iceRamp?.entered||portal&&local<portal.exit+portal.fade)return;if(Math.abs(dx)>Math.abs(dy)){const dir=Math.sign(dx);if(branch&&branch.at-local<25&&branch.at-local>=-4){branch.choice=dir;sound('lane');return}const next=clamp(lane+dir,0,lanes-1);if(next!==lane)sound('lane');lane=next}else if(dy<0){if(jump<=0){sound('jump');jump=.8;slide=0}}else{if(slide<=0){sound('slide');slide=.85;jump=0}}}
let touch=null;
canvas.addEventListener('pointerdown',e=>{if(mode!=='run'||touch)return;touch={x:e.clientX,y:e.clientY,id:e.pointerId,fired:false};try{canvas.setPointerCapture(e.pointerId)}catch{}});
function handleSwipe(e){if(!touch||touch.id!==e.pointerId||touch.fired)return;const dir=gestureDirection(e.clientX-touch.x,e.clientY-touch.y);if(dir){touch.fired=true;input(...dir)}}
canvas.addEventListener('pointermove',handleSwipe);canvas.addEventListener('pointerup',e=>{handleSwipe(e);if(touch?.id===e.pointerId)touch=null});
canvas.addEventListener('pointercancel',e=>{if(touch?.id===e.pointerId)touch=null});canvas.addEventListener('lostpointercapture',e=>{if(touch?.id===e.pointerId)touch=null});
window.addEventListener('keydown',e=>{if(e.defaultPrevented||e.repeat)return;if(e.key==='Escape'){if(mode==='run'){e.preventDefault();pauseRun()}return}if(mode!=='run')return;const a={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1],a:[-1,0],d:[1,0],w:[0,-1],s:[0,1],' ':[0,-1]}[e.key];if(a){e.preventDefault();input(...a)}});
function update(dt){if(mode==='gateScene'){updateGateScene(dt);return}if(mode!=='run')return;let inDim=dimensionTime>0;sim+=dt;updatePickupFeed();updateJourney();if(phoenixRebirth){updatePhoenix();refreshHud();return}phoenixAfterglow=Math.max(0,phoenixAfterglow-dt);for(let k in active){active[k]-=dt;if(active[k]<=0)delete active[k]}invul=Math.max(0,invul-dt);jump=Math.max(0,jump-dt);slide=Math.max(0,slide-dt);let cap=stage===7?40:30;speed=Math.min(cap,speed*Math.pow(1.2,dt/7));if(!inDim&&stage<7&&local>=740){speed=Math.min(speed,25+(30-25)*(800-local)/60)}let move=(boost>0?100:speed)*dt*(active.time>0?.55:1);if(boost>0){move=Math.min(move,boost);boost-=move;if(boost<=0)invul=2}let prev=local,prevX=px;distance+=move;local+=move;px+=(laneX(lane)-px)*Math.min(1,dt*13);if(portal&&local>=portal.end){portal=null;invul=Math.max(invul,1.5)}if(portalDemo&&!iceRamp?.entered&&(abilityDemo?sim>=abilityDemo.end:local>=55)){menu();showPage('updates');return}
if(inDim){dimensionTime-=dt;if(dimensionTime<=0){dimensionTime=0;resetGroups();invul=Math.max(invul,1);sound('portal');arriveJourney('Wüste','Der Riesen-Oktopus wirft dich zurück in die Wüste.','rift');refreshHud(true);return}}
if(!inDim&&stage<7&&local>=800){transition();return}
// Track width is constant, including bridges, mountain passes and dimensions.
if(nextGroup<local+8)nextGroup=local+40;
while(nextGroup<local+150&&(stage===7||nextGroup<=778||inDim))nextGroup=addGroup(nextGroup);
if(branch&&branch.at<=local){if(boost>0)branch.choice=rand([-1,0,1]);turnVisual=branch.choice*1.0;branch=null}
updateIceRamp(prev,local);
updateDragonBurns();
// Resolve concurrent choices by earliest physical contact, not object-array order.
const powerChoice=boost>0?null:objects.filter(o=>o.kind==='power'&&!o.done&&Math.abs(o.at-lastPowerAt)>pickupWindow.exclusiveDistance)
 .map(o=>({o,contact:pickupContact(o,prev,local,prevX,px)})).filter(a=>Number.isFinite(a.contact))
 .sort((a,b)=>a.contact-b.contact||Math.abs(laneX(a.o.l)-prevX)-Math.abs(laneX(b.o.l)-prevX))[0]?.o;
for(let o of objects){
  if(o.done)continue;
  if(o.kind==='heart'||o.kind==='power'){
    if(prev>o.at+pickupWindow.back){o.done=true;continue}
    if(!collectibleHit(o,prev,local,prevX,px,active.magnet>0))continue;
    if(o.kind==='power'){
      // Neighbouring power-ups share one collection opportunity, even across frames and quick swipes.
      if(o!==powerChoice||boost>0||Math.abs(o.at-lastPowerAt)<=pickupWindow.exclusiveDistance)continue;
      o.done=o.collected=true;lastPowerAt=o.at;const oldObjects=objects;activate(o.id);if(o.id==='frost')updateIceRamp(prev,local);recordPickup(o);if(objects!==oldObjects)break;
    }else{
      o.done=o.collected=true;sound('heart');let value=(inDim?mult:1)*(active.rose>0?2:1);
      runHearts+=value;if(!portalDemo){save.hearts+=value;persist()}recordPickup(o,value);
    }
    continue;
  }
  // Book portal previews trigger before impact; the phoenix triggers at the actual collision.
  const rescue=o.kind==='ob'&&o.l===lane&&active.book>0&&!passiveProtection(o)&&iceRamp?.obstacle!==o&&!avoids(o);
  if(rescue&&local>=portalBounds(o).entry&&prev<=o.at+1){o.done=true;survive(o);continue}
  if(o.at>local+1||o.at<prev-3)continue;
  o.done=true;if(o.l!==lane)continue;
  if(!avoids(o)&&!survive(o)){die();break}if(mode!=='run'||phoenixRebirth)break;
}
objects=objects.filter(o=>!o.collected&&(o.burn?sim-o.burn.started<burnDuration&&o.at>local-28:o.at>local-12));refreshHud();
}
let lastHudAt=-Infinity,hudPowerKey='';
function refreshHud(force=false){if(!force&&sim>=lastHudAt&&sim-lastHudAt<.075)return;lastHudAt=sim;$('zone').textContent=currentZone().name;$('journeyFill').style.width=zoneProgress(stage,local)+'%';$('journeyLabel').textContent=stage===7?'Endlose Wüste':(stage+1)+' / 7 Gebiete';$('meters').textContent=Math.floor(distance).toLocaleString('de-AT')+' Punkte';$('hearts').textContent=runHearts;$('hearts').parentElement?.classList.toggle('golden',active.rose>0);const powerMarkup=Object.entries(active).map(([id,t])=>'<span class="active-power" style="--power-progress:'+Math.min(100,Math.max(0,t/(abilityDurations[id]||1)*100))+'%">'+powerIconMarkup(id,save.skins[id])+' '+powers.find(p=>p[0]===id)[1]+' '+(t===Infinity?'bereit':t.toFixed(1)+'s')+'</span>').join('')+(boost>0?'<span>'+powerIconMarkup('bolt',save.skins.bolt)+' Blitz '+Math.ceil(boost)+' Punkte</span>':'')+(dimensionTime>0?'<span>'+powerIconMarkup('rift',save.skins.rift)+' Dimensionsriss '+dimensionTime.toFixed(1)+'s</span>':'')+(portal?'<span>Magisches Portal</span>':'')+(phoenixRebirth?'<span class="phoenix-status">'+powerIconMarkup('phoenix')+' '+phoenixNow().stage+'</span>':'')+(iceRamp?.entered?'<span>Eisrampe</span>':'')+(invul>0?'<span>Schutz '+invul.toFixed(1)+'s</span>':'');if(powerMarkup!==hudPowerKey){hudPowerKey=powerMarkup;$('powers').innerHTML=powerMarkup}$('hint').textContent=branch&&branch.at-local<30?'Kreuzung: ← links · ohne Geste geradeaus · rechts →':objects.some(o=>o.challenge&&!o.done&&o.at-local>0&&o.at-local<Math.max(35,speed*2.1))?'Prüfung: Hürde überspringen oder unter dem Tor rutschen':sim<9?'Wische zum Ausweichen · Hoch springen · Runter rutschen':'';
}
const fallback=!gl?canvas.getContext('2d'):null;
let mesh,program,loc={},modelOpacity=1,runnerTint=null,materialCode=0,burnLevel=0,skyProgram,skyBuffer,skyLoc={};
function compile(type,src){const s=gl.createShader(type);gl.shaderSource(s,src);gl.compileShader(s);if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s));return s}
function initGL(){program=gl.createProgram();gl.attachShader(program,compile(gl.VERTEX_SHADER,`
attribute vec3 a;attribute vec3 normal;uniform vec3 pos,scale;uniform float yaw,pitch,aspect,camX,tilt;uniform mediump float emissive;uniform mediump vec3 color;varying vec3 col;varying float depth;varying vec3 worldPos;varying vec3 worldNormal;varying vec3 meshPos;
void main(){float c=cos(yaw),s=sin(yaw);float cp=cos(pitch),sp=sin(pitch);vec3 p=a*scale;p=vec3(p.x,cp*p.y-sp*p.z,sp*p.y+cp*p.z);vec3 w=vec3(c*p.x+s*p.z,p.y,-s*p.x+c*p.z)+pos;vec3 norm=normalize(normal/max(scale,vec3(.001)));norm=vec3(norm.x,cp*norm.y-sp*norm.z,sp*norm.y+cp*norm.z);vec3 n=vec3(c*norm.x+s*norm.z,norm.y,-s*norm.x+c*norm.z);worldPos=w;worldNormal=n;meshPos=a;
vec3 v=w-vec3(camX,4.7,-8.5);float z=v.z*cos(tilt)-v.y*sin(tilt);float y=v.y*cos(tilt)+v.z*sin(tilt);float f=1.65;gl_Position=vec4(v.x*f/aspect,y*f,z*1.0008-.20,z);depth=z;float sun=max(0.,dot(n,normalize(vec3(-.65,1.,-.38))));float rim=pow(1.-abs(n.z),2.)*.14;float spec=pow(max(0.,dot(n,normalize(vec3(-.25,.78,-.60)))),18.)*.12;col=mix(color*(.42+.70*sun)+vec3(.039,.057,.086)*(1.-sun)+vec3(.12,.078,.028)*sun+rim*color+spec*vec3(1.,.88,.70),color,emissive);}`));gl.attachShader(program,compile(gl.FRAGMENT_SHADER,`precision mediump float;uniform vec3 fog,lightDir,sunTint,skyTint,groundTint;uniform mediump vec3 color;uniform mediump float emissive;uniform float opacity,material,worldOffset,hazeDensity,burnLevel;varying vec3 col;varying float depth;varying vec3 worldPos,worldNormal;varying vec3 meshPos;
float hash(vec2 p){return fract(sin(dot(mod(p,vec2(151.)),vec2(127.1,43.7)))*4375.5);}
float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y);}
void main(){
if(material==9.){float r=length(meshPos.xz*2.);float a=(1.-smoothstep(.15,1.,r))*opacity;if(a<.003)discard;gl_FragColor=vec4(col,a);return;}
if(opacity<.999&&hash(gl_FragCoord.xy)>opacity)discard;
vec3 normal=normalize(worldNormal);vec2 p=worldPos.xz+vec2(0.,worldOffset);float n=noise(p*2.7),g=noise(p*10.);float sun=max(0.,dot(normal,normalize(lightDir)));float hemi=.5+.5*normal.y;vec3 ambient=mix(groundTint,skyTint,hemi);float spec=pow(max(0.,dot(normal,normalize(lightDir+vec3(0.,.35,-1.)))),material==11.?30.:18.);float rim=pow(1.-abs(normal.z),2.)*.10;vec3 lit=color*(ambient*.48+sunTint*sun*.79)+sunTint*spec*(material==11.?.26:.08)+color*rim;vec3 shaded=mix(lit,color,emissive);
if(material==1.){float grain=noise(p*23.),rut=noise(vec2(p.x*3.,p.y*.55));shaded*=.80+.20*n+.14*g+.08*grain+.08*rut;float pebble=smoothstep(.78,.97,hash(floor(p*8.)));shaded=mix(shaded,shaded*1.3,pebble*.29);}
else if(material==2.){shaded*=.73+.28*noise(p*.46)+.12*g+.12*noise(p*15.);shaded+=vec3(.035,.05,.009)*g;}
else if(material==3.){vec2 u=vec2(worldPos.x+worldPos.z*.31,worldPos.y);float row=floor(u.y*2.3);vec2 cell=fract(vec2(u.x*1.25+mod(row,2.)*.5,u.y*2.3));float joint=1.-smoothstep(.022,.065,min(min(cell.x,1.-cell.x),min(cell.y,1.-cell.y)));float stone=hash(vec2(floor(u.x*1.25+mod(row,2.)*.5),row));shaded*=.76+.22*stone+.18*noise(u*8.);shaded*=1.-joint*.42;}
else if(material==4.){vec2 u=vec2((meshPos.x+meshPos.z*.47)*20.,meshPos.y*5.);float grain=noise(u+noise(u*.9)*1.8);shaded*=.72+.35*grain+.11*noise(u*vec2(2.,.4));}
else if(material==5.){vec2 u=worldPos.xy*6.+worldPos.z*.65;float leaf=noise(u);shaded*=.78+.22*leaf+.13*noise(u*2.);shaded+=vec3(.045,.065,.016)*smoothstep(.4,.9,normal.y);}
else if(material==6.){float vein=noise(worldPos.xy*3.+worldPos.z*.7);shaded*=.78+.32*vein+.12*noise(worldPos.xz*14.);shaded=mix(shaded,shaded*1.16,smoothstep(.72,.79,vein)*.5);}
else if(material==7.){vec2 u=p*vec2(1.05,.82);float row=floor(u.y);u.x+=mod(row,2.)*.5;vec2 f=fract(u);float joint=1.-smoothstep(.025,.065,min(min(f.x,1.-f.x),min(f.y,1.-f.y)));shaded*=.83+.18*hash(floor(u))+.12*g;shaded*=1.-joint*.42;}
else if(material==8.){vec2 u=p*.60;float vein=abs(sin(u.x*2.+noise(u)*3.)+sin(u.y*2.4));shaded*=.86+.25*n;shaded+=vec3(.12,.08,.23)*(1.-smoothstep(.02,.16,vein));}
else if(material==10.){float weave=sin(meshPos.x*95.)*sin(meshPos.y*105.);shaded*=.91+.045*weave+.10*noise(meshPos.xy*11.);}
else if(material==12.){vec2 u=vec2(atan(meshPos.z,meshPos.x)*8.,meshPos.y*22.);u.x+=mod(floor(u.y),2.)*.5;vec2 f=fract(u)-.5;float scaleEdge=smoothstep(.22,.47,length(f*vec2(1.,.75)));shaded*=.90+.13*noise(u)-.13*scaleEdge;shaded+=sunTint*.025*(1.-scaleEdge);}
else if(material==11.){float shine=pow(max(0.,dot(normal,normalize(vec3(-.5,.7,-.6)))),14.);shaded+=vec3(.35,.25,.11)*shine;}
if(burnLevel>0.){
 float crack=noise(worldPos.xy*4.2+vec2(worldPos.z*.77,0.));
 float edge=crack-burnLevel*1.12+.22;
 if(edge<0.)discard;
 float heat=1.-smoothstep(.015,.16,edge);
 shaded=mix(shaded,vec3(.075,.035,.025)*(1.+n),smoothstep(.04,.40,burnLevel));
 shaded=mix(shaded,vec3(1.,.22,.025),heat);
 shaded+=vec3(.45,.16,.025)*heat;
}
float nearAO=.76+.24*smoothstep(-.15,.85,worldPos.y);
if(material==1.||material==7.){float edgeLight=smoothstep(.15,3.15,abs(worldPos.x));shaded*=1.-edgeLight*.13;shaded+=sunTint*.045*pow(max(0.,noise(p*.7)),3.);}
if(material==3.||material==6.)shaded*=.93+.12*smoothstep(-.10,.85,normal.y);
if(material>=4.&&material<=6.)shaded*=nearAO;
float haze=1.-exp(-pow(max(0.,depth-14.)*hazeDensity,1.35));haze=clamp(haze,0.,.94);
vec3 graded=mix(clamp(shaded,0.,1.),fog,haze);graded=mix(graded,graded*graded*(3.-2.*graded),.12);gl_FragColor=vec4(graded,1.);
}`));gl.linkProgram(program);if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program));gl.useProgram(program);for(let n of ['pos','scale','yaw','pitch','emissive','aspect','camX','tilt','color','fog','opacity','material','worldOffset','lightDir','sunTint','skyTint','groundTint','hazeDensity','burnLevel'])loc[n]=gl.getUniformLocation(program,n);for(let n of ['a','normal'])loc[n]=gl.getAttribLocation(program,n);gl.enable(gl.DEPTH_TEST);
function create(verts){let b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(verts),gl.STATIC_DRAW);return {b,n:verts.length/6}}
let cube=[],cyl=[],sphere=[],silkSphere=[];function tri(arr,a,b,c,n){for(let p of [a,b,c])arr.push(...p,...n)}function quad(arr,a,b,c,d,n){tri(arr,a,b,c,n);tri(arr,a,c,d,n)}
let v=[[-.5,-.5,-.5],[.5,-.5,-.5],[.5,.5,-.5],[-.5,.5,-.5],[-.5,-.5,.5],[.5,-.5,.5],[.5,.5,.5],[-.5,.5,.5]];for(let [f,n] of [[[0,1,2,3],[0,0,-1]],[[4,7,6,5],[0,0,1]],[[0,4,5,1],[0,-1,0]],[[3,2,6,7],[0,1,0]],[[0,3,7,4],[-1,0,0]],[[1,5,6,2],[1,0,0]]])quad(cube,...f.map(i=>v[i]),n);
for(let j=0;j<16;j++){let a=j*Math.PI/8,b=(j+1)*Math.PI/8,lo=t=>[Math.cos(t)*.5,-.5,Math.sin(t)*.5],hi=t=>[Math.cos(t)*.5,.5,Math.sin(t)*.5],n=[Math.cos((a+b)/2),0,Math.sin((a+b)/2)];quad(cyl,lo(a),lo(b),hi(b),hi(a),n);tri(cyl,[0,.5,0],hi(a),hi(b),[0,1,0]);tri(cyl,[0,-.5,0],lo(b),lo(a),[0,-1,0]);}
for(let j=0;j<16;j++)for(let k=0;k<10;k++){let a=j*Math.PI/8,b=(j+1)*Math.PI/8,p=k*Math.PI/10,q=(k+1)*Math.PI/10;let point=(t,u)=>[.5*Math.sin(u)*Math.cos(t),.5*Math.cos(u),.5*Math.sin(u)*Math.sin(t)];for(const v of [point(a,p),point(b,p),point(b,q),point(a,p),point(b,q),point(a,q)])sphere.push(...v,...v.map(x=>x*2))}
for(let j=0;j<28;j++)for(let k=0;k<18;k++){const a=j*Math.PI/14,b=(j+1)*Math.PI/14,p=k*Math.PI/18,q=(k+1)*Math.PI/18,point=(t,u)=>[.5*Math.sin(u)*Math.cos(t),.5*Math.cos(u),.5*Math.sin(u)*Math.sin(t)];for(const v of [point(a,p),point(b,p),point(b,q),point(a,p),point(b,q),point(a,q)])silkSphere.push(...v,...v.map(x=>x*2))}
let ring=[],core=[];for(let i=0;i<56;i++){const a=i*Math.PI/28,b=(i+1)*Math.PI/28,pt=(t,r)=>[Math.cos(t)*r,Math.sin(t)*r,0];quad(ring,pt(a,.84),pt(b,.84),pt(b,1),pt(a,1),[0,0,-1]);tri(core,[0,0,0],pt(a,.84),pt(b,.84),[0,0,-1])}
let cone=[];for(let i=0;i<12;i++){const a=i*Math.PI/6,b=(i+1)*Math.PI/6,u=[.5*Math.cos(a),-.5,.5*Math.sin(a)],v=[.5*Math.cos(b),-.5,.5*Math.sin(b)],n=[Math.cos((a+b)/2)*.89,.45,Math.sin((a+b)/2)*.89];tri(cone,u,v,[0,.5,0],n)}
mesh={'dragon-wing':create([]),'fx-motes':create([]),'q-bevel':create(bevelGeometry()),'q-silk':create(silkSphere),cone:create(cone),cube:create(cube),cyl:create(cyl),sphere:create(sphere),'portal-ring':create(ring),'portal-core':create(core),...buildPowerMeshes(create),...buildHeartMeshes(create),...buildIceRampMeshes(create),...qualityGeometry(create),'pickup-spark':create(cone),'fx-line':create(cyl),'fx-cloud':create(sphere),'fx-ice':create(cone),'fx-page':create(cube)};
skyProgram=gl.createProgram();gl.attachShader(skyProgram,compile(gl.VERTEX_SHADER,`attribute vec2 p;varying vec2 uv;void main(){uv=p*.5+.5;gl_Position=vec4(p,1.,1.);}`));gl.attachShader(skyProgram,compile(gl.FRAGMENT_SHADER,`precision mediump float;varying vec2 uv;uniform vec3 horizon,top,light;uniform float aspect,time,night;
float h(vec2 p){return fract(sin(dot(mod(p,vec2(251.)),vec2(113.1,49.7)))*4358.5);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
void main(){
 vec3 col=mix(horizon,top,smoothstep(.22,1.,uv.y));
 vec2 d=(uv-vec2(.73,.81))*vec2(aspect,1.);float r=length(d);
 col=mix(col,light,.37*exp(-r*r*14.));col=mix(col,light,1.-smoothstep(.022,.028,r));
 vec2 p=uv*vec2(aspect*6.,11.)+vec2(time*.013,0.);
 float cloud=n(p)*.52+n(p*2.1+4.)*.27+n(p*5.3)*.14+n(p*10.7)*.07;
 float cover=smoothstep(.48,.70,cloud)*smoothstep(.18,.48,uv.y)*(1.-smoothstep(.86,1.,uv.y));
 vec3 cloudColor=mix(top*.74+vec3(.17),light,.42+cloud*.3);
 col=mix(col,cloudColor,cover*.75*(1.-night*.68));
 vec2 stars=uv*vec2(aspect*155.,155.);float star=smoothstep(.992,1.,h(floor(stars)))*(1.-smoothstep(.08,.31,length(fract(stars)-.5)));
 col+=vec3(.8,.87,1.)*star*night*.8;
 gl_FragColor=vec4(col,1.);
}`));gl.linkProgram(skyProgram);if(!gl.getProgramParameter(skyProgram,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(skyProgram));skyBuffer=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,skyBuffer);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);skyLoc.p=gl.getAttribLocation(skyProgram,'p');for(const n of ['horizon','top','light','aspect','time','night'])skyLoc[n]=gl.getUniformLocation(skyProgram,n);
}
const rgb=h=>[parseInt(h.slice(1,3),16)/255,parseInt(h.slice(3,5),16)/255,parseInt(h.slice(5,7),16)/255];
function draw(type,x,y,z,sx,sy,sz,col,yaw=0,pitch=0){if(z< -12||z>190)return;let m=mesh[type];gl.bindBuffer(gl.ARRAY_BUFFER,m.b);gl.vertexAttribPointer(loc.a,3,gl.FLOAT,false,24,0);gl.vertexAttribPointer(loc.normal,3,gl.FLOAT,false,24,12);gl.enableVertexAttribArray(loc.a);gl.enableVertexAttribArray(loc.normal);gl.uniform3f(loc.pos,x,y,z);gl.uniform3f(loc.scale,sx,sy,sz);gl.uniform3fv(loc.color,runnerTint?col.map((v,i)=>mixPickup(v,powerRGB(runnerTint.color)[i],Math.min(1,runnerTint.amount))):col);gl.uniform1f(loc.yaw,yaw);gl.uniform1f(loc.pitch,pitch);gl.uniform1f(loc.emissive,type.startsWith('portal-')?1:type.startsWith('fx-')?.95:type.startsWith('pickup-')?.84:type.startsWith('power-')?.62:0);gl.uniform1f(loc.opacity,modelOpacity);gl.uniform1f(loc.material,materialCode);gl.uniform1f(loc.burnLevel,burnLevel);gl.drawArrays(gl.TRIANGLES,0,m.n)}
const box=(...a)=>draw('cube',...a), ball=(...a)=>draw('sphere',...a), cyl=(...a)=>draw('cyl',...a);
function tower(x,z,h){materialCode=3;box(x,h/2,z,7,h,7,[.60,.56,.48]);materialCode=0;box(x,h-.25,z,7.45,.65,7.45,[.78,.70,.54]);for(let a of [-2.7,0,2.7]){box(x+a,h+.5,z-3,1.3,1.4,1,[.71,.65,.53]);box(x+a,h+.5,z+3,1.3,1.4,1,[.71,.65,.53]);box(x-3,h+.5,z+a,1,1.4,1.3,[.71,.65,.53]);box(x+3,h+.5,z+a,1,1.4,1.3,[.71,.65,.53])}box(x,h*.68,z-3.52,1,3,.1,[.10,.14,.16]);box(x,h*.68+1.6,z-3.55,1.3,.22,.2,[.86,.75,.49]);box(x,h*.35,z-3.54,.8,2,.1,[.10,.14,.16]);}
function palace(z){materialCode=3;box(0,8,z+12,26,16,12,[.73,.67,.56]);materialCode=0;tower(-15,z+7,23);tower(15,z+7,23);tower(-7,z+15,29);tower(7,z+15,29);box(0,4,z+5.9,7,8,.35,[.23,.14,.08]);for(let x of [-10,-5,5,10]){box(x,12,z+5.8,1.3,5,.3,[.22,.35,.4]);box(x,14.7,z+5.7,1.5,.4,.3,[.87,.76,.53])}for(let s of [-1,1]){box(s*4.2,5,z+5.6,.65,10,.5,[.9,.78,.55]);box(s*10,8,z+5.6,2.3,4,.1,[.41,.10,.17]);}}
function tree(x,z,i){let v=Math.abs(i)%3;cyl(x,1.5,z,.63,3,.63,[.37,.23,.13]);ball(x,3.8,z,3.8,4.0,3.4,[.18+.04*v,.34+.04*v,.18]);ball(x-.9,4.5,z+.4,2.7,3.5,2.8,[.23,.43,.20]);ball(x+.7,5.3,z-.5,2.4,3.0,2.4,[.32,.49,.22]);if(z<65){ball(x-.5,2.7,z-.7,2.2,2.6,1.9,[.22,.38,.16]);ball(x+1.25,3.8,z+.4,2.1,2.5,2.1,[.31,.46,.20]);ball(x-1.3,4.0,z-.2,2.0,2.3,2.0,[.40,.53,.23]);ball(x+.1,5.75,z+.2,1.6,1.8,1.7,[.43,.57,.27]);cyl(x-.34,2.3,z,.25,1.7,.25,[.49,.34,.19],Math.PI/2,.45)}}
function obstacleModel(o,x,p,z){const box=(...a)=>draw('q-bevel',...a);let [name,how,gap]=o.ob;const wood=[.43,.27,.12],stone=[.53,.54,.49],gold=[.92,.67,.27];if(gap){box(x,.016,p,2.05,.05,how==='side'?7:2.1,[.065,.07,.07]);for(let s of [-1,1])box(x+s*.95,.03,p,.13,.09,how==='side'?7:2.1,[.35,.32,.27]);return}
if(/Fass|Krug/.test(name)){qualityMaterial(4,()=>draw('q-barrel',x,.55,p,1.06,1.1,1.06,[.56,.35,.17]));for(let y of [.22,.88])cyl(x,y,p,1.12,.10,1.12,[.27,.28,.26]);return}
if(/Kiste|Kistenstapel|Heuwagen/.test(name)){let h=how==='side'?1.6:.8;qualityMaterial(4,()=>box(x,h/2,p,1.63,h,.85,wood));for(let s of [-1,1]){box(x+s*.72,h/2,p-.44,.12,h,.08,gold);box(x,h/2+s*h*.39,p-.45,1.58,.12,.08,[.69,.49,.27])}if(p<50){for(let j=-1;j<=1;j++)box(x+j*.38,h*.5,p-.48,.025,h*.73,.03,[.29,.19,.11]);box(x,h*.5,p-.51,.13,Math.hypot(1.25,h*.72),.07,[.73,.52,.30],Math.PI/2,Math.atan2(1.25,h*.72));}return}
if(/Baumstamm|Wurzel|Ast|Balken/.test(name)){let y=how==='slide'?1.45:.42;box(x,y,p,1.93,.48,.60,wood);for(let s of [-1,1])box(x+s*.88,y,p-.32,.12,.38,.07,[.73,.54,.34]);if(how==='slide')for(let s of [-1,1])cyl(x+s*.95,.75,p,.18,1.5,.18,wood);return}
if(/stein|Fels|Geröll|Düne|Schnee/i.test(name)){let h=how==='side'?2.1:.85;qualityMaterial(6,()=>{draw('q-rock',x,h*.43,p,1.8,h,1.2,stone,.5);draw('q-rock',x-.43,h*.26,p-.24,.77,h*.58,.75,[.62,.61,.55],1.2)});return}
if(/Kristall|Magisch|Runen|Energie|Nebel|Feuer/.test(name)){let color=/Feuer/.test(name)?[1,.35,.06]:[.45,.27,.85];let y=how==='slide'?1.55:how==='side'?1:.45;for(let s of [-1,0,1])box(x+s*.50,y,p,.35,how==='side'?1.9:.65,.35,color,.78);ball(x,y+.35,p,.4,.4,.4,[.95,.75,.43]);return}
if(/Kaktus/.test(name)){cyl(x,.95,p,.5,1.9,.5,[.23,.52,.25]);for(let s of [-1,1]){box(x+s*.35,.8,p,.66,.23,.3,[.26,.55,.26]);cyl(x+s*.62,1.05,p,.28,.7,.28,[.23,.52,.25])}return}
let color=z.type==='desert'?[.71,.49,.29]:stone;if(how==='slide'){box(x,1.45,p,2.08,.44,.8,color);for(let s of [-1,1]){box(x+s*.96,.8,p,.17,1.6,.45,wood);box(x+s*.96,.10,p,.32,.2,.6,stone)}}else{let h=how==='side'?2.2:.86;box(x,h/2,p,1.85,h,how==='side'?1.4:.7,color);box(x,h,p,1.9,.14,how==='side'?1.45:.75,gold);for(let s of [-1,1])box(x+s*.72,h*.45,p-.4,.13,h*.8,.08,[.32,.30,.27])}}
// Joint angles and fixed bone lengths shared by both renderers.
function runnerPose(time,jumpLeft,slideLeft){
  const ease=x=>{x=clamp(x,0,1);return x*x*(3-2*x)}, mix=(a,b,k)=>a+(b-a)*k;
  const jp=jumpLeft>0?clamp(1-jumpLeft/.8,0,1):0, air=jumpLeft>0?Math.sin(jp*Math.PI):0;
  const sp=slideLeft>0?clamp(1-slideLeft/.85,0,1):0;
  const sliding=slideLeft>0?ease(Math.min(sp/.16,(1-sp)/.19)):0;
  const tuck=ease(air), stride=Math.sin(time*13), height=air*1.6;
  const legs=[];let lowest=Infinity;
  for(let side of [-1,1]){
    let gait=stride*side, upper=.68*gait, lower=upper-.42-.36*Math.max(0,-gait);
    upper=mix(upper,side<0?.95:1.28,tuck);lower=mix(lower,side<0?-.75:-.52,tuck);
    upper=mix(upper,side<0?1.12:1.48,sliding);lower=mix(lower,side<0?1.60:1.64,sliding);
    const hip=[side*.17,0,0], knee=[hip[0],-.39*Math.cos(upper),.39*Math.sin(upper)];
    const ankle=[hip[0],knee[1]-.39*Math.cos(lower),knee[2]+.39*Math.sin(lower)];
    lowest=Math.min(lowest,ankle[1]);legs.push({hip,knee,ankle});
  }
  // Standing and sliding feet remain on the ground; the whole pose rises on a jump.
  const hipY=.12-lowest+height, tilt=mix(mix(.13,.25,tuck),-1.10,sliding);
  const hip=[0,hipY,0], shoulder=[0,hipY+.63*Math.cos(tilt),.63*Math.sin(tilt)];
  const neck=[0,shoulder[1]+.10*Math.cos(tilt),shoulder[2]+.10*Math.sin(tilt)];
  const head=[0,neck[1]+.23*Math.cos(tilt*.55),neck[2]+.23*Math.sin(tilt*.55)];
  const arms=[];
  for(let side of [-1,1]){
    const a=side*stride, root=[side*.34,shoulder[1]-.06,shoulder[2]];
    let ang=mix(-.62*a,.80,tuck);ang=mix(ang,side<0?-.70:.34,sliding);
    const spread=mix(.05,.18,sliding), upperArm=Math.sqrt(.29*.29-spread*spread), elbow=[root[0]+side*spread,root[1]-upperArm*Math.cos(ang),root[2]+upperArm*Math.sin(ang)];
    const bend=mix(mix(ang+.85,ang+.45,tuck),side<0?.30:1.05,sliding);
    const forearm=Math.sqrt(.26*.26-.035*.035), hand=[elbow[0]+side*.035,elbow[1]-forearm*Math.cos(bend),elbow[2]+forearm*Math.sin(bend)];
    // Preserve forearm length and prevent hands from penetrating the road during a slide.
    if(hand[1]<.10){let dy=.10-elbow[1],dx=hand[0]-elbow[0];hand[1]=.10;hand[2]=elbow[2]+Math.sqrt(Math.max(0,.26*.26-dy*dy-dx*dx));}
    arms.push({root,elbow,hand});
  }
  for(const leg of legs)for(const p of [leg.hip,leg.knee,leg.ankle])p[1]+=hipY;
  return runnerPoseForRescue({hip,shoulder,neck,head,legs,arms,tilt,sliding,air,height});
}
function renderPortal3D(v){const z=v.at-local+4,k=v.open;if(z<-.8||z>40||k<.015)return;const x=v.x,y=1.15,rx=.88*k,ry=1.19*k,fire=v.id==='phoenix',outer=fire?[1,.31,.06]:[.22,.42,1],light=fire?[1,.83,.33]:[.62,.94,1];modelOpacity=.38*k;draw('portal-core',x,y,z,rx,ry,1,fire?[.70,.12,.02]:[.15,.09,.48]);modelOpacity=.45*k;draw('portal-ring',x,y,z-.025,rx*1.14,ry*1.14,1,outer);modelOpacity=1;draw('portal-ring',x,y,z-.05,rx,ry,1,outer);draw('portal-ring',x,y,z-.07,rx*.89,ry*.89,1,light);for(let i=0;i<12;i++){const a=sim*5+i*Math.PI/6,r=1.02+.11*Math.sin(sim*7+i*2);ball(x+Math.cos(a)*rx*r,y+Math.sin(a)*ry*r,z-.12,.09*k,.09*k,.09*k,light)}modelOpacity=1}
function renderBodyPanels(parts,world){
 const groups=new Map();
 for(const part of parts){const color=part.color.map(x=>Math.round(x*20)/20),key=color.join(',');if(!groups.has(key))groups.set(key,{color,data:[]});
 const points=part.points.map(p=>{const q=world(p);return [q[0]-px,q[1],q[2]-4]});groups.get(key).data.push(...dragosTriangleVertices(points));}
 for(const {color,data} of groups.values()){const m=mesh['dragon-wing'];gl.bindBuffer(gl.ARRAY_BUFFER,m.b);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(data),gl.DYNAMIC_DRAW);m.n=data.length/6;draw('dragon-wing',px,0,4,1,1,1,color)}
}
function avatarSphereType(w,h,d){return graphicsPrefs.quality==='smooth'||(graphicsPrefs.quality==='auto'&&adaptiveFactor<.8)||Math.max(w,h,d)<.27?'sphere':'q-silk'}
function player(t){
  const pose=runnerPose(sim,jump,slide), id=save.selected;
  const skin=id==='witch'?[.39,.47,.56]:id==='custom'?rgb(save.custom.skin):[.77,.57,.45];
  const hair=id==='witch'||id==='court'?[.65,.62,.58]:id==='custom'?rgb(save.custom.hair):[.23,.12,.07];
  const cloth=outfitColor(save.equip,id==='princess'?[.76,.22,.35]:id==='prince'?[.52,.07,.08]:id==='witch'?[.25,.12,.32]:id==='court'?[.14,.28,.18]:[.86,.86,.84]);
  const w=.62, gold=[.86,.65,.28], pants=[.19,.15,.13];
  const yaw=pose.sliding*.14, world=p=>[px+Math.cos(yaw)*p[0]+Math.sin(yaw)*p[2],p[1],4-Math.sin(yaw)*p[0]+Math.cos(yaw)*p[2]];
  const orb=(p,sx,sy,sz,col)=>draw(avatarSphereType(sx,sy,sz),...world(p),sx,sy,sz,col,yaw);
  const rod=(a,b,width,depth,col,type='cyl')=>{a=world(a);b=world(b);const d=b.map((v,i)=>v-a[i]),len=Math.hypot(...d);if(len<.001)return;const rot=Math.atan2(d[0],d[2]),pitch=Math.atan2(Math.hypot(d[0],d[2]),d[1]);draw(type,...a.map((v,i)=>(v+b[i])/2),width,len+.04,depth,col,rot,pitch)};
  qualityShadow(px,.04+currentRampHeight(),4,1.45*(1+.2*pose.air),1.25,.64*(1-.38*pose.air));
  if(pose.sliding>.25){for(let i=0;i<7;i++){const f=(sim*5+i/7)%1;ball(px+Math.sin(i*2.7)*(.22+f*.42),.08+f*.12,3.8-f*1.6,.12+f*.21,.055+f*.09,.15+f*.16,[.69,.55,.37])}}
  if(id==='dragos'){
    const parts=dragosParts(sim,pose);renderBodyPanels(parts.filter(p=>p.kind==='panel'),world);for(const part of parts){
      if(part.kind==='panel')continue;else if(part.kind==='rod')rod(part.a,part.b,part.w,part.d,part.color);
      else qualityMaterial(['body','haunch','head','muzzle','joint'].includes(part.tag)?12:0,()=>draw(avatarSphereType(part.w,part.h,part.d),...world(part.center),part.w,part.h,part.d,part.color,yaw,part.pitch||0));
    }
    if(invul>0)for(let i=0;i<8;i++)ball(px+Math.cos(sim*2+i*.785)*.75,pose.height+.8,4+Math.sin(sim*2+i*.785)*.75,.10,.10,.10,[.48,.63,1]);
    return;
  }
  if(id==='custom'){
    const parts=customAvatarParts(pose,save.custom,save.equip,sim);renderBodyPanels(parts.filter(p=>p.kind==='panel'),world);for(const part of parts){
      if(part.kind==='panel')continue;else if(part.kind==='rod')rod(part.a,part.b,part.w,part.d,part.color);
      else {const torso=['pelvis','chest','shoulders','buckle','waist','upper-torso'].includes(part.tag);draw(avatarSphereType(part.w,part.h,part.d),...world(part.center),part.w,part.h,part.d,part.color,yaw,torso?pose.tilt:0)}
    }
    if(invul>0)for(let i=0;i<8;i++)ball(px+Math.cos(sim*2+i*.785)*.75,pose.hip[1]+Math.sin(sim+i)*.2,4+Math.sin(sim*2+i*.785)*.75,.10,.10,.10,[.48,.63,1]);
    return;
  }
  for(const leg of pose.legs){rod(leg.hip,leg.knee,.25,.25,pants);orb(leg.knee,.25,.25,.25,pants);rod(leg.knee,leg.ankle,.22,.22,pants);const p=leg.ankle;box(...world([p[0],p[1],p[2]+.09]),.27,.20,.40,[.25,.14,.08],yaw)}
  rod(pose.hip,pose.shoulder,w,.46,cloth);orb(pose.hip,w,.30,.48,cloth);
  for(const a of pose.arms){orb(a.root,.30,.22,.28,[.82,.64,.33]);orb(a.root,.25,.19,.26,cloth);}
  if(pose.sliding<.25){const a=[0,pose.shoulder[1]-.10,pose.shoulder[2]-.26],b=[0,pose.hip[1]+.06,pose.hip[2]-.30];rod(a,b,w*.68,.07,[cloth[0]*.63,cloth[1]*.65,cloth[2]*.74],'cube');for(let s of [-1,1])rod([s*w*.29,a[1],a[2]-.04],[s*w*.31,b[1],b[2]-.04],.035,.035,gold);}

  // Coat/skirt follows the tilted torso, opening over the legs instead of scaling down.
  if(id==='princess'||id==='witch'||id==='court'||chosenOutfit(save.equip)==='robe'){
    const hem=[pose.hip[0],Math.max(.15,pose.hip[1]-.26*Math.cos(pose.tilt)),pose.hip[2]-.26*Math.sin(pose.tilt)];
    rod(hem,pose.hip,.74,.56,cloth);orb(hem,.76,.14,.54,cloth);
  }
  const belt=[0,pose.hip[1]+.12*Math.cos(pose.tilt),pose.hip[2]+.12*Math.sin(pose.tilt)];
  const beltEnd=[0,belt[1]+.06*Math.cos(pose.tilt),belt[2]+.06*Math.sin(pose.tilt)];rod(belt,beltEnd,w*1.05,.51,gold);
  if(id==='prince'||save.equip.includes('cape'))renderBodyPanels(heroCapeParts(pose,sim,.70,cloth.map(v=>v*.72)),world);
  for(const arm of pose.arms){rod(arm.root,arm.elbow,.22,.22,cloth);orb(arm.elbow,.21,.21,.21,cloth);rod(arm.elbow,arm.hand,.16,.17,skin);orb(arm.hand,.19,.19,.19,skin)}
  rod(pose.shoulder,pose.neck,.19,.19,skin);orb(pose.head,.46,.54,.43,skin);orb([0,pose.head[1]+.10,pose.head[2]-.06],.49,.38,.45,hair);
  if(id==='princess'||id==='custom'&&save.custom.style==='Lang')orb([0,pose.head[1]-.16,pose.head[2]-.20],.52,.60,.25,hair);
  qualityAvatarDetails(pose,world,rod,orb,w,cloth,hair,gold,id);
  if(invul>0)for(let i=0;i<8;i++)ball(px+Math.cos(sim*2+i*.785)*.75,pose.hip[1]+Math.sin(sim+i)*.2,4+Math.sin(sim*2+i*.785)*.75,.10,.10,.10,[.48,.63,1]);
}
function render(t){if(!gl)return;let w=canvas.clientWidth,h=canvas.clientHeight,dpr=graphicsResolution(w,h,devicePixelRatio);if(!w||!h)return;if(canvas.width!==Math.round(w*dpr)||canvas.height!==Math.round(h*dpr)){canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr)}gl.viewport(0,0,canvas.width,canvas.height);let z=currentZone(),sky=z.sky;gl.clearColor(...sky,1);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
const art=worldArt[z.type];gl.disable(gl.DEPTH_TEST);gl.depthMask(false);gl.useProgram(skyProgram);gl.bindBuffer(gl.ARRAY_BUFFER,skyBuffer);gl.enableVertexAttribArray(skyLoc.p);gl.vertexAttribPointer(skyLoc.p,2,gl.FLOAT,false,0,0);gl.uniform3fv(skyLoc.horizon,rgb(art.sky[2]));gl.uniform3fv(skyLoc.top,rgb(art.sky[0]));gl.uniform3fv(skyLoc.light,rgb(art.accent));gl.uniform1f(skyLoc.aspect,w/h);gl.uniform1f(skyLoc.time,sim);gl.uniform1f(skyLoc.night,z.type==='dimension'?1:z.type==='cave'?.8:z.type==='castle'?.35:0);gl.drawArrays(gl.TRIANGLES,0,3);gl.depthMask(true);gl.enable(gl.DEPTH_TEST);gl.useProgram(program);gl.uniform1f(loc.worldOffset,local%1500);gl.uniform1f(loc.aspect,w/h);gl.uniform1f(loc.camX,mode==='menu'?0:px*.35+turnVisual);gl.uniform1f(loc.tilt,.25);gl.uniform3fv(loc.fog,rgb(qualityThemes[z.type].haze));const light=zoneLight[z.type];gl.uniform3fv(loc.lightDir,light.dir);gl.uniform3fv(loc.sunTint,light.sun);gl.uniform3fv(loc.skyTint,light.sky);gl.uniform3fv(loc.groundTint,light.ground);gl.uniform1f(loc.hazeDensity,light.haze);turnVisual*=.95;
renderQualityWorld(z);drawAtmosphere3D(z.type,t);
if(branch){let p=branch.at-local+4;box(0,.01,p,28,.2,6,[.57,.48,.36]);for(let s of [-1,1])box(s*11,.09,p,10,.2,4,[.62,.52,.39]);}
for(const o of objects){if(o.collected)continue;let p=o.at-local+4,x=laneX(o.l);if(p<(o.burn?-12:0)||p>150)continue;if(o.kind==='heart'||o.kind==='power')idlePickup3D(o,x,p,t);else {modelOpacity=phoenixRebirth?.obstacle===o?phoenixNow().obstacleOpacity:1;const b=burnFrame(o);burnLevel=b?b.dissolve:0;if(!b||b.body>.015)obstacleModel(o,x,p,z);burnLevel=0;modelOpacity=1;obstacleMagic3D(o,x,p)}}
if(mode!=='menu'){renderIceRamp3D();for(const v of portalVisuals())renderPortal3D(v);modelOpacity=runnerVisibility()*ghostOpacity();if(modelOpacity>.01){runnerTint=phoenixVisualTint();player(t);runnerTint=null}modelOpacity=1;renderAbilities3D(runnerPose(sim,jump,slide));renderPickupEffects3D()}}
$('gateDemo').onclick=()=>{window.CrownAudio?.unlock();beginGateScene(true)};$('kingDemo').onclick=()=>{window.CrownAudio?.unlock();beginGateScene(true,'king')};$('kingReturnDemo').onclick=()=>{window.CrownAudio?.unlock();beginGateScene(true,'king',true)};$('gateSkip').onclick=finishGateScene;preloadGateBackdrop();preloadKingArt();preloadCinematicArt();
if(gl)initGL();let last=performance.now(),lastDraw=-Infinity;
document.addEventListener?.('visibilitychange',()=>{last=performance.now()});
function loop(now){const ms=Math.max(0,now-last);last=now;observeFrame(ms,mode==='run');if(!document.hidden){if(mode==='gateScene'){updateGateScene(Math.min(.35,ms/1000))}else{let remaining=Math.min(.10,ms/1000);while(remaining>1e-6){const dt=Math.min(.025,remaining);update(dt);remaining-=dt;if(mode==='gateScene')break}}audioMode(mode);if(mode==='gateScene'){renderGateScene()}else if(mode==='run'||now-lastDraw>=50){lastDraw=now;if(gl)render(now/1000);else if(fallback)renderFallback(now/1000)}}requestAnimationFrame(loop)}
requestAnimationFrame(loop);
