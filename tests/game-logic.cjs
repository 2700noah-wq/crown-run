const fs=require('fs'), vm=require('vm'), assert=require('assert/strict');
const source=fs.readFileSync(__dirname+'/../game.js','utf8');
const node=()=>({classList:{add(){},remove(){},toggle(){}},style:{},dataset:{},append(){},querySelector(){return node()},addEventListener(){},getContext(){return null},setPointerCapture(){}});
const elements=new Map();const context=vm.createContext({location:new URL(process.env.CROWN_TEST_URL||'https://2700noah-wq.github.io/crown-run/'),document:{getElementById(id){if(!elements.has(id))elements.set(id,node());return elements.get(id)},querySelectorAll(){return []},createElement:node},window:{addEventListener(){}},localStorage:{getItem(){return null},setItem(){}},alert(){},performance:{now:()=>0},requestAnimationFrame(){},console});
vm.runInContext(fs.readFileSync(__dirname+'/../powerups.js','utf8'),context);vm.runInContext(fs.readFileSync(__dirname+'/../graphics.js','utf8'),context);vm.runInContext(fs.readFileSync(__dirname+'/../collectibles.js','utf8'),context);vm.runInContext(fs.readFileSync(__dirname+'/../abilities.js','utf8'),context);vm.runInContext(fs.readFileSync(__dirname+'/../rescue.js','utf8'),context);vm.runInContext(fs.readFileSync(__dirname+'/../quality.js','utf8'),context);vm.runInContext(fs.readFileSync(__dirname+'/../polish.js','utf8'),context);vm.runInContext(fs.readFileSync(__dirname+'/../avatar.js','utf8'),context);vm.runInContext(fs.readFileSync(__dirname+'/../dragos.js','utf8'),context);vm.runInContext(fs.readFileSync(__dirname+'/../journey.js','utf8'),context);vm.runInContext(fs.readFileSync(__dirname+'/../cinematic-art.js','utf8'),context);vm.runInContext(fs.readFileSync(__dirname+'/../gate-scene.js','utf8'),context);vm.runInContext(fs.readFileSync(__dirname+'/../king-scene.js','utf8'),context);vm.runInContext(source,context);const run=code=>vm.runInContext(code,context);const tests=[];function check(name,fn){try{let v=fn();tests.push({name,pass:true,result:v})}catch(e){tests.push({name,pass:false,result:e.message})}}
function m(exp,actual){assert.ok(Math.abs(exp-actual)<0.02,`expected ${exp}, got ${actual}`)}
check('start / menu / restart reset',()=>{run('start(); distance=100; die();');assert.equal(run('mode'),'dead');run('start()');assert.equal(run('mode'),'run');assert.equal(run('distance'),0);run('menu()');assert.equal(run('mode'),'menu')});
check('10 -> 12 -> 14.4 m/s, no obstacle/boost',()=>{run('start(); nextGroup=100000; objects=[];');const a=run('speed');run('for(let i=0;i<140;i++)update(.05)');const b=run('speed');run('for(let i=0;i<140;i++)update(.05)');const c=run('speed');m(10,a);m(12,b);m(14.4,c);return [a,b,c]});
check('normal zone speed braking from 740m to 25m/s',()=>{run('start(); stage=3;local=740;speed=30;nextGroup=1e6;objects=[];');const speeds=[];let last=run('speed');while(run('stage')===3){run('update(.05)');let s=run('speed');assert.ok(s<=last+.01);last=s;speeds.push(s)}m(25,last);return [speeds[0],speeds[Math.floor(speeds.length/2)],last]});
check('castle entry pauses via cinematic then flows automatically at 25',()=>{run('start();stage=0;local=799;speed=30;nextGroup=1e6;objects=[];update(.05);');assert.equal(run('mode'),'gateScene');assert.equal(run('stage'),0);run('for(let i=0;i<385;i++)update(.025)');assert.equal(run('mode'),'run');assert.equal(run('stage'),1);m(25,run('speed'))});
check('second king cutscene continues at 25 on entering desert',()=>{run('start();stage=6;local=799;speed=30;nextGroup=1e6;objects=[];update(.05);');assert.equal(run('mode'),'gateScene');assert.equal(run('stage'),6);run('for(let i=0;i<457;i++)update(.025)');assert.equal(run('mode'),'run');assert.equal(run('stage'),7);m(25,run('speed'))});
check('desert cap 40 and no braking across 800m or dimension start/end',()=>{run('start();stage=7;local=799;speed=40;nextGroup=1e6;objects=[];update(.05);');assert.equal(run('stage'),7);m(40,run('speed'));run('activate("rift")');m(40,run('speed'));run('dimensionTime=.02;nextGroup=1e6;objects=[];update(.05);');assert.equal(run('mode'),'run');m(40,run('speed'))});
check('one direct side movement changes lane by one, jump/slide/reset',()=>{run('start(); input(80,0)');assert.equal(run('lane'),2);run('input(0,-80)');assert.equal(run('jump'),.8);run('input(0,80)');assert.equal(run('slide'),.85);assert.equal(run('jump'),0)});
check('project-subpath assets exist',()=>{const html=fs.readFileSync(__dirname+'/../index.html','utf8');for(const m of html.matchAll(/(?:src|href)="([^"]+)"/g))assert.ok(fs.existsSync(__dirname+'/../'+m[1]),m[1]);return 'relative index asset references exist'});
check('slide uses joint pose and never shrinks the legs or torso',()=>{let standing=run('runnerPose(0,0,0)'),sliding=run('runnerPose(0,0,.42)');assert.ok(sliding.hip[1]<standing.hip[1]-.3);assert.ok(sliding.shoulder[2]<sliding.hip[2]-.45);for(const l of sliding.legs){assert.ok(l.ankle[2]>l.hip[2]+.60);m(.39,Math.hypot(...l.hip.map((v,i)=>v-l.knee[i])));m(.39,Math.hypot(...l.knee.map((v,i)=>v-l.ankle[i])))}m(.63,Math.hypot(...sliding.hip.map((v,i)=>v-sliding.shoulder[i])));m(.12,Math.min(...sliding.legs.map(l=>l.ankle[1])));return {hip:sliding.hip,shoulder:sliding.shoulder}});
check('jump arcs through apex and returns to ground with bent knees',()=>{let p=run('runnerPose(0,.4,0)');m(1.6,p.height);assert.ok(p.legs[0].knee[2]>p.legs[0].hip[2]+.2);m(.12,Math.min(...run('runnerPose(0,0,0)').legs.map(l=>l.ankle[1])));for(let t of [.8,.79,.4,.01,0])assert.ok(run('runnerPose(0,'+t+',0)').height>=0);});
check('slide entry and exit interpolate into running',()=>{for(const t of [.85,.001,0])assert.ok(run('runnerPose(0,0,'+t+').sliding')<.001);m(1,run('runnerPose(0,0,.42).sliding'));});
check('all eleven power-ups have individual art and complete nondegenerate 3D meshes',()=>{let ids=run('powers.map(p=>p[0])');assert.equal(ids.length,11);assert.deepEqual(Array.from(run('Object.keys(powerArt)')),Array.from(ids));assert.equal(run('new Set(Object.values(powerArt).map(a=>JSON.stringify(a.shapes[0].points))).size'),11);let count=run('Object.keys(buildPowerMeshes(v=>{if(!v.every(Number.isFinite)||v.length%18)throw Error("bad mesh");return v.length})).length');assert.ok(count>=11&&count<100);return count});
check('gold and crystal skins retain each artifact shape',()=>{for(const id of run('Object.keys(powerArt)')){assert.notEqual(run('powerColor("'+id+'",0,"Gold")'),run('powerColor("'+id+'",0,"Kristall")'));assert.ok(run('powerMaterialGroups["'+id+'"].length')<10)}});
check('book rescue animates entrance and exit without pausing simulation',()=>{
  run('start();nextGroup=1e6;speed=15;objects=[{kind:"ob",at:12,l:lane,ob:["Kistenstapel","side"]}];activate("book")');
  let preview=false,hidden=false,exit=false,seen=false,keep=false,prev=0;
  for(let i=0;i<130;i++){run('update(.025)');assert.equal(run('mode'),'run');assert.ok(run('distance')>prev);prev=run('distance');if(run('portalPreview()'))preview=true;if(run('!!portal')){seen=true;assert.equal(run('active.book'),undefined);if(run('runnerVisibility()')<.05)hidden=true;if(run('portalVisuals().some(v=>v.at===portal.exit&&v.open>.5)'))exit=true;if(run('objects.includes(portal.obstacle)'))keep=true}}
  assert.ok(preview&&seen&&hidden&&exit&&keep);assert.equal(run('portal'),null);m(1,run('runnerVisibility()'))
});
check('long gaps and high speeds have an exit after the far edge',()=>{
  for(const speed of [10,25,40]){run('start();stage=7;nextGroup=1e6;speed='+speed+';objects=[{kind:"ob",at:18,l:lane,ob:["Abgrund","side","gap"]}];activate("book")');
    let entered=false,emerged=false,hidden=false;
    for(let i=0;i<180;i++){run('update(.025)');assert.equal(run('mode'),'run');if(run('!!portal')){entered=true;assert.ok(run('portal.entry<14.5&&portal.exit>21.5'));assert.equal(run('active.book'),undefined);if(run('runnerVisibility()')<.05)hidden=true}else if(entered)emerged=true}
    assert.ok(entered&&hidden&&emerged)}
});
check('dodging a hazard does not consume book; ordinary collisions still end run',()=>{run('start();nextGroup=1e6;objects=[{kind:"ob",at:8,l:lane,ob:["Kiste","jump"]}];activate("book"); input(1,0);for(let i=0;i<22;i++)update(.05)');assert.ok(run('active.book>0'));assert.equal(run('portal'),null);run('start();nextGroup=1e6;objects=[{kind:"ob",at:8,l:lane,ob:["Kistenstapel","side"]}];for(let i=0;i<22;i++)update(.05)');assert.equal(run('mode'),'dead')});
check('manual pause still works and demo does not modify persistent rewards or records',()=>{run('$("portalDemo").onclick();save.hearts=20;save.best=30; $("pause").onclick()');assert.equal(run('mode'),'pause');const d=run('distance');run('update(.05)');assert.equal(run('distance'),d);run('resume();for(let i=0;i<150;i++)update(.05)');assert.equal(run('mode'),'menu');assert.equal(run('save.hearts'),20);assert.equal(run('save.best'),30);assert.equal(run('page'),'updates');assert.equal(run('portal'),null)});
check('update blog contains clean version labels',()=>{const html=fs.readFileSync(__dirname+'/../index.html','utf8');assert.ok(html.includes('v0.5</small>'));assert.ok(!/v0\.[0-9]+ TEST/.test(html))});
check('graphics palettes cover all seven environments and use valid colors',()=>{let zones=run('Array.from(new Set(zones.map(z=>z.type).concat("dimension")))');assert.equal(zones.length,7);for(const type of zones){const a=run('worldArt["'+type+'"]');assert.ok(a);for(const key of ['sky','hills','ground','road','leaf'])assert.ok(a[key].every(c=>/^#[0-9a-f]{6}$/i.test(c)));assert.ok(/^#[0-9a-f]{6}$/i.test(a.accent))}});
check('scenery randomness is deterministic and safely bounded',()=>{let a=run('Array.from({length:100},()=>0).map((_,i)=>artRandom(i*301+17)())'),b=run('Array.from({length:100},()=>0).map((_,i)=>artRandom(i*301+17)())');assert.deepEqual(a,b);assert.ok(a.every(v=>v>=0&&v<1));assert.ok(new Set(a).size===100)});
check('graphics version entry and script load order',()=>{const html=fs.readFileSync(__dirname+'/../index.html','utf8');assert.ok(html.includes('v0.6</small>'));assert.ok(html.indexOf('src="graphics.js"')<html.indexOf('src="visuals.js"'));assert.ok(html.indexOf('src="visuals.js"')<html.indexOf('src="game.js"'))});
check('exactly three lanes, center spawn, no fourth lane even in mountains and dimensions',()=>{
  run('start()');assert.equal(run('lanes'),3);m(0,run('px'));assert.deepEqual(Array.from(run('[laneX(0),laneX(1),laneX(2)]')),[-2.1,0,2.1]);
  run('input(-1,0);input(-1,0);input(-1,0)');assert.equal(run('lane'),0);run('input(1,0);input(1,0);input(1,0)');assert.equal(run('lane'),2);
  for(const stage of [0,1,2,3,4,5,6,7]){run('start();stage='+stage+';nextGroup=1e6;local=350;update(.05)');assert.equal(run('lanes'),3);if(stage<7){run('advance()');assert.equal(run('lanes'),3)}}
  run('start();stage=7;activate("rift");nextGroup=1e6;update(.05)');assert.equal(run('lanes'),3);
});
check('1,890 sequences across every world and speed: gate options, reachable route and action recovery time',()=>{
 const stats={rows:0,single:0,double:0,triple:0,sequence:0,patterns:new Set()};
 for(const stage of [0,1,2,3,4,5,6,7,8])for(const speed of [10,25,40]){
   run('start();stage='+Math.min(stage,7)+';speed='+speed+';dimensionTime='+(stage===8?10:0)+';nextGroup=40');let previous=null,reachable=[0,1,2],at=40;
   for(let j=0;j<70;j++){
     if(stage<7&&at>620){at=40;previous=null;reachable=[0,1,2];run('objects=[];local=0;branch=null;guideLane=1;lastPattern=String();lastPowerSpawnAt=-Infinity')}
     run('objects=[];local='+Math.max(0,at-70));let next=run('addGroup('+at+')');const data=run('objects.map(o=>({kind:o.kind,at:o.at,l:o.l,ob:o.ob,route:o.route,challenge:o.challenge}))');stats.patterns.add(run('lastPattern'));
     assert.ok(next>at);assert.ok(data.every(o=>o.l>=0&&o.l<3));assert.ok(data.filter(o=>o.kind==='heart').length>=2);
     const items=data.filter(o=>o.kind==='ob'),rows=new Map();
     for(const o of items){if(!rows.has(o.at))rows.set(o.at,[]);rows.get(o.at).push(o)}
     assert.ok(rows.size>=1);if(rows.size>1)stats.sequence++;
     for(const [d,obs] of rows){
      const blocked=obs.map(o=>o.l),skill=blocked.length===3;
      assert.ok(blocked.length>=1&&blocked.length<=3);assert.equal(new Set(blocked).size,blocked.length);stats.rows++;stats[skill?'triple':blocked.length===1?'single':'double']++;
      const open=skill?obs.filter(o=>o.ob[1]!=='side').map(o=>o.l):[0,1,2].filter(l=>!blocked.includes(l));
      if(skill){assert.deepEqual(Array.from(obs.map(o=>o.ob[1]).sort()),['jump','side','slide']);assert.ok(obs.every(o=>o.challenge));assert.ok(stage>0||d>=220)}
      assert.ok(open.includes(obs[0].route));
      if(previous){assert.ok(d-previous.d>=9.99);assert.ok(Math.abs(obs[0].route-previous.route)<=1,'guide path requires two swipes');if(previous.skill||skill)assert.ok(d-previous.d>=(stage>=7?40:30)*1.12-.01,'not enough recovery before/after gate')}
      reachable=open.filter(b=>reachable.some(a=>Math.abs(a-b)<=1));assert.ok(reachable.length,'no reachable path');previous={d,open,route:obs[0].route,skill};
     }
     assert.ok(data.filter(o=>o.kind==='power').length<=2);assert.equal(new Set(data.filter(o=>o.kind==='power').map(o=>o.l)).size,data.filter(o=>o.kind==='power').length);
     for(const item of data.filter(o=>o.kind!=='ob'))assert.ok(items.every(o=>o.l!==item.l||Math.abs(o.at-item.at)>=1.9),'pickup overlaps obstacle');
     at=next;
   }
 }
 assert.equal(stats.patterns.size,8);assert.ok(stats.single/stats.rows>.40);assert.ok(stats.triple/stats.rows>.04&&stats.triple/stats.rows<.22);return {...stats,patterns:[...stats.patterns]};
});
check('castle intersections leave a clear choice window',()=>{
 run('start();stage=1;speed=25');let at=100,found=false;
 for(let j=0;j<100&&!found;j++){
   run('objects=[];branch=null;local=60');const next=run('addGroup('+at+')');if(run('!!branch')){const b=run('branch.at');assert.ok(run('objects.filter(o=>o.kind==="ob").every(o=>o.at<branch.at-25)'));assert.ok(next>=b+18);found=true}
   at=100+j%5;
 }
 assert.ok(found);
});
check('generator stops before story transition and restarts in the new zone',()=>{
 run('start();stage=2;speed=30;local=740;objects=[];nextGroup=749;update(.05)');assert.ok(run('objects.every(o=>o.at<=778)'));assert.equal(run('lanes'),3);run('advance()');assert.equal(run('nextGroup'),40);assert.equal(run('objects.length'),0);
});
check('power pickup uses actual swept position and excludes neighbouring lanes across frames',()=>{
 run('start();nextGroup=1e6;local=9;distance=9;objects=[{kind:"power",at:10,l:1,id:"book"},{kind:"power",at:10,l:2,id:"frost"},{kind:"power",at:12.8,l:2,id:"rose"},{kind:"power",at:20,l:2,id:"dragon"}];update(.025)');
 assert.ok(run('active.book>0'));assert.equal(run('pickupEffects.length'),1);run('input(1,0);for(let i=0;i<30;i++)update(.025)');
 assert.equal(run('active.frost'),undefined);assert.equal(run('active.rose'),undefined);assert.equal(run('lastPowerAt'),10);
 run('while(local<20.1)update(.025)');assert.ok(run('active.dragon>0'));assert.ok(run('active.book>0'));assert.equal(run('lastPowerAt'),20);
});
check('physical lane sweep cannot collect from opposite track, even while target lane changes',()=>{
 run('start();nextGroup=1e6;objects=[];input(1,0)');
 assert.equal(run('collectibleHit({kind:"power",at:10,l:2},9,10,0,.4,false)'),false);
 assert.equal(run('collectibleHit({kind:"power",at:10,l:1},9,10,0,.4,false)'),true);
 assert.equal(run('collectibleHit({kind:"power",at:10,l:2},10.8,12,0,2.1,false)'),false);
 assert.equal(run('collectibleHit({kind:"heart",at:10,l:0},9,10,0,0,true)'),true);
});
check('hearts and magnet award exactly once, rose bonus and dimension multiplier retained',()=>{
 run('start();portalDemo=true;nextGroup=1e6;stage=7;dimensionTime=10;mult=3;active={magnet:10,rose:10};local=9;objects=[{kind:"heart",at:10,l:0},{kind:"heart",at:10,l:1},{kind:"heart",at:10,l:2}];update(.05)');
 assert.equal(run('runHearts'),18);assert.equal(run('pickupEffects.length'),3);run('for(let i=0;i<10;i++)update(.05)');assert.equal(run('runHearts'),18);
});
check('pickup effects smoothly fly to runner then burst and expire; actual heart meshes valid',()=>{
 run('start();recordPickup({kind:"heart",at:1,l:0},1)');let a=run('pickupFrame(pickupEffects[0],sim,px,1.2)'),b=run('pickupFrame(pickupEffects[0],sim+.25,px,1.2)'),c=run('pickupFrame(pickupEffects[0],sim+.52,px,1.2)');
 assert.ok(a.visible&&b.visible&&!c.visible);assert.ok(Math.abs(b.x)<Math.abs(a.x));assert.ok(b.size<a.size);assert.ok(c.burst>0&&c.alpha<1);assert.equal(run('pickupParticles(pickupEffects[0],pickupFrame(pickupEffects[0],sim+.52,px,1.2),8).length'),8);
 assert.equal(run('Object.keys(buildHeartMeshes(v=>{if(!v.every(Number.isFinite)||v.length%18||v.length===0)throw Error("bad heart mesh");return v.length})).length'),3);
 run('sim+=1.2;updatePickupFeed()');assert.equal(run('pickupEffects.length'),0);assert.equal(run('pickupNotices.length'),0);
});
check('pickup demo is nonpersistent and can be replayed',()=>{
 run('save.hearts=33;save.best=22;$("pickupDemo").onclick();for(let i=0;i<100;i++)update(.025)');assert.equal(run('save.hearts'),33);assert.ok(run('runHearts>=3'));assert.ok(run('active.book>0'));assert.equal(run('active.bolt'),undefined);assert.equal(run('active.frost'),undefined);run('for(let i=0;i<180;i++)update(.025)');assert.equal(run('mode'),'menu');assert.equal(run('save.best'),22);assert.equal(run('save.hearts'),33);assert.equal(run('pickupEffects.length'),0);
});
check('same row selects first physical contact regardless of array order',()=>{
 run('start();nextGroup=1e6;stage=7;speed=40;local=9;distance=9;lane=2;px=0;objects=[{kind:"power",at:10,l:2,id:"frost"},{kind:"power",at:10,l:1,id:"book"}];update(.05)');
 assert.ok(run('active.book>0'));assert.equal(run('active.frost'),undefined);assert.equal(run('pickupEffects.length'),1);
});
check('all eleven abilities generate distinct, finite, time-varying render commands for each pose',()=>{
 const ids=run('powers.map(p=>p[0])');assert.deepEqual(Array.from(run('Object.keys(abilityDescriptions)')),Array.from(ids));
 const fingerprints=new Set();
 for(const id of ids){
  const cmd=(t,jump=0,slide=0)=>run('abilityFrame({'+id+':5},'+t+',runnerPose('+t+','+jump+','+slide+'))');
  const a=cmd(.3),b=cmd(.55,.4),c=cmd(.8,0,.42);
  assert.ok(a.length>3&&a.length<60,id);assert.notEqual(JSON.stringify(a),JSON.stringify(b),id);
  for(const v of [...a,...b,...c]){assert.ok(v.size>0&&v.alpha>=0&&v.alpha<=1,id);assert.ok((v.p||[...v.a,...v.b]).every(Number.isFinite),id)}
  fingerprints.add(JSON.stringify(a));
 }
 assert.equal(fingerprints.size,11);assert.equal(run('abilityFrame({},0,runnerPose(0,0,0)).length'),0);
});
check('dragon mouth origin follows standing, jumping and sliding head, stream projects forwards',()=>{
 for(const [j,s] of [[0,0],[.4,0],[0,.42]]){
  const pose=run('runnerPose(.5,'+j+','+s+')'),cmd=run('abilityFrame({dragon:5},.5,runnerPose(.5,'+j+','+s+'))');
  m(pose.head[1]-.09,cmd[0].p[1]);m(pose.head[2]+.23,cmd[0].p[2]);assert.ok(cmd.some(v=>v.p&&v.p[2]>cmd[0].p[2]+3));
 }
});
check('rose recolors all hearts, captures gold flight tint and reverts when expired',()=>{
 run('start();nextGroup=1e6;activate("rose");recordPickup({kind:"heart",l:0,at:0},2)');
 assert.equal(run('heartTint()'),'#ffd05a');assert.equal(run('pickupEffects[0].color'),'#ffd05a');
 run('active.rose=.01;update(.05)');assert.equal(run('heartTint()'),'#ff648d');assert.equal(run('pickupEffects[0].color'),'#ffd05a');
});
check('magnet curves heart path across lanes without moving other power-ups or changing contact',()=>{
 run('start();activate("magnet")');let a=run('magnetPose({kind:"heart",l:0},12,{y:1})'),b=run('magnetPose({kind:"heart",l:0},1,{y:1})');
 assert.ok(Math.abs(b.x)<Math.abs(a.x));m(-2.1,run('magnetPose({kind:"power",l:0},1,{y:1}).x'));assert.equal(run('ghostOpacity()'),1);run('activate("ghost")');assert.ok(run('ghostOpacity()')<1);
});
check('environment effects correspond to existing protection rules',()=>{
 run('start();active={vines:10,frost:8,dragon:8}');
 assert.equal(run('obstacleFX({kind:"ob",l:1,ob:["Abgrund","side","gap"]},10)'),'vines');
 assert.equal(run('obstacleFX({kind:"ob",l:1,ob:["Fallender Fels","side"]},10)'),null);
 assert.equal(run('obstacleFX({kind:"ob",l:1,burn:{started:sim},ob:["Kistenstapel","side"]},3)'),'dragon');
 assert.equal(run('obstacleFX({kind:"ob",l:0,ob:["Kistenstapel","side"]},3)'),null);
});
check('all ability demos complete without changing rewards, branch or high score',()=>{
 run('save.hearts=123;save.best=456');
 for(const id of run('powers.map(p=>p[0])')){
  run('startAbilityDemo("'+id+'")');assert.ok(run('portalDemo&&abilityState()["'+id+'"]>0'));
  run('for(let i=0;i<500;i++)update(.025)');assert.equal(run('mode'),'menu',id);assert.equal(run('page'),'updates');assert.equal(run('save.hearts'),123);assert.equal(run('save.best'),456);assert.equal(run('abilityDemo'),null);
 }
});
check('all durations and boost distance shortened, finite phoenix expires',()=>{
 const old={book:5,magnet:10,rose:10,time:6,phoenix:Infinity,dragon:8,frost:8,ghost:6,vines:10,rift:10};
 for(const [id,n] of Object.entries(old)){
  run('start();stage=7;activate("'+id+'")');const value=run(id==='rift'?'dimensionTime':'active["'+id+'"]');assert.ok(value>0&&value<n,id);
 }
 run('start();activate("bolt")');assert.equal(run('boost'),100);
 run('start();activate("phoenix");active.phoenix=.01;nextGroup=1e6;update(.05)');assert.equal(run('active.phoenix'),undefined);
});
check('phoenix actual collision: fallen pose, flames, ash-only stage, regrowth, removed obstacle and resumed run at same position',()=>{
 run('start();nextGroup=1e6;save.hearts=44;save.best=66;objects=[{kind:"ob",at:12,l:1,ob:["Kistenstapel","side"]},{kind:"ob",at:12,l:0,ob:["Kiste","jump"]}];activate("phoenix")');
 let hit=false,ash=false,glow=false,removed=false,returned=false,where=0;
 for(let i=0;i<240;i++){
  run('update(.025)');assert.equal(run('mode'),'run');assert.equal(run('portal'),null);assert.equal(run('portalVisuals().length'),0);
  if(run('!!phoenixRebirth')){
   if(!hit){hit=true;where=run('local');assert.equal(run('active.phoenix'),undefined);assert.ok(run('objects.includes(phoenixRebirth.obstacle)'))}
   m(where,run('local'));
   if(run('phoenixNow().ash>.8&&runnerVisibility()<.01')){ash=true;assert.ok(run('magicCommands(runnerPose(sim,0,0)).some(p=>p.rebirth&&p.kind==="ash")'))}
   if(run('phoenixNow().glow>.5&&runnerVisibility()>.1'))glow=true;
   if(run('phoenixRebirth.obstacle.collected')){removed=true;assert.equal(run('objects.filter(o=>o.kind==="ob"&&o.l===1).length'),0)}
  }else if(hit){returned=true;assert.ok(run('phoenixAfterglow>0'));break}
 }
 assert.ok(hit&&ash&&glow&&removed&&returned);run('update(.05)');assert.ok(run('local')>where);assert.equal(run('objects.filter(o=>o.l===0).length'),1);assert.equal(run('save.best'),66);assert.equal(run('save.hearts'),44);
});
check('phoenix uses no early portal, only one rescue; book takes priority when both armed',()=>{
 run('start();nextGroup=1e6;activate("phoenix");objects=[{kind:"ob",at:7,l:1,ob:["Kistenstapel","side"]}];local=3;update(.025)');assert.equal(run('phoenixRebirth'),null);
 run('while(!phoenixRebirth)update(.025)');run('while(phoenixRebirth)update(.025);invul=0;objects=[{kind:"ob",at:local+3,l:1,ob:["Kistenstapel","side"]}];for(let i=0;i<30&&mode==="run";i++)update(.025)');
 assert.equal(run('mode'),'dead');run('start();nextGroup=1e6;activate("book");activate("phoenix");objects=[{kind:"ob",at:8,l:1,ob:["Kistenstapel","side"]}];while(!portal)update(.025)');assert.equal(run('phoenixRebirth'),null);assert.ok(run('active.phoenix>0'));
});
check('ice ramp covers only jump obstacles, has matching continuous geometry and profile at 10/25/40 m/s',()=>{
 for(const speed of [10,25,40]){
  run('start();stage=7;speed='+speed+';nextGroup=1e6;activate("frost");objects=[{kind:"ob",at:20,l:1,ob:["Holzkiste","jump"]}]');
  let enter=false,high=false,exit=false;for(let i=0;i<250;i++){
   run('update(.025)');assert.equal(run('mode'),'run');const h=run('currentRampHeight()');
   if(h>.01)enter=true;if(h>1.95){high=true;assert.ok(run('Math.min(...runnerPose(sim,0,0).legs.map(l=>l.ankle[1]))>2'))}
   if(enter&&!run('iceRamp')){exit=true;break}
  }
  assert.ok(enter&&high&&exit,speed);assert.equal(run('local>26'),true);
 }
 assert.equal(run('Object.keys(buildIceRampMeshes(v=>{if(!v.every(Number.isFinite)||v.length%18||v.length===0)throw Error("bad mesh");return v.length})).length'),2);
 for(const ob of ['["Fallender Fels","side"]','["Fallenbalken","slide"]']){
  run('start();nextGroup=1e6;activate("frost");objects=[{kind:"ob",at:8,l:1,ob:'+ob+'}];for(let i=0;i<50&&mode==="run";i++)update(.025)');
  assert.equal(run('mode'),'dead');assert.equal(run('iceRamp'),null)
 }
});
check('ice ramp remains until landing if frost expires, unused ramp cancels on lane change',()=>{
 run('start();stage=7;nextGroup=1e6;activate("frost");objects=[{kind:"ob",at:18,l:1,ob:["Bodenriss","jump","gap"]}];while(!iceRamp?.entered)update(.025);active.frost=.01;update(.025)');
 assert.equal(run('active.frost'),undefined);assert.ok(run('iceRamp.entered'));run('input(1,0)');assert.equal(run('lane'),1);run('while(iceRamp)update(.025)');assert.equal(run('mode'),'run');assert.equal(run('currentRampHeight()'),0);run('input(1,0)');assert.equal(run('lane'),2);
 run('start();nextGroup=1e6;activate("frost");objects=[{kind:"ob",at:20,l:1,ob:["Holzkiste","jump"]}];update(.025)');assert.ok(run('iceRamp&&!iceRamp.entered'));run('input(1,0);update(.025)');
 assert.equal(run('iceRamp'),null);
});
check('v0.9.2 quality meshes are finite, nonempty, use distinct shapes and valid normals',()=>{
 const m=run('qualityGeometry(v=>{if(v.length%18||v.length===0||!v.every(Number.isFinite))throw Error("bad mesh");for(let i=3;i<v.length;i+=6){let n=Math.hypot(v[i],v[i+1],v[i+2]);if(Math.abs(n-1)>.02)throw Error("bad normal "+n)}return {length:v.length,shape:JSON.stringify(v.slice(0,60))}})');
 assert.ok(Object.keys(m).length>=14);assert.ok(new Set(Object.values(m).map(v=>v.shape)).size>=12);
});
check('quality theme matches each existing zone, stable scenery seeds and bounded render pixels',()=>{
 assert.deepEqual(Array.from(run('Object.keys(qualityThemes).sort()')),Array.from(run('Object.keys(worldArt).sort()')));
 assert.deepEqual(run('qualitySection(131,1)'),run('qualitySection(131,1)'));assert.notDeepEqual(run('qualitySection(131,1)'),run('qualitySection(132,1)'));
 for(const [w,h,dpr] of [[360,800,3],[1080,2400,3],[1920,1080,1],[1440,900,2]]){const q=run('qualityDpr('+w+','+h+','+dpr+')');assert.ok(q<=1.8&&q<=dpr);assert.ok(w*h*q*q<=2350001)}
});
check('quality upgrade retains exact v0.9.1 durations, lanes and rescue rules',()=>{
 assert.deepEqual(JSON.parse(run('JSON.stringify(abilityDurations)')),{book:3.5,magnet:5,rose:5,time:3.5,phoenix:6,dragon:4,frost:4,ghost:3.5,vines:4,rift:5});
 assert.equal(run('boltDistance'),100);assert.equal(run('lanes'),3);assert.equal(run('rebirthLength'),1.85);
});
check('unlimited hearts are scoped to Crown Run raw.githack previews; actual wallet remains finite',()=>{
 const urls=['https://raw.githack.com/2700noah-wq/crown-run/test/index.html','https://raw.githack.com/2700noah-wq/crown-run/0160a4505ba448cd2bf0208ec6eddbef78ccc16a/index.html','https://2700noah-wq.github.io/crown-run/','https://raw.githack.com/2700noah-wq/crown-run/main/index.html','https://raw.githack.com/other/crown-run/test/index.html'];
 context.previewUrls=urls.map(s=>new URL(s));assert.deepEqual(Array.from(run('previewUrls.map(isPreviewLocation)')),[true,true,false,false,false]);delete context.previewUrls;
 run('save.hearts=0;save.owned=["princess","prince"];save.clothes=[];persist();buy("custom",3000,save.owned);buy("bookGold",350,save.owned);buy("cape",250,save.clothes)');
 const test=run('unlimitedHearts');
 assert.equal(run('save.owned.includes("custom")'),test);assert.equal(run('save.owned.includes("bookGold")'),test);assert.equal(run('save.clothes.includes("cape")'),test);assert.equal(run('save.hearts'),0);
 assert.equal(run('canAfford(999999)'),test);
 assert.equal(elements.get('wallet').textContent,test?'♥ ∞':'♥ 0');
 run('save.hearts=400;buy("bookKristall",350,save.owned);buy("bookKristall",350,save.owned)');
 assert.equal(run('save.hearts'),test?400:50);assert.equal(run('save.owned.filter(x=>x==="bookKristall").length'),1);
});
check('custom body settings alter independent geometry dimensions at slider extremes',()=>{
 const profile=(v)=>run('customBodyProfile('+JSON.stringify(v)+')');
 const base=profile({muscle:0,chest:0,hip:0,seat:0});
 for(const [slider,keys] of [['muscle',['shoulder','upperArm','forearm','thigh','calf']],['chest',['chestWidth','chestDepth']],['hip',['pelvis']],['seat',['seatDepth']]]){
  const next=profile({muscle:0,chest:0,hip:0,seat:0,[slider]:100});for(const key of keys)assert.ok(next[key]>base[key],key);
 }
});
check('shared custom geometry responds in preview and animated gameplay poses',()=>{
 for(const pose of ['customPreviewPose()','runnerPose(0,0,0)','runnerPose(.7,.4,0)','runnerPose(.7,0,.42)']){
  const low=run('customAvatarParts('+pose+',{muscle:0,chest:0,hip:0,seat:0})'),high=run('customAvatarParts('+pose+',{muscle:100,chest:100,hip:100,seat:100})');
  for(const [tag,k] of [['chest','d'],['pelvis','w'],['pelvis','d'],['upper-arm','w'],['thigh','w']])assert.ok(high.find(p=>p.tag===tag)[k]>low.find(p=>p.tag===tag)[k],tag);
  for(const tag of ['thigh','calf','upper-arm','forearm']){const length=p=>Math.hypot(...p.a.map((v,i)=>v-p.b[i]));m(length(low.find(p=>p.tag===tag)),length(high.find(p=>p.tag===tag)))}
  for(const p of high){assert.ok(p.w>0&&p.d>0);assert.ok((p.center||p.a.concat(p.b)).every(Number.isFinite))}
 }
});
check('purchase celebration only on successful new purchases',()=>{
 run('save.hearts=500;save.clothes=[];buy("qa-item",100,save.clothes,"QA Unlock","<b>QA</b>")');
 assert.ok(elements.get('purchaseNotice').innerHTML.includes('Freigeschaltet'));
 const prev=elements.get('purchaseNotice').innerHTML;
 assert.equal(run('buy("qa-item",100,save.clothes,"Duplicate")'),false);
 assert.equal(elements.get('purchaseNotice').innerHTML,prev);
 assert.equal(run('save.clothes.filter(x=>x==="qa-item").length'),1);
});
check('Dragos is a purchasable character and uses articulated finite geometry in every phase',()=>{
 assert.equal(run('chars.find(c=>c[0]==="dragos")[1]'),'Dragos');
 for(const [jump,slide] of [[0,0],[.7,0],[.4,0],[.1,0],[0,.8],[0,.42],[0,.05]])for(const t of [0,.15,.4]){
  const parts=run('dragosParts('+t+',runnerPose('+t+','+jump+','+slide+'))');
  assert.equal(parts.filter(p=>p.tag==='foot').length,4);assert.equal(parts.filter(p=>p.kind==='panel').length,6);
  for(const p of parts){const coords=p.kind==='panel'?p.points.flat():p.kind==='rod'?p.a.concat(p.b):p.center;assert.ok(coords.every(Number.isFinite));if(p.kind!=='panel')assert.ok(p.w>0&&p.d>0)}
  assert.ok(run('dragosParts('+t+',runnerPose('+t+','+jump+','+slide+')).filter(p=>p.kind==="panel").every(p=>{const a=dragosTriangleVertices(p.points);return a.length>0&&a.length%18===0&&a.every(Number.isFinite)})'));
 }
});
check('Dragos unfolds wings and lifts his full body during jump; folds membrane and lowers head during glide',()=>{
 const get=(t,j,s)=>run('dragosParts('+t+',runnerPose('+t+','+j+','+s+'))'),standing=get(.2,0,0),air=get(.2,.4,0),glide=get(.2,0,.42);
 const spread=p=>Math.max(...p.filter(x=>x.kind==='panel').flatMap(x=>x.points.map(v=>Math.abs(v[0]))));
 const head=p=>p.find(x=>x.tag==='head').center[1];
 assert.ok(spread(air)>spread(standing)*1.5);assert.ok(spread(glide)<spread(standing)*.7);assert.ok(head(air)>head(standing)+1);assert.ok(head(glide)<head(standing)-.5);
 assert.notDeepEqual(air.filter(p=>p.kind==='panel'),get(.3,.4,0).filter(p=>p.kind==='panel'));
 const mouth=run('dragosEffectPose(.2,runnerPose(.2,0,0)).head');assert.ok(mouth.every(Number.isFinite));
});
check('rounded avatar torso and pelvis have no diagonal seam or pointed protrusion at extremes',()=>{
 for(const value of [0,50,100]){
  const parts=run('customAvatarParts(customPreviewPose(),{chest:'+value+',seat:'+value+'})');
  for(const tag of ['pelvis','chest','waist','upper-torso']){const part=parts.find(p=>p.tag===tag);assert.equal(part.kind,'sphere');assert.ok(part.h>=.39)}
  assert.ok(!parts.some(p=>['front-seam','embroidery'].includes(p.tag)));
 }
});
check('difficulty ramps up, protection opportunities become scarcer and all base speed caps stay identical',()=>{
 run('start()');const early=run('difficultyProfile(40)'),late=run('difficultyProfile(400)');assert.equal(early.level,0);assert.equal(late.level,1);
 let prev=early;
 for(let stage=1;stage<=7;stage++){run('stage='+stage);const d=run('difficultyProfile(500)');assert.ok(d.level>=prev.level);assert.ok(d.powerChance<=prev.powerChance);assert.ok(d.powerCooldown>=prev.powerCooldown);assert.equal(d.cap,stage===7?40:30);prev=d}
});
check('generated runs are beatable using actual inputs without any power-ups: every zone, 4 seeds',()=>{
 const result=run(`(()=>{let wins=0,gates=0,jumps=0,slides=0;const originalRandom=Math.random;try{for(let seed=1;seed<=4;seed++)for(let st=0;st<8;st++){
  let rng=(seed*98765+st*57)>>>0;Math.random=()=>((rng=(Math.imul(rng,1664525)+1013904223)>>>0)/4294967296);start();stage=st;speed=st?25:10;objects=[];nextGroup=1e6;let at=40;
  while(at<730){at=addGroup(at);branch=null}
  objects=objects.filter(o=>o.kind==='ob');
  const target=st===7?740:790;
  while(local<target&&mode==='run'){
   const next=objects.find(o=>!o.done&&o.at>=local-1);
   if(next){if(lane!==next.route)input(Math.sign(next.route-lane),0);
    const mine=objects.find(o=>o.at===next.at&&o.l===next.route),seconds=(next.at-1-local)/speed;
    if(mine?.challenge&&seconds<.37&&seconds>.02&&jump<=0&&slide<=0){if(mine.ob[1]==='jump'){input(0,-1);jumps++}else if(mine.ob[1]==='slide'){input(0,1);slides++}gates++}
   }
   update(.025);
  }
  if(mode==='dead')throw Error('failed zone '+st+' at '+local);wins++;
 }return {wins,gates,jumps,slides}}finally{Math.random=originalRandom}})()`);
 assert.equal(result.wins,32);assert.ok(result.gates>35);assert.ok(result.jumps>0&&result.slides>0);return result;
});
check('jump and slide cannot be refreshed by repeated input before their animation ends',()=>{
 run('start();input(0,1);update(.2)');const sliding=run('slide');run('input(0,1)');assert.equal(run('slide'),sliding);
 run('input(0,-1);update(.2)');const jumping=run('jump');run('input(0,-1)');assert.equal(run('jump'),jumping);
});
check('power spawns maintain progression cooldown and never overlap adjacent obstacles',()=>{
 run('start();stage=7;speed=40;nextGroup=1e6;let qaAt=40;for(let i=0;i<100;i++){qaAt=addGroup(qaAt);branch=null}');
 const powers=run('objects.filter(o=>o.kind==="power")');assert.ok(powers.length>3);
 for(let i=1;i<powers.length;i++)assert.ok(powers[i].at-powers[i-1].at>=40*4.2-.01);
});
check('1.0 graphics presets preserve simulation and dynamically reduce resolution for slow frames',()=>{
 assert.deepEqual(JSON.parse(run('JSON.stringify(normalizeGraphics({quality:"broken",effects:false}))')),{quality:'auto',effects:false});
 run('setGraphicsPrefs({quality:"auto",effects:true});for(let i=0;i<700;i++)observeFrame(42,true)');assert.ok(run('adaptiveFactor')<.9);
 const lo=run('graphicsResolution(1080,2400,3)');run('for(let i=0;i<1200;i++)observeFrame(13,true)');assert.ok(run('graphicsResolution(1080,2400,3)')>lo);
 run('setGraphicsPrefs({quality:"smooth",effects:false})');assert.equal(run('graphicsParticleCount()'),0);assert.ok(run('graphicsDetail()')<1);run('setGraphicsPrefs({quality:"auto",effects:true})');assert.equal(run('adaptiveFactor'),1);
});
check('1.0 lighting covers all environments, bevel normals and weather vertices are finite',()=>{
 assert.deepEqual(Array.from(run('Object.keys(zoneLight).sort()')),Array.from(run('Object.keys(worldArt).sort()')));
 const verts=run('bevelGeometry()');assert.ok(verts.length>=600&&verts.length%18===0&&verts.every(Number.isFinite));
 for(let i=3;i<verts.length;i+=6)m(1,Math.hypot(verts[i],verts[i+1],verts[i+2]));
 for(const type of run('Object.keys(worldArt)')){const a=run('motesVertices(atmosphericMotes("'+type+'",1,450,48))');assert.equal(a.length,48*36);assert.ok(a.every(Number.isFinite))}
});
check('1.0 cloth panels stay above ground and responsive ellipses maintain positive dimensions',()=>{
 for(const pose of ['customPreviewPose()','runnerPose(0,0,0)','runnerPose(.15,.4,0)','runnerPose(.2,0,.42)']){
  const panels=run('heroCapeParts('+pose+',.5,.65,[.6,.2,.2])');
  assert.ok(panels.length>=30);for(const q of panels){assert.ok(q.points.flat().every(Number.isFinite));assert.ok(q.points.every(p=>p[1]>=.15))}
 }
 for(const pitch of [-1.1,0,.8])for(const angle of [0,Math.PI/2,Math.PI]){
   const e=run('projectEllipsoidShape(.6,.4,.7,'+pitch+','+angle+',.3)');assert.ok(e.rx>0&&e.ry>0&&Number.isFinite(e.angle))
 }
});
check('legacy save migration preserves unlocks, record and selection; corrupt values cannot poison the wallet',()=>{
 const old=run('normalizeCrownSave({hearts:1234,best:1900,owned:["princess","dragos"],selected:"dragos",clothes:["cape","robe"],equip:["cape","robe"],custom:{hip:83}},defaults)');
 assert.equal(old.hearts,1234);assert.equal(old.best,1900);assert.equal(old.selected,'dragos');assert.ok(old.owned.includes('dragos')&&old.owned.includes('prince'));assert.equal(old.custom.hip,83);assert.equal(old.stats.furthestZone,2);
 const bad=run('normalizeCrownSave({hearts:"NaN",best:-4,owned:null,selected:"bad",equip:{}},defaults)');assert.equal(bad.hearts,0);assert.equal(bad.best,0);assert.equal(bad.selected,'princess');
});
check('run stats record completed runs only; practice never changes persistent stats',()=>{
 run('start();save.stats={runs:2,meters:180,furthestZone:1};distance=1000;stage=2;die()');
 assert.deepEqual(JSON.parse(run('JSON.stringify(save.stats)')),{runs:3,meters:1180,furthestZone:2});
 run('$("challengeDemo").onclick();die()');assert.equal(run('save.stats.runs'),3);assert.equal(run('page'),'updates');
 assert.equal(run('zoneProgress(7,100)'),100);m(50,run('zoneProgress(3,400)'));
});
check('swipe threshold and direction are unambiguous and outfit types are mutually exclusive',()=>{
 assert.equal(run('gestureDirection(2,2)'),null);assert.deepEqual(Array.from(run('gestureDirection(-28,3)')),[-1,0]);assert.deepEqual(Array.from(run('gestureDirection(3,-30)')),[0,-1]);
 assert.deepEqual(Array.from(run('toggleEquipment(["cape","armor"],"robe")')),['cape','robe']);assert.deepEqual(Array.from(run('toggleEquipment(["cape","robe"],"robe")')),['cape']);
});
check('1.1 Dragon ignites only solid hazards in actual lane; fire progresses without pause',()=>{
 for(const v of [10,25,40]){
 run('start();stage=7;speed='+v+';nextGroup=1e6;objects=[{kind:"ob",at:24,l:1,ob:["Kistenstapel","side"]},{kind:"ob",at:24,l:0,ob:["Kiste","jump"]},{kind:"ob",at:30,l:2,ob:["Abgrund","side","gap"]}];activate("dragon")');
 let ignited=false,full=false,particles=false,finished=false,last=0;
 for(let i=0;i<240;i++){run('update(.025)');assert.equal(run('mode'),'run');assert.ok(run('distance')>last);last=run('distance');if(run('objects.some(o=>o.burn)')){ignited=true;assert.ok(run('objects.filter(o=>o.burn).every(o=>o.l===1&&o.done)'));if(run('objects.some(o=>o.burn&&burnFrame(o).dissolve>.97)'))full=true;if(run('objects.some(o=>o.burn&&burnParticles(o).length>5)'))particles=true;}else if(ignited)finished=true}
 assert.ok(ignited&&full&&particles&&finished);
 }
 run('start();nextGroup=1e6;objects=[{kind:"ob",at:12,l:1,ob:["Abgrund","side","gap"]}];activate("dragon");for(let i=0;i<70;i++)update(.025)');assert.equal(run('mode'),'dead');
});
check('1.1 all seven zone changes preserve distance and run mode, reveal story and finish veil',()=>{
 for(let z=0;z<7;z++){
 run('start();stage='+z+';local=788;distance=788;speed=25;nextGroup=1e6;objects=[];update(.025)');
 assert.ok(run('journeyPreview().alpha')>0);while(run('stage')===z)run('update(.025)');
 assert.equal(run('mode'),'run');assert.equal(run('stage'),z+1);assert.ok(run('local')>=0&&run('local')<1);assert.ok(run('distance')>=800);assert.ok(run('journeyArrival!==null'));assert.ok(run('$("zoneStory").textContent').length>0);
 run('nextGroup=1e6;for(let i=0;i<180;i++)update(.025)');assert.equal(run('journeyArrival'),null);assert.equal(run('mode'),'run');
 }
});
check('1.1 points preserve old records, speed removed from visible UI',()=>{
 run('start();distance=123.8;refreshHud(true)');assert.equal(run('$("meters").textContent'),'123 Punkte');
 const html=fs.readFileSync(__dirname+'/../index.html','utf8');assert.ok(html.includes('v1.1</small>'));assert.ok(!html.includes('id="speed"'));assert.ok(html.includes('0 Punkte'));
});
check('1.2 castle scenes freeze all running state; both gates auto-resume, no duplicate awards',()=>{
 for(const z of [0,5])for(const skin of ['prince','dragos']){
  run('start();stage='+z+';save.selected="'+skin+'";local=799;distance=800*(stage+1)-1;speed=25;nextGroup=1e6;objects=[];active.rose=4;update(.05)');
  assert.equal(run('mode'),'gateScene');assert.equal(run('gateScene.character'),skin);
  const old=run('JSON.stringify([distance,local,sim,runHearts,active.rose,stage,speed])');
  run('for(let i=0;i<370;i++)update(.025);input(1,0)');
  assert.equal(run('JSON.stringify([distance,local,sim,runHearts,active.rose,stage,speed])'),old);assert.equal(run('mode'),'gateScene');
  assert.equal(run('gateScene.cues.has("hero")'),skin!=='dragos');assert.ok(run('gateScene.cues.has("guard")&&gateScene.cues.has("impact")'));
  run('for(let i=0;i<15;i++)update(.025)');assert.equal(run('stage'),z+1);assert.equal(run('mode'),'run');assert.equal(run('gateScene'),null);
 }
});
check('1.2 demo, early skip, and both cinematic timelines are safe',()=>{
 run('menu();save.hearts=722;save.best=360;beginGateScene(true);updateGateScene(2);finishGateScene()');assert.equal(run('mode'),'menu');assert.equal(run('page'),'updates');assert.equal(run('save.hearts'),722);assert.equal(run('save.best'),360);
 run('start();stage=5;local=800;transition();finishGateScene();finishGateScene()');assert.equal(run('stage'),6);assert.equal(run('mode'),'run');
 for(const dragon of [true,false]){const sequence=run('Array.from({length:97},(_,i)=>gateFrames(i/10,'+dragon+'))');assert.ok(sequence.every((f,i)=>f.burn>=0&&f.burn<=1&&(!i||f.burn>=sequence[i-1].burn)));assert.equal(sequence[0].burn,0);assert.equal(sequence[96].burn,1);}
});
check('1.2 king encounters pause the runner, preserve inventory and reach the original destinations',()=>{
 for(const z of [1,6])for(const skin of ['prince','dragos']){
  run('start();stage='+z+';save.selected="'+skin+'";local=799;distance=800*(stage+1)-1;speed=25;nextGroup=1e6;objects=[];active.rose=4;update(.05)');
  assert.equal(run('mode'),'gateScene');assert.equal(run('gateScene.kind'),'king');assert.equal(run('gateScene.finalEncounter'),z===6);
  const old=run('JSON.stringify([distance,local,sim,runHearts,active.rose,stage,speed])');
  run('for(let i=0;i<300;i++)update(.025);input(-1,0)');
  assert.equal(run('JSON.stringify([distance,local,sim,runHearts,active.rose,stage,speed])'),old);
  assert.equal(run('gateScene.cues.has("king-line")'),z===1);assert.equal(run('gateScene.cues.has("king-portal")'),false);
  run("for(let i=0;i<430&&mode==='gateScene';i++)update(.025)");assert.equal(run('stage'),z+1);assert.equal(run('mode'),'run');assert.equal(run('gateScene'),null);
 }
});
check('1.2 king previews, skip, guard restoration and effect stages',()=>{
 run('menu();save.hearts=722;save.best=360;beginGateScene(true,"king");updateGateScene(7.10)');
 assert.equal(run('$("gateSubtitle").textContent'),'Deine Mühen sind belanglos.');
 run('updateGateScene(3.10)');assert.equal(run('$("gateSubtitle").textContent'),'Meine Zeit ist noch nicht gekommen.');
 assert.equal(run('gateScene.cues.has("king-portal")'),false);run('updateGateScene(4.0)');assert.equal(run('gateScene.cues.has("king-portal")'),true);
 run('finishGateScene();finishGateScene()');assert.equal(run('mode'),'menu');assert.equal(run('page'),'updates');assert.equal(run('save.hearts'),722);assert.equal(run('save.best'),360);
 run('beginGateScene(true,"king",true);updateGateScene(4.10)');assert.equal(run('gateScene.finalEncounter'),true);assert.equal(run('gateScene.cues.has("king-line")'),false);run('finishGateScene()');
 run('start();stage=1;local=800;transition();finishGateScene();finishGateScene()');assert.equal(run('stage'),2);
 for(const final of [true,false]){
  const f=run('kingFrame(5.95,'+final+')');assert.equal(f.shield>0,!final);
  const p=run('kingFrame('+(final?11.2:15.5)+','+final+')');assert.equal(p.portal>0,!final);assert.equal(p.stagger>0,final);assert.equal(p.escape>0,final);
  const a=run('kingFrame(.1,'+final+')'),b=run('kingFrame(.9,'+final+')'),c=run('kingFrame(2.8,'+final+')');
  assert.equal(a.rise,0);assert.ok(b.rise>0&&b.rise<1);assert.equal(c.rise,1);assert.equal(c.walk,1);assert.equal(c.charge,0);
 }
});
check('preview starting area is host-gated, starts with zero points, and preserves normal difficulty',()=>{
 const preview=run('unlimitedHearts');assert.equal(run('$("previewStartArea").hidden'),!preview);
 for(let i=0;i<8;i++){
  run('menu();$("startArea").value="'+i+'";$("start").onclick()');
  assert.equal(run('stage'),preview?i:0);assert.equal(run('mode'),'run');
  assert.equal(run('distance'),0);assert.equal(run('local'),0);assert.equal(run('runHearts'),0);
  assert.equal(run('speed'),preview&&i>0?25:10);assert.equal(run('nextGroup'),40);
  assert.equal(run('dimensionTime'),0);assert.equal(run('lane'),1);
  assert.equal(run('$("zone").textContent'),run('zones[stage].name'));
 }
 run('start("dimension")');assert.equal(run('stage'),preview?7:0);assert.equal(run('dimensionTime>0'),preview);
 if(preview){
  run('dimensionTime=.02;nextGroup=1e6;objects=[];update(.05)');
  assert.equal(run('stage'),7);assert.equal(run('dimensionTime'),0);
 }
 for(const v of ['-1','8','999','fake','1.5','']){run('start('+JSON.stringify(v)+')');assert.equal(run('stage'),0)}
 run('start("6");startAbilityDemo("book")');assert.equal(run('stage'),0);assert.ok(run('portalDemo'));
 run('menu();start("4");die();start(runStartArea)');assert.equal(run('stage'),preview?4:0);assert.equal(run('distance'),0);
});
check('1.3 articulated animation uses continuous, bounded joint trajectories',()=>{
 for(const id of ['prince','princess','witch','court']){
  const rows=run('Array.from({length:101},(_,i)=>{const s=cinemaRigSpecs["'+id+'"],a=s.idle*(1-cinemaAction({charge:i/100,release:0}));return cinemaRotatePoint(s.tip,s.pivot,a)})');
  for(let i=1;i<rows.length;i++)assert.ok(Math.hypot(rows[i][0]-rows[i-1][0],rows[i][1]-rows[i-1][1])<.025);
  assert.ok(Math.hypot(rows[0][0]-rows[100][0],rows[0][1]-rows[100][1])>.20);
 }
 for(let i=0;i<100;i++){const steps=run('cinemaStep('+i/60+',1)');assert.ok(steps.every(v=>Number.isFinite(v.x)&&v.lift>=0&&v.lift<=.045));assert.ok(steps.some(v=>v.lift<1e-8));}
 const h=fs.readFileSync(__dirname+'/../index.html','utf8');assert.ok(h.includes('v1.3</small>')&&h.includes('CROWN RUN <small>1.3</small>'));
});
check('1.3 scene acting has distinct anticipation, release, recovery, and speech beats',()=>{
 for(const id of ['prince','princess','witch','court']){
  const a=run('cinemaActorMotion(0,{actionTime:-.48},"'+id+'")'),b=run('cinemaActorMotion(0,{actionTime:0},"'+id+'")'),c=run('cinemaActorMotion(0,{actionTime:1.26},"'+id+'")');
  assert.ok(a.elbow<-.5);assert.equal(b.shoulder,0);assert.equal(b.elbow,0);assert.equal(c.shoulder,1);
 }
 for(const speaker of ['guard','king']){
  assert.equal(run('cinemaSpeech("'+speaker+'",-1)'),0);
  assert.equal(run('cinemaSpeech("'+speaker+'",100)'),0);
  const a=run('Array.from({length:190},(_,i)=>cinemaSpeech("'+speaker+'",i*.04))');
  assert.ok(a.some(v=>v>.7));assert.ok(a.every(v=>v>=0&&v<=1&&Number.isFinite(v)));
 }
 // During the planted half cycle, the world-space foot position is fixed.
 const a=run('cinemaContactStep(.06,3,240,1)[0]'),b=run('cinemaContactStep(.12,3,240,1)[0]');
 assert.ok(Math.abs((b.x+240*.12)-(a.x+240*.06))<.001);assert.equal(a.lift,0);assert.equal(b.lift,0);
});
console.log(JSON.stringify(tests,null,2));if(tests.some(t=>!t.pass))process.exitCode=1;
