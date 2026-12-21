(() => {
  "use strict";
  const $ = id => document.getElementById(id);
  const home = $("homeScreen"), game = $("gameScreen"), canvas = $("gameCanvas");
  const ctx = canvas.getContext("2d");
  const W = 760, H = 500;
  canvas.width = W; canvas.height = H;
  const cfg = window.GAME_DATA;
  let running = false, paused = false, raf = 0, last = 0, spawnClock = 0, fireClock = 0;
  let score = 0, lives = cfg.player.lives, wave = 1, defeated = 0, rapidUntil = 0;
  let player = {x:W/2,y:H-55,w:42,h:42}, bullets=[], enemies=[], eggs=[], stars=[];
  let keys = {}, pointerDown = false, moveDir = 0, soundOn = true, lastShot = 0;
  let best = Number(localStorage.getItem("chickenBlasterBest") || 0);
  $("bestScore").textContent = best;

  function showHome(){ stop(); home.classList.remove("hidden"); game.classList.add("hidden"); $("overlay").classList.add("hidden"); }
  function start(){ home.classList.add("hidden"); game.classList.remove("hidden"); reset(); running=true; paused=false; $("overlay").classList.add("hidden"); last=performance.now(); raf=requestAnimationFrame(loop); }
  function stop(){ running=false; cancelAnimationFrame(raf); }
  function reset(){score=0;lives=cfg.player.lives;wave=1;defeated=0;spawnClock=0;fireClock=0;rapidUntil=0;player.x=W/2;bullets=[];enemies=[];eggs=[];stars=[];updateHud();}
  function updateHud(){$("score").textContent=score;$("lives").textContent=lives;$("wave").textContent=wave;$("levelTop").textContent=wave;}
  function pause(){if(!running)return;paused=true; $("overlayEmoji").textContent="⏸️";$("overlayTitle").textContent="PAUSED";$("overlayText").textContent="Take a breather, pilot."; $("resumeBtn").classList.remove("hidden");$("overlay").classList.remove("hidden");}
  function resume(){if(!running)return;paused=false;$("overlay").classList.add("hidden");last=performance.now();raf=requestAnimationFrame(loop);}
  function gameOver(){running=false;cancelAnimationFrame(raf);if(score>best){best=score;localStorage.setItem("chickenBlasterBest",best);$("bestScore").textContent=best;} $("overlayEmoji").textContent="💥";$("overlayTitle").textContent="MISSION OVER";$("overlayText").textContent=`Final score: ${score} · Best: ${best}`;$("resumeBtn").classList.add("hidden");$("overlay").classList.remove("hidden");}
  function shoot(now){const delay=now<rapidUntil?105:cfg.player.fireDelay;if(now-lastShot<delay)return;lastShot=now;bullets.push({x:player.x,y:player.y-20,vy:-8.8});}
  function spawnEnemy(){const boss=wave%5===0&&defeated===0;const size=boss?62:36;enemies.push({x:35+Math.random()*(W-70),y:-40,size,hp:boss?7:1,maxHp:boss?7:1,v:cfg.enemy.speed+Math.random()*0.8+wave*.045,boss,phase:Math.random()*6});}
  function hit(){lives--;updateHud();if(lives<=0)gameOver();}
  function loop(now){if(!running||paused)return;const dt=Math.min(35,now-last);last=now;update(dt,now);draw();if(running)raf=requestAnimationFrame(loop);}
  function update(dt,now){
    if(keys.ArrowLeft||keys.a||keys.A)player.x-=cfg.player.speed*dt/16.67;
    if(keys.ArrowRight||keys.d||keys.D)player.x+=cfg.player.speed*dt/16.67;
    player.x+=moveDir*cfg.player.speed*dt/16.67;player.x=Math.max(25,Math.min(W-25,player.x));
    if(keys[" "]||pointerDown)shoot(now);
    spawnClock+=dt;if(spawnClock>Math.max(330,cfg.enemy.spawnEvery-wave*18)){spawnClock=0;spawnEnemy();}
    bullets.forEach(b=>b.y+=b.vy*dt/16.67);bullets=bullets.filter(b=>b.y>-20);
    enemies.forEach(e=>{e.y+=e.v*dt/16.67;e.x+=Math.sin(now/550+e.phase)*.7;if(e.y>H+35){e.gone=true;hit();}});
    eggs.forEach(e=>e.y+=e.v*dt/16.67);eggs=eggs.filter(e=>e.y<H+20);
    stars.forEach(s=>s.y+=2.2*dt/16.67);stars=stars.filter(s=>s.y<H+20);
    for(const b of bullets)for(const e of enemies){if(e.gone||b.dead)continue;if(Math.abs(b.x-e.x)<e.size*.48&&Math.abs(b.y-e.y)<e.size*.48){b.dead=true;e.hp--;if(e.hp<=0){e.gone=true;score+=e.boss?150:cfg.enemy.points;defeated++;if(Math.random()<cfg.powerUp.chance)stars.push({x:e.x,y:e.y});if(e.boss)wave=Math.min(cfg.maxLevel,wave+1);else if(defeated>=cfg.levels[Math.min(4,Math.floor((wave-1)/5))].target){wave=Math.min(cfg.maxLevel,wave+1);defeated=0;}}}}
    bullets=bullets.filter(b=>!b.dead);enemies=enemies.filter(e=>!e.gone);
    for(const e of enemies){if(Math.abs(e.x-player.x)<e.size*.55+17&&Math.abs(e.y-player.y)<e.size*.5+16){e.gone=true;hit();}}
    for(const e of eggs){if(Math.abs(e.x-player.x)<13&&Math.abs(e.y-player.y)<18){e.y=H+50;hit();}}
    stars=stars.filter(s=>{if(Math.abs(s.x-player.x)<25&&Math.abs(s.y-player.y)<25){rapidUntil=now+cfg.powerUp.duration;return false;}return true;});
    if(Math.random()<.006&&enemies.length) {const e=enemies[Math.floor(Math.random()*enemies.length)];eggs.push({x:e.x,y:e.y+12,v:3.5});}
    updateHud();
  }
  function draw(){
    const g=ctx.createLinearGradient(0,0,0,H);g.addColorStop(0,"#101c3c");g.addColorStop(1,"#070b1b");ctx.fillStyle=g;ctx.fillRect(0,0,W,H);
    ctx.fillStyle="#ffffff";for(let i=0;i<65;i++){const x=(i*137)%W,y=(i*83+performance.now()*.018)%H;ctx.globalAlpha=.25+(i%4)*.12;ctx.fillRect(x,y,2,2);}ctx.globalAlpha=1;
    ctx.fillStyle="#18345b";ctx.beginPath();ctx.arc(650,80,54,0,Math.PI*2);ctx.fill();ctx.fillStyle="#25547b";ctx.beginPath();ctx.arc(635,67,15,0,Math.PI*2);ctx.fill();
    ctx.font="38px sans-serif";ctx.textAlign="center";ctx.fillText("🚀",player.x,player.y+14);
    bullets.forEach(b=>{ctx.fillStyle="#48efff";ctx.shadowColor="#48efff";ctx.shadowBlur=12;ctx.fillRect(b.x-3,b.y-12,6,18);ctx.shadowBlur=0;});
    enemies.forEach(e=>{ctx.font=`${e.size}px sans-serif`;ctx.fillText(e.boss?"🐓":"🐔",e.x,e.y+e.size*.35);if(e.boss){ctx.fillStyle="#ff4f9a";ctx.fillRect(e.x-32,e.y-e.size*.6,64,5);ctx.fillStyle="#42e8ff";ctx.fillRect(e.x-32,e.y-e.size*.6,64*(e.hp/e.maxHp),5);}});
    eggs.forEach(e=>{ctx.font="17px sans-serif";ctx.fillText("🥚",e.x,e.y);});stars.forEach(s=>{ctx.font="23px sans-serif";ctx.fillText("⭐",s.x,s.y);});
    if(performance.now()<rapidUntil){ctx.fillStyle="#42e8ff";ctx.font="12px Orbitron";ctx.fillText("RAPID FIRE!",W/2,28);}
    ctx.textAlign="left";
  }
  $("playBtn").addEventListener("click",start);$("howBtn").addEventListener("click",()=>$("howPanel").classList.toggle("hidden"));$("closeHow").addEventListener("click",()=>$("howPanel").classList.add("hidden"));
  $("pauseBtn").addEventListener("click",pause);$("resumeBtn").addEventListener("click",resume);$("restartBtn").addEventListener("click",start);$("homeBtn").addEventListener("click",showHome);
  $("soundBtn").addEventListener("click",()=>{soundOn=!soundOn;$("soundBtn").textContent=soundOn?"🔊":"🔇";});
  window.addEventListener("keydown",e=>{keys[e.key]=true;if(["ArrowLeft","ArrowRight"," "].includes(e.key))e.preventDefault();if(e.key==="Escape"&&running){paused?resume():pause();}});
  window.addEventListener("keyup",e=>keys[e.key]=false);
  canvas.addEventListener("pointerdown",e=>{pointerDown=true;canvas.setPointerCapture(e.pointerId);moveToPointer(e);});
  canvas.addEventListener("pointermove",e=>{if(pointerDown)moveToPointer(e);});canvas.addEventListener("pointerup",()=>pointerDown=false);canvas.addEventListener("pointercancel",()=>pointerDown=false);
  function moveToPointer(e){const r=canvas.getBoundingClientRect();player.x=(e.clientX-r.left)/r.width*W;}
  $("leftBtn").addEventListener("pointerdown",()=>moveDir=-1);$("rightBtn").addEventListener("pointerdown",()=>moveDir=1);
  ["leftBtn","rightBtn"].forEach(id=>{[ "pointerup","pointerleave","pointercancel" ].forEach(ev=>$(id).addEventListener(ev,()=>moveDir=0));});
  $("fireBtn").addEventListener("pointerdown",()=>pointerDown=true);["pointerup","pointerleave","pointercancel"].forEach(ev=>$("fireBtn").addEventListener(ev,()=>pointerDown=false));
  showHome();
})();