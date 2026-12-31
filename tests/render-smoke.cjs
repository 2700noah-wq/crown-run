/* Optional real Canvas smoke test: node tests/render-smoke.cjs
   Requires @napi-rs/canvas from the developer environment. No player data accessed. */
const fs=require('fs'),vm=require('vm'),assert=require('assert/strict');
const {createCanvas,loadImage}=require('@napi-rs/canvas');
const root=__dirname+'/..', elements=new Map(),W=390,H=720;
function el(tag='div'){
 if(tag==='canvas'){
  const image=createCanvas(W,H),get=image.getContext.bind(image);
  image.getContext=type=>type==='2d'?get('2d'):null;
  Object.assign(image,{clientWidth:W,clientHeight:H,image,classList:{add(){},remove(){},toggle(){}},style:{},dataset:{},append(){},querySelector(){return el()},addEventListener(){},setPointerCapture(){}});
  return image;
 }
 return {classList:{add(){},remove(){},toggle(){}},style:{},dataset:{},append(){},querySelector(){return el()},addEventListener(){},setPointerCapture(){}}
}
const world=el('canvas');elements.set('world',world);
const context=vm.createContext({document:{getElementById(id){if(!elements.has(id))elements.set(id,el());return elements.get(id)},querySelectorAll(){return []},createElement:el},window:{devicePixelRatio:1,addEventListener(){}},devicePixelRatio:1,localStorage:{getItem(){return null},setItem(){}},performance:{now:()=>0},requestAnimationFrame(){},location:new URL('https://raw.githack.com/2700noah-wq/crown-run/test/index.html'),console});
for(const f of ['powerups.js','graphics.js','collectibles.js','abilities.js','rescue.js','quality.js','polish.js','journey.js','visuals.js','avatar.js','dragos.js','cinematic-art.js','gate-scene.js','king-scene.js','game.js'])vm.runInContext(fs.readFileSync(root+'/'+f,'utf8'),context,{filename:f});
const run=code=>vm.runInContext(code,context);
const grid=createCanvas(W*3,H*3),g=grid.getContext('2d');
for(let zone=0;zone<9;zone++){
 run(`start();stage=${Math.min(zone,7)};local=160;nextGroup=1e6;dimensionTime=${zone===8?3:0};save.selected='${zone%3===0?'dragos':zone%3===1?'custom':'prince'}';save.equip=['cape'];speed=25;objects=[{kind:'ob',at:181,l:0,ob:['Sprunghürde','jump'],challenge:true},{kind:'ob',at:181,l:1,ob:['Ducktor','slide'],challenge:true},{kind:'ob',at:181,l:2,ob:['Sperrmauer','side'],challenge:true},{kind:'heart',at:173,l:1},{kind:'power',at:190,l:0,id:'rose'}];jump=${zone%2?.4:0};slide=${zone%2?0:.42};renderFallback(1.4)`);
 const pixels=world.image.getContext('2d').getImageData(0,0,W,H).data;
 let set=new Set();for(let i=0;i<pixels.length;i+=277*4)set.add(pixels[i]+','+pixels[i+1]+','+pixels[i+2]);assert.ok(set.size>70,'blank or low-variety scene '+zone);
 g.drawImage(world.image,(zone%3)*W,Math.floor(zone/3)*H);
}
if(process.env.CROWN_QA_IMAGE)fs.writeFileSync(process.env.CROWN_QA_IMAGE,grid.toBuffer('image/png'));
for(const id of ['cape','boots','crown','robe','armor','tunic']){
 const target=el('canvas');target.width=240;target.height=130;context.target=target;run('paintEquipmentPortrait(target,'+JSON.stringify(id)+')');assert.ok(target.image.toBuffer('image/png').length>3000);
}
console.log('Real Canvas: 9 zone renders, 6 equipment previews, 3 character render paths passed.');

const fireGrid=createCanvas(W*4,H),fg=fireGrid.getContext('2d');
for(let i=0;i<4;i++){
 run('start();nextGroup=1e6;save.selected="dragos";speed=15;local=20;sim=2;activate("dragon");objects=[{kind:"ob",at:26,l:1,ob:["Kistenstapel","side"]}];igniteObstacle(objects[0]);sim+='+[.05,.20,.43,.83][i]+';local+='+[0,1.8,3.8,5.3][i]+';renderFallback(sim)');
 assert.ok(world.image.toBuffer('image/png').length>3000);
 fg.drawImage(world.image,i*W,0);
}
if(process.env.CROWN_FIRE_IMAGE)fs.writeFileSync(process.env.CROWN_FIRE_IMAGE,fireGrid.toBuffer('image/png'));
console.log('Real Canvas: ignition, flames, collapse, smoke passed.');

(async()=>{
 for(const id of ['prince','princess','witch','court','dragos'])for(const pose of ['idle','cast']){context.artSprite=await loadImage(root+'/assets/cinematic/'+id+'-'+pose+'.webp');run('cinematicImages['+JSON.stringify(id+'-'+pose)+']=artSprite')}
 const rigs=createCanvas(250*5,300*3),rg=rigs.getContext('2d');rg.fillStyle='#272b2c';rg.fillRect(0,0,rigs.width,rigs.height);
 context.rigCanvas=rigs;run('save.equip=[]');
 for(const [col,id] of ['prince','princess','witch','court','dragos'].entries())for(const [row,charge] of [0,.5,1].entries()){
  const pic=createCanvas(250,300);context.pic=pic;const result=run('cinematicHero(pic.getContext("2d"),'+JSON.stringify(id)+',1.2,{charge:'+charge+',release:0,walkMotion:0,actionTime:'+[-2,-.48,0][row]+'},120,275,100,1.05,0)');
  assert.ok(result.every(Number.isFinite));assert.ok(pic.toBuffer('image/png').length>4000);rg.drawImage(pic,col*250,row*300);
 }
 if(process.env.CROWN_RIG_IMAGE)fs.writeFileSync(process.env.CROWN_RIG_IMAGE,rigs.toBuffer('image/png'));
 console.log('Real Canvas: 15 articulated hero poses, all 5 fixed skins.');
 const motionGrid=createCanvas(250*5,300*3),mg=motionGrid.getContext('2d');mg.fillStyle='#272b2c';mg.fillRect(0,0,motionGrid.width,motionGrid.height);
 for(const [col,id] of ['prince','princess','witch','court','dragos'].entries())for(const [row,progress] of [.18,.37,.56].entries()){
  const pic=createCanvas(250,300);context.pic=pic;const result=run('cinematicHero(pic.getContext("2d"),'+JSON.stringify(id)+',1.2,{charge:0,release:0,walkMotion:1,actionTime:2,gait:{progress:'+progress+',cycles:3,distance:240}},120,275,100,1.05,0)');
  assert.ok(result.every(Number.isFinite));assert.ok(pic.toBuffer('image/png').length>4000);mg.drawImage(pic,col*250,row*300);
 }
 if(process.env.CROWN_GAIT_IMAGE)fs.writeFileSync(process.env.CROWN_GAIT_IMAGE,motionGrid.toBuffer('image/png'));
 console.log('Real Canvas: 15 contact-phase movement samples.');
 const bg=await loadImage(root+'/assets/castle-gate.webp');context.sceneBG=bg;context.guardBG=await loadImage(root+'/assets/castle-guard.webp');run('gateGuardArt=guardBG');
 const frames=[.8,2.4,4.35,4.93,5.75,7.3,8.5],w=480,h=270,contact=createCanvas(w*frames.length,h*2),ct=contact.getContext('2d');
 for(const [row,id] of ['prince','dragos'].entries())for(const [i,t] of frames.entries()){
  const pic=createCanvas(w,h);context.pic=pic;run('drawGateCinematic(pic.getContext("2d"),'+w+','+h+','+t+','+JSON.stringify(id)+',sceneBG)');
  assert.ok(pic.toBuffer('image/png').length>10000);ct.drawImage(pic,i*w,row*h)
 }
 if(process.env.CROWN_GATE_IMAGE)fs.writeFileSync(process.env.CROWN_GATE_IMAGE,contact.toBuffer('image/png'));
 const portrait=createCanvas(390,720);context.pic=portrait;run('drawGateCinematic(pic.getContext("2d"),390,720,5.75,"dragos",sceneBG)');assert.ok(portrait.toBuffer('image/png').length>10000);if(process.env.CROWN_GATE_PORTRAIT)fs.writeFileSync(process.env.CROWN_GATE_PORTRAIT,portrait.toBuffer('image/png'));
 console.log('Real Canvas: 14 cinematic frames (both heroes), portrait scene and original castle artwork passed.');
 context.throneBG=await loadImage(root+'/assets/throne-hall.webp');context.kingSprite=await loadImage(root+'/assets/king.webp');run('kingArt=kingSprite');context.kingShield=await loadImage(root+'/assets/cinematic/king-shield.webp');context.kingKneel=await loadImage(root+'/assets/cinematic/king-kneel.webp');run('kingShieldArt=kingShield;kingKneelArt=kingKneel');context.kingSit=await loadImage(root+'/assets/cinematic/king-sit.webp');context.kingRise=await loadImage(root+'/assets/cinematic/king-rise.webp');run('kingSitArt=kingSit;kingRiseArt=kingRise');
 const kingFrames=[.32,.82,1.3,1.8,2.72,5.95,7.18,10.65,15.5],kingGrid=createCanvas(w*kingFrames.length,h*4),kg=kingGrid.getContext('2d');
 for(const [row,[id,final]] of [['prince',false],['dragos',false],['prince',true],['dragos',true]].entries()){
  for(const [i,time] of kingFrames.entries()){const t=final&&time>11.4?10.9:time;const pic=createCanvas(w,h);context.pic=pic;run('drawKingCinematic(pic.getContext("2d"),'+w+','+h+','+t+','+JSON.stringify(id)+','+final+',throneBG)');assert.ok(pic.toBuffer('image/png').length>10000);kg.drawImage(pic,i*w,row*h)}
 }
 if(process.env.CROWN_KING_IMAGE)fs.writeFileSync(process.env.CROWN_KING_IMAGE,kingGrid.toBuffer('image/png'));
 const kp=createCanvas(390,720);context.pic=kp;run('drawKingCinematic(pic.getContext("2d"),390,720,10.65,"prince",false,throneBG)');assert.ok(kp.toBuffer('image/png').length>10000);if(process.env.CROWN_KING_PORTRAIT)fs.writeFileSync(process.env.CROWN_KING_PORTRAIT,kp.toBuffer('image/png'));
 console.log('Real Canvas: 36 king cinematic frames and portrait passed.');
})().catch(e=>{console.error(e);process.exitCode=1});
