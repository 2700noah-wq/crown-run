/* Optional real Canvas smoke test: node tests/render-smoke.cjs
   Requires @napi-rs/canvas from the developer environment. No player data accessed. */
const fs=require('fs'),vm=require('vm'),assert=require('assert/strict');
const {createCanvas}=require('@napi-rs/canvas');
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
for(const f of ['powerups.js','graphics.js','collectibles.js','abilities.js','rescue.js','quality.js','polish.js','journey.js','visuals.js','avatar.js','dragos.js','game.js'])vm.runInContext(fs.readFileSync(root+'/'+f,'utf8'),context,{filename:f});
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
