const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const events={}, clips=[];
class MockAudio {
  constructor(src){this.src=src;this.currentTime=0;this.paused=true;this.ended=false;this.starts=0;clips.push(this)}
  play(){this.paused=false;this.starts++;return Promise.resolve()}
  pause(){this.paused=true}
}
const toggle={dataset:{audio:'effects'},setAttribute(){},addEventListener(_,cb){this.cb=cb}};
const document={hidden:false,addEventListener(e,cb){events[e]=cb},querySelectorAll(){return [toggle]}};
const context=vm.createContext({window:{},document,Audio:MockAudio,localStorage:{getItem(){return null},setItem(){}}});
vm.runInContext(fs.readFileSync(__dirname+'/../audio.js','utf8'),context);
const audio=context.window.CrownAudio;
audio.play('gateGuard');assert.equal(clips.length,0);
audio.unlock();audio.setMode('gateScene');
const guard=clips.find(a=>a.src.endsWith('/gate-guard.mp3'));
assert.ok(guard);assert.equal(guard.preload,'auto');assert.equal(clips.some(a=>a.src.endsWith('/gate-hero.mp3')),false);
audio.play('gateGuard');assert.equal(guard.starts,1);assert.equal(guard.volume,.92);
guard.currentTime=.85;document.hidden=true;events.visibilitychange();assert.equal(guard.paused,true);
document.hidden=false;events.visibilitychange();assert.equal(guard.starts,2);assert.equal(guard.currentTime,.85);
audio.stopSpeech();assert.equal(guard.paused,true);assert.equal(guard.currentTime,0);
audio.play('gateGuard');toggle.cb();assert.equal(guard.paused,true);audio.play('gateGuard');assert.equal(guard.starts,3);
toggle.cb();audio.play('gateGuard');audio.setMode('run');assert.equal(guard.paused,true);
assert.ok(fs.statSync(__dirname+'/../assets/audio/gate-guard.mp3').size>1000);
audio.setMode('gateScene');const king=clips.find(a=>a.src.endsWith('/king-voice.mp3'));assert.ok(king);audio.play('kingVoice');assert.equal(king.starts,1);assert.equal(king.volume,.92);
king.currentTime=1.2;document.hidden=true;events.visibilitychange();assert.equal(king.paused,true);
document.hidden=false;events.visibilitychange();assert.equal(king.currentTime,1.2);assert.equal(king.starts,2);
audio.stopSpeech();assert.equal(king.paused,true);assert.equal(king.currentTime,0);
assert.ok(fs.statSync(__dirname+'/../assets/audio/king-voice.mp3').size>1000);
console.log('Gate and king audio: unlock, cue, volume, visibility, skip, mute, mode exit, and asset OK.');
