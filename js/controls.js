// ---------- controls ----------
const lock=()=>{if(isTouch)return;const c=$('c');if(c.requestPointerLock&&document.pointerLockElement!==c)try{const p=c.requestPointerLock();if(p&&p.catch)p.catch(()=>{})}catch(e){}};
function mpDoRetry(){
  if(typeof MP!=='undefined'&&MP.active&&MP.role==='host'){
    MP.currentScene={scene:'play',chap,phase,lvl,pf,gld};
  }
  reset();
  lock();
}
$('go').onclick=()=>{if($('go').textContent===UI.retry){
  if(typeof MP!=='undefined'&&MP.active){
    if(MP.role==='host'){mpSend({type:'retry'});mpDoRetry();}
    else{mpSend({type:'retry-request'});mpDoRetry();}
    return;
  }
  mpDoRetry();return;
}
  $('go').style.display='none';$('mpbtn').style.display='none';$('tut').style.display='none';$('gfx').style.display='none';$('ctl').style.display='none';$('chs').style.display='flex'};
$('c1').onclick=()=>{chap=1;lvl=1;gld=false;menu=false;paused=false;rel=false;relUntil=0;$('pause').style.display='none';$('chs').style.display='none';$('mp').style.display='none';startIntro()};
$('c2').onclick=()=>{chap=2;lvl=1;gld=false;menu=false;paused=false;rel=false;relUntil=0;$('pause').style.display='none';$('chs').style.display='none';$('mp').style.display='none';startC2()};
$('cback').onclick=()=>{$('chs').style.display='none';$('go').style.display='';$('mpbtn').style.display='';$('tut').style.display='';$('gfx').style.display='';$('ctl').style.display=''};
$('oquit').onclick=quit;
function toggleBag(){
  if(!playing||paused||cut||fin||intro||phase===2||air)return;
  bag=!bag;
  beep(bag?300:500,.12,'triangle',.07);
  if(!bag){
    tq.sawMorph=false;
    sus=0;
    setStage(0);
    $('bagtag').style.display='none';
    say('Back on your feet.','#9dff4a',1.6);
    return;
  }
  const d=Math.hypot(P.x-tq.x,P.z-tq.z);
  if(d<tq.vis&&los(tq.x,tq.z,P.x,P.z)){
    tq.sawMorph=true;
    tq.state='chase';
    tq.chaseT=tq.cmax;
    tq.last=[P.x,P.z];
    setLbl(lblR);
    bang();
    say(nm()+' saw you morph! '+(tq.wife?'She':'He')+'’s not fooled!','#ff5470',3);
    beep(150,.35,'sawtooth',.1);
  }else{
    say('You morphed into a present!','#9dff4a',1.6);
  }
}
$('c').onclick=e=>{if(intro||cut||fin)return;if(lk){strike();return}if(!playing||paused)return;if(isTouch){toggleBag();return}if(document.pointerLockElement!==$('c')){lock();return}if(e.button===2)toggleBag()};
$('c').oncontextmenu=e=>{e.preventDefault();if(!isTouch)toggleBag()};
addEventListener('mousemove',e=>{if(!isTouch&&document.pointerLockElement===$('c')&&playing&&!cut){yaw-=e.movementX*.0024;pitch=clamp(pitch-e.movementY*.0022,-1.1,1.1)}});
addEventListener('keydown',e=>{if(e.code==='Escape'||e.key==='Escape'||e.code==='KeyP'){
  if(e.repeat)return;
  const modalOpen=$('mp').style.display==='flex'||$('gfxm').style.display==='flex'||$('tutm').style.display==='flex';
  if(modalOpen||paused||!menu||playing||intro||fin||cut){
    e.preventDefault();
    escKey();
  }
  return;
}if(e.code==='F2'){e.preventDefault();cycleCtl();return}if(e.code==='F3'){e.preventDefault();toggleRT();return}if(e.code==='F4'){e.preventDefault();toggleDebug();return}if(e.code==='Space'&&lk){e.preventDefault();strike();return}if(!e.repeat&&e.code==='KeyB')toggleBag();keys[e.code]=1;if(playing&&!paused&&!cut)autoLock()});
addEventListener('keyup',e=>{keys[e.code]=0});

// ---------- touch controls & adaptive UI ----------
const tj={x:0,y:0,id:null,cx:0,cy:0},tl={id:null,x:0,y:0};let tsp=false;
const ctlText=()=>ctlPref==='auto'?'Controls: Auto ('+(isTouch?'Touch':'PC')+')':ctlPref==='touch'?'Controls: Touch':'Controls: Keyboard & Mouse';
function applyCtl(){
  document.body.classList.toggle('touch',isTouch);
  $('ctl').textContent=ctlText();$('pctl').textContent=ctlText();
  $('tpad').style.display=isTouch?'block':'none';
  const pr=computePixelRatio();
  if(ren.getPixelRatio()!==pr){ren.setPixelRatio(pr);ren.setSize(innerWidth,innerHeight);rtW=Math.max(1,Math.floor(innerWidth*pr));rtH=Math.max(1,Math.floor(innerHeight*pr));sceneRT.dispose();sceneRT=makeSceneRT(rtW,rtH);rtUniforms.tColor.value=sceneRT.texture;rtUniforms.tDepth.value=sceneRT.depthTexture;rtUniforms.uRes.value.set(rtW,rtH)}
  if(isTouch){unlockMouse();$('lockhint').style.display='none';lhv=null}
  else{tj.x=tj.y=0;tj.id=tl.id=null;tsp=false;$('knob').style.transform='translate(0,0)'}}
function cycleCtl(){
  ctlPref=ctlPref==='auto'?'touch':ctlPref==='touch'?'pc':'auto';
  try{localStorage.setItem('wrath.controls',ctlPref)}catch(e){}
  isTouch=ctlPref==='touch'?true:ctlPref==='pc'?false:DEV.touch;applyCtl()}
$('ctl').onclick=$('pctl').onclick=cycleCtl;applyCtl();
if(DEV.hybrid){
  window.addEventListener('touchstart',()=>{if(ctlPref==='auto'&&!isTouch){isTouch=true;applyCtl()}},{passive:true});
  window.addEventListener('mousemove',e=>{if(ctlPref==='auto'&&isTouch&&(e.movementX||e.movementY)){isTouch=false;applyCtl()}},{passive:true});
  window.addEventListener('keydown',()=>{if(ctlPref==='auto'&&isTouch){isTouch=false;applyCtl()}})}
(function(){
  const joy=$('joy'),knob=$('knob'),look=$('look'),bspr=$('bspr'),bbag=$('bbag');
  const setJoy=t=>{const r=joy.getBoundingClientRect(),R=r.width*.38;let dx=t.clientX-tj.cx,dy=t.clientY-tj.cy;const d=Math.hypot(dx,dy);if(d>R){dx=dx/d*R;dy=dy/d*R}tj.x=dx/R;tj.y=dy/R;knob.style.transform='translate('+dx+'px,'+dy+'px)'};
  joy.addEventListener('touchstart',e=>{e.preventDefault();if(tj.id!==null)return;const t=e.changedTouches[0];tj.id=t.identifier;const r=joy.getBoundingClientRect();tj.cx=r.left+r.width/2;tj.cy=r.top+r.height/2;setJoy(t)},{passive:false});
  joy.addEventListener('touchmove',e=>{e.preventDefault();for(const t of e.changedTouches)if(t.identifier===tj.id)setJoy(t)},{passive:false});
  const endJoy=e=>{for(const t of e.changedTouches)if(t.identifier===tj.id){tj.id=null;tj.x=tj.y=0;knob.style.transform='translate(0,0)'}};
  joy.addEventListener('touchend',endJoy);joy.addEventListener('touchcancel',endJoy);
  look.addEventListener('touchstart',e=>{e.preventDefault();if(lk){strike();return}if(tl.id!==null)return;const t=e.changedTouches[0];tl.id=t.identifier;tl.x=t.clientX;tl.y=t.clientY},{passive:false});
  look.addEventListener('touchmove',e=>{e.preventDefault();for(const t of e.changedTouches)if(t.identifier===tl.id){if(playing&&!cut){yaw-=(t.clientX-tl.x)*.0045;pitch=clamp(pitch-(t.clientY-tl.y)*.004,-1.1,1.1)}tl.x=t.clientX;tl.y=t.clientY}},{passive:false});
  const endLook=e=>{for(const t of e.changedTouches)if(t.identifier===tl.id)tl.id=null};
  look.addEventListener('touchend',endLook);look.addEventListener('touchcancel',endLook);
  bspr.addEventListener('touchstart',e=>{e.preventDefault();tsp=true},{passive:false});
  const endSpr=e=>{e.preventDefault();tsp=false};bspr.addEventListener('touchend',endSpr);bspr.addEventListener('touchcancel',endSpr);
  bbag.addEventListener('touchstart',e=>{e.preventDefault();toggleBag()},{passive:false});
  $('bpause').addEventListener('touchstart',e=>{e.preventDefault();pause()},{passive:false})})();

// ---------- main update ----------
function movePlayer(dt){
  yaw+=((keys.ArrowLeft||keys.KeyQ?1:0)-(keys.ArrowRight||keys.KeyE?1:0))*2*dt;
  bagK=clamp(bagK+(bag?1:-1)*dt*3.5,0,1);
  const f=lk?0:clamp((keys.KeyW||keys.ArrowUp?1:0)-(keys.KeyS||keys.ArrowDown?1:0)-tj.y,-1,1),s=lk?0:clamp((keys.KeyD?1:0)-(keys.KeyA?1:0)+tj.x,-1,1);
  const wantS=(keys.ShiftLeft||keys.ShiftRight||tsp)&&!bag&&(f||s)&&!tired;
  stam=clamp(stam+(wantS?-24:14)*dt,0,100);
  if(stam<=0){if(!tired)say('Out of breath!','#ff8a8a',1.8);tired=true}else if(tired&&stam>=30)tired=false;
  $('stam').style.width=stam+'%';$('stam').className=tired?'low':'';
  const sp=bag?2.2:(wantS?7:4.8);
  let dx=-Math.sin(yaw)*f+Math.cos(yaw)*s,dz=-Math.cos(yaw)*f-Math.sin(yaw)*s;const l=Math.hypot(dx,dz);moving=l>0;
  if(l>0){dx=dx/l*sp*dt;dz=dz/l*sp*dt;if(!hit(P.x+dx,P.z,.45))P.x+=dx;if(!hit(P.x,P.z+dz,.45))P.z+=dz}

  // Steady camera (no vertical bobbing or tilt while walking, sprinting, or hopping)
  const bx=Math.sin(yaw),bz=Math.cos(yaw);let cd=3.2*bagK;
  while(cd>0&&hit(P.x+bx*cd,P.z+bz*cd,.35))cd-=.2;
  const camX=P.x+bx*Math.max(cd,0),y=1.7+.9*bagK,camZ=P.z+bz*Math.max(cd,0);
  const camPitch=clamp(pitch-.25*bagK,-1.25,1.1);
  cam.position.set(camX,y,camZ);cam.rotation.set(camPitch,yaw,0);

  const fRightX=Math.cos(yaw)*0.28,fRightZ=-Math.sin(yaw)*0.28;
  const fFwdX=-Math.sin(yaw)*0.15,fFwdZ=-Math.cos(yaw)*0.15;
  const candFX=camX+fRightX+fFwdX,candFZ=camZ+fRightZ+fFwdZ;
  const useHand=!hit(candFX,candFZ,0.28);
  const fx=useHand?candFX:camX,fy=Math.max(0.45,y-0.2),fz=useHand?candFZ:camZ;
  flash.position.set(fx,fy,fz);
  flash.target.position.set(camX-Math.sin(yaw)*7,y+Math.sin(camPitch)*7,camZ-Math.cos(yaw)*7);

  // Smooth, symmetric present hop (no mid-air reset or one-sided tilt)
  const hv=l>0&&bagK>.5;
  if(hv){
    hop+=dt*12;
    bagG.position.y=Math.abs(Math.sin(hop))*.35;
  }else{
    bagG.position.y+=(0-bagG.position.y)*Math.min(1,dt*14);
    if(bagG.position.y<.002){bagG.position.y=0;hop=0}
  }
  bagG.visible=bag||bagK>0.01;
  bagG.position.x=P.x;
  bagG.position.z=P.z;
  bagG.rotation.set(0,-yaw,0);
  bagG.scale.setScalar(Math.max(.001,bagK));
  if(bagK<=.5)$('bagtag').style.display='none';
}

function bang(){const b=$('bang');b.classList.remove('pop');void b.offsetWidth;b.classList.add('pop');beep(720,.08,'square',.13);setTimeout(()=>beep(980,.18,'square',.13),90)}
function setStage(s){
  tq.stage=s;
  tq.icon.visible=s>0;
  if(s>0){tq.icon.material.map=s===2?icoE:icoQ;tq.icon.material.needsUpdate=true}
}
function setSearch(hidden){
  tq.state='search';tq.look=0;
  if(tq.lastTargetId&&tq.sawMorphBy)tq.sawMorphBy.delete(tq.lastTargetId);
  else tq.sawMorph=false;
  tq.lastTargetId=null;
  setLbl(lblN);
  if(hidden)say(nm()+' is confused… '+(tq.wife?'she':'he')+' only sees a present.','#9dff4a',3);
}
function mpCatchClient(clientId,why){
  if(typeof MP==='undefined'||!MP.active||MP.role!=='host'||!playing)return;
  MP.caughtCooldown=MP.caughtCooldown||new Map();
  const now=performance.now();
  if(now-(MP.caughtCooldown.get(clientId)||0)<2500)return;
  MP.caughtCooldown.set(clientId,now);
  const w=why||'';
  for(const c of MP.conns.values())if(c.open)mpRawSend(c,{type:'client-caught',data:{id:clientId,why:w}});
  end(false,w,true);
}
function mpSameFloor(p,entityFl){
  if(phase!==3)return true;
  if(p.pf===undefined||p.pf===null)return true;
  const targetFl=(entityFl!==undefined&&entityFl!==null)?entityFl:pf;
  return Number(p.pf)===Number(targetFl);
}
function updTQ(dt){
  const hostD=Math.hypot(P.x-tq.x,P.z-tq.z),hostLos=los(tq.x,tq.z,P.x,P.z);
  const hostIgnored=!!paused;
  const hostHidden=hostIgnored||(bagK>.7&&!tq.sawMorph);
  const hostVis=!hostHidden&&hostD<tq.vis&&hostLos;
  let d=hostIgnored?1e9:hostD,losOK=hostIgnored?false:hostLos,hidden=hostHidden,vis=hostVis;
  let targetX=P.x,targetZ=P.z,targetMoving=hostIgnored?false:moving,targetId=null;
  if(typeof MP!=='undefined'&&MP.active&&MP.role==='host'){
    tq.sawMorphBy=tq.sawMorphBy||new Set();
    for(const [cid,p] of MP.players){
      if(p.x===undefined||p.z===undefined||p.paused)continue;
      if(!mpSameFloor(p,tq.fl))continue;
      const pd=Math.hypot(p.x-tq.x,p.z-tq.z);
      const pLos=los(tq.x,tq.z,p.x,p.z);
      const wasBag=!!p._wasBag;
      const nowBag=!!p.bag;
      p._wasBag=nowBag;
      if(nowBag&&!wasBag&&pd<tq.vis&&pLos)tq.sawMorphBy.add(cid);
      if(!nowBag)tq.sawMorphBy.delete(cid);
      const pHid=nowBag&&!tq.sawMorphBy.has(cid);
      const pVis=!pHid&&pd<tq.vis&&pLos;
      const pWatch=pHid&&pd<tq.watch&&pLos&&!!p.moving;
      const curWatch=hidden&&d<tq.watch&&losOK&&targetMoving;
      if(!pHid&&pd<1.35){mpCatchClient(cid,'');}
      if((pVis&&(!vis||pd<d))||(!vis&&pWatch&&(!curWatch||pd<d))||(!vis&&!curWatch&&!pHid&&pLos&&pd<d)){
        d=pd;losOK=pLos;hidden=pHid;vis=pVis;
        targetX=p.x;targetZ=p.z;targetMoving=!!p.moving;targetId=cid;
      }
    }
  }
  tq.lastTargetId=targetId;

  if(vis){
    if(tq.state!=='chase'){
      say(tq.sawMorph?nm()+' saw you morph into a present! RUN!':nm()+' spotted you! Run… or press B!','#ff4d6d',2.6);
      beep(180,.3,'sawtooth',.08);
      setLbl(lblR);
      if(phase===1){dog.state='alerted';dog.alT=8;dog.last=[targetX,targetZ];dog.step=null}
    }
    tq.state='chase';tq.chaseT=tq.cmax;tq.last=[targetX,targetZ];
  }else if(tq.state==='chase'){
    if(hidden)setSearch(true);
    else{tq.chaseT-=dt;tq.last=[targetX,targetZ];if(tq.chaseT<=0)setSearch(false)}
  }

  // Suspicion when moving as a present while TQ is watching
  const watching=hidden&&d<tq.watch&&tq.state!=='chase'&&losOK;
  const nearP=d<=4.5;
  sus=clamp(sus+((watching&&targetMoving)?dt:-dt*1.5),0,nearP?2:1.2);
  if(watching&&targetMoving&&sus>0&&(tq.state==='patrol'||tq.state==='search')){tq.state='inspect';tq.stare=0}
  if(tq.state==='inspect'){
    if(nearP&&watching&&targetMoving)tq.stare+=dt;
    else tq.stare=Math.max(0,tq.stare-dt*2);
    if(sus<=0){tq.state='search';tq.last=[targetX,targetZ];tq.look=0;tq.stare=0}
  }
  const stg=sus>=1?2:sus>0?1:0;
  if(stg!==tq.stage){
    if(stg>tq.stage){
      if(stg===1){say(nm()+' is getting suspicious… stop moving!','#ffe14a',2.2);beep(700,.12,'triangle',.08)}
      else{say(nm()+' is about to pounce, freeze!','#ff8a1f',1.5);beep(950,.15,'square',.09)}
    }
    setStage(stg);
  }
  if(sus>=2&&tq.stare>=1){
    sus=0;tq.stare=0;setStage(0);
    if(targetId){tq.sawMorphBy=tq.sawMorphBy||new Set();tq.sawMorphBy.add(targetId);}
    else tq.sawMorph=true;
    tq.state='chase';tq.chaseT=tq.cmax;tq.last=[targetX,targetZ];
    setLbl(lblR);bang();say(nm()+' figured it out! Run!','#ff5470',3);beep(150,.35,'sawtooth',.1);
  }

  // Update present HUD tag
  const bt=$('bagtag');
  bt.style.display=bagK>.5?'block':'none';
  if(tq.sawMorph){
    bt.className='bad';
    bt.textContent='👁️ '+nm()+' saw you morph! Break line of sight!';
  }else if(targetId===null&&stg>0){
    bt.className='bad';
    bt.textContent=stg===1?'❓ '+nm()+' noticed something! STOP MOVING!':'❗ '+nm()+' is coming to check!';
  }else{
    bt.className='';
    bt.textContent='🎁 Present mode: stay still when '+nm()+' is near';
  }

  let tg,sp=0;
  if(tq.state==='chase'){tg=vis?[targetX,targetZ]:tq.last;sp=tq.csp+tq.cgain*got}
  else if(tq.state==='inspect'){tg=[targetX,targetZ];sp=d>3?3.6:0}
  else if(tq.state==='search'){
    tg=tq.last;
    if(Math.hypot(tg[0]-tq.x,tg[1]-tq.z)<1.6){tq.look+=dt;tq.g.rotation.y+=dt*2;if(tq.look>3.2){tq.state='patrol';pickWp()}}
    else sp=3;
  }else{
    tg=tq.wp;sp=2.3;if(Math.hypot(tg[0]-tq.x,tg[1]-tq.z)<1.2)pickWp();
  }
  if(sp>0){
    let p=tg;
    if(!los(tq.x,tq.z,tg[0],tg[1])){tq.pt-=dt;if(tq.pt<=0||!tq.step){tq.pt=.2;const a=cellOf(tq.x,tq.z),b=cellOf(tg[0],tg[1]);tq.step=nextStep(a[0],a[1],b[0],b[1])}p=tq.step||tg}
    const vx=p[0]-tq.x,vz=p[1]-tq.z,l=Math.hypot(vx,vz)||1;
    tq.x+=vx/l*sp*dt;tq.z+=vz/l*sp*dt;
    let da=Math.atan2(vx,vz)-tq.g.rotation.y;da=Math.atan2(Math.sin(da),Math.cos(da));tq.g.rotation.y+=da*Math.min(1,dt*8);
    tq.walk+=dt*sp;
  }
  if(tq.state==='inspect'&&sp===0){
    let fa=Math.atan2(targetX-tq.x,targetZ-tq.z)-tq.g.rotation.y;fa=Math.atan2(Math.sin(fa),Math.cos(fa));tq.g.rotation.y+=fa*Math.min(1,dt*10);
  }
  tq.g.position.set(tq.x,0,tq.z);
  animateBiped(tq,tq.walk,sp,t,tq.wife,false);
  tq.clouds.forEach((c,i)=>{const a=t*1.5+i*.9;c.position.set(.65+Math.cos(a)*.5,1.1+Math.sin(a*1.3)*.4,.9+Math.sin(a)*.5);c.scale.setScalar(1+.3*Math.sin(t*3+i))});
  if(tq.icon.visible){tq.icon.position.y=4.7+Math.sin(t*(tq.stage===2?14:5))*.12;tq.icon.scale.setScalar(1.5+Math.sin(t*10)*.1)}

  // Line of sight only triggers chasing; TQ only kills you when physically touching/reaching you
  const smell=(!hostIgnored&&!hostHidden&&hostD<12)?Math.pow(1-hostD/12,1.3)*(hostLos?1:.45):0;
  stink=clamp(stink+(smell>0?smell*36*dt:-14*dt),0,100);
  $('stink').style.width=stink+'%';$('vig').style.opacity=(stink/100)*.75;
  if(!hostIgnored&&!hostHidden&&hostD<1.35){end(false);return}
  return hostD;
}

function updDetector(d,dt){
  const k=clamp((d-3)/34,0,1),near=1-k;
  nextBeep-=dt;
  if(nextBeep<=0){
    nextBeep=.12+Math.pow(k,1.3)*1.5;
    beep(240+near*540,.05+.05*near,'sine',.012+near*.13)}}

function updItems(dt){
  items.forEach((b,i)=>{if(b.got)return;b.g.rotation.y=t*2+i;b.g.position.y=1+Math.sin(t*3+i)*.15;
    if((phase!==3||b.fl===pf)&&Math.hypot(P.x-b.x,P.z-b.z)<1.5){
      b.got=true;b.g.visible=false;
      got=Math.min(5,got+1);
      $('count').textContent=cnt();
      beep(660,.12,'triangle',.08);setTimeout(()=>beep(880,.15,'triangle',.08),90);
      const popupTxt=got===5
        ?(phase===3?(lvl===2?'Glider ready! Reach the window on the 5th floor!':'All 5 books! Get out through the east door downstairs!'):phase===1?'All 5 keys! Escape through the east gate!':'All 5 socks! Reach the green door!')
        :(phase===3?(lvl===2?'Glider part! '+(5-got)+' more to go. They ran off!':'Library book! '+(5-got)+' more to go. They ran off!'):phase===1?'Key! '+(5-got)+' more to go.':'Sock '+got+'/5 found!');
      const popupCol=got===5?'#4dff6a':'#5ef0ff';
      const popupDur=got===5?4:1.8;
      if(typeof MP!=='undefined'&&MP.active){
        MP.seen.add([phase,lvl,pf,i].join(':'));
        mpSend({type:'collect',data:{phase,lvl,pf,index:i,got,by:MP.name,msg:popupTxt,col:popupCol,dur:popupDur}});
      }
      if(phase===3)scareOff();
      if(got===5){exitOpen=true;exitG.visible=phase!==3||pf===xf();refreshObj();}
      say(popupTxt,popupCol,popupDur);
    }});
  if(exitOpen&&(phase!==3||pf===xf())){exitG.children[1].rotation.y=t*2;if(Math.hypot(P.x-exitP[0],P.z-exitP[1])<1.9){
    if(typeof MP!=='undefined'&&MP.active&&MP.role!=='host'){mpSend({type:'exit-reached',data:{phase,lvl,pf}});return;}
    if(phase===3){if(lvl===2)startGlide();else startDm()}else if(phase===1)toStreet();else{playing=false;twist()}}}}
