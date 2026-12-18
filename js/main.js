// ---------- loop ----------
gfxApply();
let last=performance.now();
(function loop(now){requestAnimationFrame(loop);const dt=Math.min((now-last)/1000,.05);last=now;t+=dt;lockHint();tpadShow();btimerShow();skipShow();sledShow();
  if(paused){}else if(fin)(fin.ch2?updC2d:updC1d)(dt);else if(intro)updC1a(dt);else if(cut)updCut(dt);else if(playing)update(dt);else{cam.position.set(30+Math.cos(t*.2)*10,2.2,34+Math.sin(t*.2)*10);cam.rotation.set(0,-t*.2+1.2,0);flash.position.copy(cam.position)}
  limbTick();gfxTick(dt);gfxRender()})(last);
