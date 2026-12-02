import {mulberry32,seedFromQuery} from './rng.js';
import {input} from './input.js';
import {createKite,steerKite,stringSegment} from './kite.js';
import {spawnRival,updateRivals} from './rivals.js';
import {findCuts,distanceToSegment} from './cutting.js';
import {createWind,updateWind} from './wind.js';
import {burst,updateParticles,shakeOffset,hitStop} from './particles.js';
import {playSound,toggleMute} from './audio.js';
import {rankings,saveScore} from './scores.js';
import {drawWorld} from './render.js';
import {updateHud,showScreen} from './hud.js';
import {shotSetup,simulateAutopilot} from './shots.js';
import {debugState} from './debug.js';

const canvas=document.querySelector('canvas'),ctx=canvas.getContext('2d');
const STEP=1/60,random=mulberry32(seedFromQuery());
let state,phase='title',accumulator=0,last=performance.now(),elapsed=0,attract=false,shotMode=new URLSearchParams(location.search).get('shot');
function newRun(){state={player:createKite(),rivals:[],wind:createWind(),score:0,lives:3,combo:1,comboTime:99,kitesCut:0,bestCombo:1,flash:0,deathCause:'',cutPop:0,paused:false};for(let i=0;i<3;i++)state.rivals.push(spawnRival(random,i));phase='ready';elapsed=0;}
function setPhase(next){phase=next;state.phase=next;}
function begin(){newRun();setPhase('ready');state.ready=0.65;playSound('start');}
function die(cause){if(phase!=='play')return;state.deathCause=cause;state.lives--;burst(state.player.x,state.player.y,28,'#fff0ce',random,280);playSound('death');state.deathTimer=.85;setPhase('death');if(state.lives<=0)state.overTimer=1.1;}
function gameOver(){playSound('over');state.qualifies=state.score>rankings()[4].score;setPhase('game-over');}
function update(dt){elapsed+=dt;if(shotMode)return;if(state){state.flash=Math.max(0,state.flash-dt*2.3);updateParticles(dt);}if(phase==='title'){
  if(attract){state.player.x=640+Math.sin(elapsed*.7)*185;state.player.y=365+Math.sin(elapsed*.95)*55;for(let i=0;i<state.rivals.length;i++){const r=state.rivals[i];r.x=375+i*135+Math.sin(elapsed+i)*22;r.y=330+Math.cos(elapsed*.8+i)*24;}if(Math.sin(elapsed*1.2)>.985){state.score+=10;state.kitesCut++;state.flash=.2;}}
  return;
}
if(phase==='ready'){state.ready-=dt;if(state.ready<=0)setPhase('play');return;}
if(phase==='clear'){state.clearTimer-=dt;if(state.clearTimer<=0){setPhase('ready');state.ready=.55;}return;}
if(phase==='warning'){state.warningTimer-=dt;state.flash=.18;if(state.warningTimer<=0){const cause=state.warningCause;setPhase('play');die(cause);}return;}
if(phase==='death'){state.deathTimer-=dt;if(state.deathTimer<=0){if(state.lives<=0){state.overTimer-=0;gameOver();}else{state.player=createKite();state.player.invulnerable=1.3;setPhase('play');}}return;}
if(phase==='game-over'||phase==='entry'||phase==='table'||phase==='paused')return;
if(phase!=='play')return;
const gustStarted=updateWind(state.wind,dt,state.score,random);if(gustStarted)playSound('gust',1,random);
steerKite(state.player,{left:input.held('left'),right:input.held('right'),up:input.held('up'),down:input.held('down'),pointer:input.pointer},dt,1280,720,state.wind.gust>0?state.wind.force:0);
updateRivals(state.rivals,state.player,dt,state.wind.level,random);
for(const r of state.rivals){if(!r.alive)continue;const cut=findCuts(state.player,[r]);if(cut){if(cut.above){r.alive=false;state.kitesCut++;state.combo=state.comboTime<3?Math.min(9,state.combo+1):1;state.bestCombo=Math.max(state.combo,state.bestCombo);state.comboTime=0;state.score+=100*state.combo*(state.wind.gust>0?2:1);state.flash=.5;state.cutPop=.55;burst(r.x,r.y,18,r.color,random,260);playSound('cut',state.combo,random);}else if(state.player.invulnerable<=0){state.warningCause='Benangmu dipotong!';state.warningTimer=.28;setPhase('warning');return;}if(phase!=='play')return;}
  if(r.alive&&state.player.invulnerable<=0){const segment=stringSegment(state.player),near=distanceToSegment({x:r.x,y:r.y},segment[0],segment[1])<18&&Math.hypot(r.x-state.player.x,r.y-state.player.y)>55;if(near&&!r.near){state.score+=25;state.cutPop=.3;}r.near=near;}
  if(Math.hypot(r.x-state.player.x,r.y-state.player.y)<25&&state.player.invulnerable<=0){die('Terseret angin!');if(phase!=='play')return;}
}
state.comboTime+=dt;if(state.comboTime>3)state.combo=1;
if(state.kitesCut>0&&state.kitesCut%5===0&&!state.clearPlayed){state.clearPlayed=true;state.clearTimer=.9;playSound('clear');setPhase('clear');return;}else if(state.kitesCut%5!==0)state.clearPlayed=false;
if(state.rivals.filter(r=>r.alive).length<Math.min(2+Math.floor(state.wind.level/2),6)&&random()<dt*(.55+state.wind.level*.08))state.rivals.push(spawnRival(random,state.rivals.length,state.wind.level%3===0));
}
function render(){ctx.save();const shake=shakeOffset(elapsed);ctx.translate(shake.x,shake.y);drawWorld(ctx,state,elapsed);ctx.restore();updateHud(state);if(phase==='title')showScreen('LAYANG','DUEL LANGIT SENJA · ADU LAYANGAN','TEKAN SPASI / KLIK UNTUK MAIN');else if(phase==='ready')showScreen('SIAP?','ANGIN DATANG DARI BARAT','');else if(phase==='clear')showScreen('ANGIN BERUBAH!',`${state.kitesCut} LAYANGAN PUTUS · SKOR ${Math.floor(state.score)}`,'BERTAHAN DI LANGIT SENJA');else if(phase==='warning')showScreen('AWAS!','BENANGMU TERANCAM PUTUS','GERAKKAN LAYANGAN SEKARANG');else if(phase==='death')showScreen(state.deathCause,'LAYANGANMU TERLEPAS','');else if(phase==='paused')showScreen('JEDA','TARIK NAPAS, LALU KEMBALI','TEKAN P UNTUK LANJUT');else if(phase==='entry')showScreen('REKOR BARU',`${Math.floor(state.score)}  ·  ${state.entryName.padEnd(3,'_')}`,'KETIK 3 HURUF · ENTER UNTUK SIMPAN');else if(phase==='table')showScreen('REKOR SENJA',rankings().map((r,i)=>`${i+1}. ${r.name}  ${r.score}`).join('     '),'ENTER UNTUK KEMBALI · R UNTUK MAIN');else if(phase==='game-over')showScreen('LAYANGAN PUTUS',`SKOR AKHIR ${Math.floor(state.score)} · ${state.kitesCut} PUTUS · RANTAI ×${state.bestCombo} · ANGIN ${state.wind.level}`,state.qualifies?'KETIK HURUF UNTUK REKOR · R MAIN LAGI':'TEKAN R / SPASI UNTUK MAIN LAGI');else showScreen('', '', '');if(phase==='title'&&!attract){const rows=rankings();ctx.save();ctx.fillStyle='#fff5db';ctx.textAlign='center';ctx.font='700 18px system-ui';ctx.fillText('REKOR SENJA  ·  '+rows.map(r=>`${r.name} ${r.score}`).join('     '),640,642);ctx.restore();}}
function frame(now){const delta=Math.min(.05,(now-last)/1000);last=now;accumulator+=delta;let stop=hitStop();while(accumulator>=STEP){if(stop<=0)update(STEP);accumulator-=STEP;stop-=STEP;}render();requestAnimationFrame(frame);}
newRun();setPhase('title');attract=true;
if(shotMode){attract=false;simulateAutopilot(state,random);shotSetup(shotMode,state,random);phase=state.phase;}
window.addEventListener('keydown',(event)=>{if(phase==='game-over'&&state.qualifies&&(/^[a-z]$/i.test(event.key)||event.code==='Enter')){state.entryName=/^[a-z]$/i.test(event.key)?event.key.toUpperCase():'';setPhase('entry');return;}if(phase==='entry'){if(/^[a-z]$/i.test(event.key)&&state.entryName.length<3)state.entryName+=event.key.toUpperCase();else if(event.code==='Backspace')state.entryName=state.entryName.slice(0,-1);else if(event.code==='Enter'){saveScore(state.score,state.entryName.padEnd(3,'A'));setPhase('table');}return;}if(phase==='table'&&(event.code==='Enter'||event.code==='Space')){setPhase('title');attract=true;return;}if(event.code==='KeyM')toggleMute();if(event.code==='KeyP'&&phase==='play')setPhase('paused');else if(event.code==='KeyP'&&phase==='paused')setPhase('play');if(event.code==='KeyR'){newRun();setPhase('play');}if(event.code==='Space'||event.code==='Enter'){if(phase==='title'){attract=false;begin();}else if(phase==='game-over'){newRun();setPhase('play');}else if(phase==='paused')setPhase('play');} });
canvas.addEventListener('pointerdown',()=>{if(phase==='title'){attract=false;begin();}else if(phase==='game-over'){newRun();setPhase('play');}});
window.__debugState=()=>debugState({phase,...state});
requestAnimationFrame(frame);
