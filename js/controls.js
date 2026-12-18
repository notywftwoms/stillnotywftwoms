// ---------- touch controls (iPad / phones) ----------
const tj={x:0,y:0};let tsp=false,jid=null,lid=null,tpv=false;
function unlockAudio(){try{ac=ac||new (window.AudioContext||window.webkitAudioContext)();if(ac.state==='suspended')ac.resume()}catch(e){}}
['touchend','pointerup','click','keydown'].forEach(n=>document.addEventListener(n,unlockAudio));
function tpadShow(){if(!isTouch){if(tpv){tpv=false;$('tpad').style.display='none';tsp=false;tj.x=tj.y=0;jid=null;lid=null}return}const v=playing&&!intro&&!fin&&!paused&&!cut;if(v!==tpv){tpv=v;$('tpad').style.display=v?'block':'none';if(!v){tsp=false;tj.x=tj.y=0;jid=null;lid=null;$('knob').style.transform='translate(0,0)'}}}
{
  const joy=$('joy'),knob=$('knob'),look=$('look');let jc=[0,0],lx=0,ly=0;
  const moveJoy=e=>{let dx=e.clientX-jc[0],dy=e.clientY-jc[1];const R=55,l=Math.hypot(dx,dy);if(l>R){dx=dx/l*R;dy=dy/l*R}knob.style.transform='translate('+dx+'px,'+dy+'px)';const nx=dx/R,ny=dy/R;tj.x=Math.abs(nx)<.15?0:nx;tj.y=Math.abs(ny)<.15?0:ny};
  joy.addEventListener('pointerdown',e=>{e.preventDefault();if(lk&&!paused){strike();return}jid=e.pointerId;joy.setPointerCapture(e.pointerId);const r=joy.getBoundingClientRect();jc=[r.left+r.width/2,r.top+r.height/2];moveJoy(e)});
  joy.addEventListener('pointermove',e=>{if(e.pointerId===jid)moveJoy(e)});
  const endJoy=e=>{if(e.pointerId===jid){jid=null;tj.x=tj.y=0;knob.style.transform='translate(0,0)'}};
  joy.addEventListener('pointerup',endJoy);joy.addEventListener('pointercancel',endJoy);
  look.addEventListener('pointerdown',e=>{e.preventDefault();if(lk&&!paused){strike();return}lid=e.pointerId;look.setPointerCapture(e.pointerId);lx=e.clientX;ly=e.clientY});
  look.addEventListener('pointermove',e=>{if(e.pointerId!==lid)return;const dx=e.clientX-lx,dy=e.clientY-ly;lx=e.clientX;ly=e.clientY;if(playing&&!cut&&!paused){yaw-=dx*.006;pitch=clamp(pitch-dy*.006,-1.2,1.2)}});
  const endLook=e=>{if(e.pointerId===lid)lid=null};look.addEventListener('pointerup',endLook);look.addEventListener('pointercancel',endLook);
  const hold=(id,on)=>{const b=$(id);b.addEventListener('pointerdown',e=>{e.preventDefault();b.setPointerCapture(e.pointerId);on(true)});['pointerup','pointercancel'].forEach(n=>b.addEventListener(n,()=>on(false)))};
  hold('bspr',v=>{tsp=v});
  hold('bbag',v=>{if(v&&playing&&!cut&&!paused&&!intro&&!fin)toggleBag()});
  hold('bpause',v=>{if(v)pause()})}
// ---------- adaptive controls: switching ----------
function ctlWord(){return isTouch?'Touch':'PC'}
function ctlLabel(){return UI.controls+': '+(ctlPref==='auto'?'Auto':ctlWord())}
function applyMode(){
  document.body.classList.toggle('touch',isTouch);
  ['ctl','pctl'].forEach(i=>{const b=$(i);if(b)b.textContent=ctlLabel()});
  const v=$('ver');if(v)v.textContent=(isTouch?'Touch controls':'Keyboard & mouse')+(ctlPref==='auto'?' \u00b7 auto':'');
  window.__pr=Math.min(devicePixelRatio,isTouch?1.5:2);
  try{ren.setPixelRatio(phase===3?1:window.__pr);ren.setSize(innerWidth,innerHeight)}catch(e){}
  if(isTouch)unlockMouse();else{tsp=false;tj.x=tj.y=0;jid=null;lid=null}
  lhv=null;tpadShow()}
function setCtl(p){ctlPref=p;try{localStorage.setItem('wrath.controls',p)}catch(e){}isTouch=p==='touch'?true:p==='pc'?false:DEV.touch;applyMode()}
function cycleCtl(){setCtl(ctlPref==='auto'?'touch':ctlPref==='touch'?'pc':'auto');say(ctlLabel(),'#cfe3ff',2.5)}
let lastSw=-1e9,mmv=0;
function autoSwitch(touch){
  if(ctlPref!=='auto'||!DEV.hybrid||isTouch===touch)return;
  const now=performance.now();if(now-lastSw<1500)return;lastSw=now;
  isTouch=touch;applyMode();say(touch?'Switched to touch controls':'Switched to keyboard & mouse','#cfe3ff',2.5)}
document.addEventListener('pointerdown',e=>{if(e.pointerType==='touch')autoSwitch(true);else if(e.pointerType==='mouse')autoSwitch(false)},true);
document.addEventListener('pointermove',e=>{if(e.pointerType==='mouse'&&Math.abs(e.movementX||0)+Math.abs(e.movementY||0)>0){if(++mmv>6)autoSwitch(false)}else if(e.pointerType==='touch')mmv=0},true);
document.addEventListener('keydown',e=>{if(e.code==='F2'){e.preventDefault();setCtl(isTouch?'pc':'touch');say(ctlLabel(),'#cfe3ff',2.5);return}if(e.key&&e.key!=='Unidentified'&&!e.isComposing&&e.code!=='Escape')autoSwitch(false)},true);
$('ctl').onclick=cycleCtl;$('pctl').onclick=cycleCtl;
applyMode();
function lock(){if(isTouch)return;const el=$('c');if(el.requestPointerLock){const p=el.requestPointerLock();if(p&&p.catch)p.catch(()=>{})}}
function retryChapter(){
  const c=chap;gld=false;lvl=1;phase=c===2?3:0;lk=null;cut=null;
  reset();playing=false;$('msg').style.opacity=0;
  if(c===2)startCh2();else{menu=false;startIntro()}}
$('go').onclick=()=>{if(menu)showChapters();else retryChapter()};
$('oquit').onclick=quit;
$('c1').onclick=()=>{chap=1;phase=0;gld=false;menu=false;$('chs').style.display='none';startIntro()};
$('c2').onclick=()=>{$('chs').style.display='none';startCh2()};
$('cback').onclick=showMenu;
function bang(){const b=$('bang');b.classList.remove('pop');void b.offsetWidth;b.classList.add('pop')}
function toggleBag(){
  if(phase===2){say('No presents to hide as out here!','#ff8a8a',1.5);return}
  bag=!bag;beep(bag?300:500,.12,'triangle',.07);
  if(!bag){tq.sawMorph=false;say('Back to normal.','#9dff4a',1.6);return}
  const d=Math.hypot(P.x-tq.x,P.z-tq.z);
  if(d<tq.vis&&los(tq.x,tq.z,P.x,P.z)){tq.sawMorph=true;tq.state='chase';tq.chaseT=tq.cmax;tq.last=[P.x,P.z];setLbl(lblR);bang();say(nm()+' saw you morph! '+(tq.wife?'She':'He')+'’s not fooled!','#ff5470',3);beep(150,.35,'sawtooth',.1)}
  else say('You morphed into a present!','#9dff4a',1.6)}
addEventListener('keydown',e=>{keys[e.code]=1;if(e.code==='Escape'){escKey();return}autoLock();
  if(['ArrowUp','ArrowDown','ArrowLeft','ArrowRight','Space'].includes(e.code))e.preventDefault();
  if(e.code==='KeyB'&&!e.repeat&&playing&&!cut&&!paused)toggleBag();if((e.code==='Space'||e.code==='Enter')&&lk&&!paused&&!e.repeat)strike()});
addEventListener('keyup',e=>keys[e.code]=0);
let drag=false;
$('c').addEventListener('mousedown',()=>{drag=true;if(lk&&!paused)strike();if(playing&&!document.pointerLockElement){gestureTry=true;lock()}});
addEventListener('mouseup',()=>drag=false);
addEventListener('mousemove',e=>{if(playing&&!cut&&(document.pointerLockElement||drag)){yaw-=e.movementX*.0025;pitch=clamp(pitch-e.movementY*.0025,-1.2,1.2)}});

// ---------- TQ AI ----------
function setStage(s){tq.stage=s;tq.icon.visible=s>0;if(s>0){tq.icon.material.map=s===2?icoE:icoQ;tq.icon.material.needsUpdate=true}}
function setSearch(hidden){tq.state='search';tq.look=0;tq.sawMorph=false;setLbl(lblN);
  if(hidden)say(nm()+' is confused… '+(tq.wife?'she':'he')+' only sees a present.','#9dff4a',3)}
function updTQ(dt){
  const d=Math.hypot(P.x-tq.x,P.z-tq.z),hidden=bagK>.7&&!tq.sawMorph;
  const vis=!hidden&&d<tq.vis&&los(tq.x,tq.z,P.x,P.z);
  if(vis){if(tq.state!=='chase'){say(nm()+' spotted you! Run… or press B!','#ff5470',2.6);beep(180,.3,'sawtooth',.08);setLbl(lblR)}
    tq.state='chase';tq.chaseT=tq.cmax;tq.last=[P.x,P.z]}
  else if(tq.state==='chase'){
    if(hidden)setSearch(true);
    else{tq.chaseT-=dt;tq.last=[P.x,P.z];if(tq.chaseT<=0)setSearch(false)}}
  // suspicion: moving as a present while TQ is watching
  const watching=hidden&&d<tq.watch&&tq.state!=='chase'&&los(tq.x,tq.z,P.x,P.z);
  const nearP=d<=4.5;
  sus=clamp(sus+((watching&&moving)?dt:-dt*1.5),0,nearP?2:1.2);
  if(watching&&moving&&sus>0&&(tq.state==='patrol'||tq.state==='search')){tq.state='inspect';tq.stare=0}
  if(tq.state==='inspect'){if(nearP&&watching&&moving)tq.stare+=dt;else tq.stare=Math.max(0,tq.stare-dt*2);if(sus<=0){tq.state='search';tq.last=[P.x,P.z];tq.look=0;tq.stare=0}}
  const stg=sus>=1?2:sus>0?1:0;
  if(stg!==tq.stage){
    if(stg>tq.stage){if(stg===1){say(nm()+' is getting suspicious… stop moving!','#ffe14a',2.2);beep(700,.12,'triangle',.08)}else{say(nm()+' is about to pounce, freeze!','#ff8a1f',1.5);beep(950,.15,'square',.09)}}
    setStage(stg)}
  if(sus>=2&&tq.stare>=1){sus=0;tq.stare=0;setStage(0);tq.sawMorph=true;tq.state='chase';tq.chaseT=tq.cmax;tq.last=[P.x,P.z];setLbl(lblR);bang();say(nm()+' figured it out! Run!','#ff5470',3);beep(150,.35,'sawtooth',.1)}
  let tg,sp=0;
  if(tq.state==='chase'){tg=vis?[P.x,P.z]:tq.last;sp=tq.csp+tq.cgain*got}
  else if(tq.state==='inspect'){tg=[P.x,P.z];sp=d>3?3.6:0}
  else if(tq.state==='search'){tg=tq.last;
    if(Math.hypot(tg[0]-tq.x,tg[1]-tq.z)<1.6){tq.look+=dt;tq.g.rotation.y+=dt*2;if(tq.look>3.2){tq.state='patrol';pickWp()}}else sp=3}
  else{tg=tq.wp;sp=2.3;if(Math.hypot(tg[0]-tq.x,tg[1]-tq.z)<1.2)pickWp()}
  if(sp>0){let p=tg;
    if(!los(tq.x,tq.z,tg[0],tg[1])){tq.pt-=dt;if(tq.pt<=0||!tq.step){tq.pt=.2;const a=cellOf(tq.x,tq.z),b=cellOf(tg[0],tg[1]);tq.step=nextStep(a[0],a[1],b[0],b[1])}p=tq.step||tg}
    const vx=p[0]-tq.x,vz=p[1]-tq.z,l=Math.hypot(vx,vz)||1;
    tq.x+=vx/l*sp*dt;tq.z+=vz/l*sp*dt;
    let da=Math.atan2(vx,vz)-tq.g.rotation.y;da=Math.atan2(Math.sin(da),Math.cos(da));tq.g.rotation.y+=da*Math.min(1,dt*8);
    tq.walk+=dt*sp}
  if(tq.state==='inspect'&&sp===0){let fa=Math.atan2(P.x-tq.x,P.z-tq.z)-tq.g.rotation.y;fa=Math.atan2(Math.sin(fa),Math.cos(fa));tq.g.rotation.y+=fa*Math.min(1,dt*10)}
  tq.g.position.set(tq.x,0,tq.z);
  const sw=sp>0?Math.sin(tq.walk*2.2)*.6:0;tq.legL.rotation.x=sw;tq.legR.rotation.x=-sw;
  tq.armR.rotation.x=-1.35+Math.sin(t*5)*.12;
  if(tq.icon.visible)tq.icon.position.y=4.7+Math.sin(t*(tq.stage===2?14:5))*.12;
  tq.clouds.forEach((c,i)=>{const a=t*1.5+i*.9;c.position.set(.65+Math.cos(a)*.5,1.1+Math.sin(a*1.3)*.4,.9+Math.sin(a)*.5);c.scale.setScalar(1+.3*Math.sin(t*3+i))});
  // stink + catch
  if(!hidden&&d<1.4){end(false);return}
  const rate=(!hidden&&d<8)?(8-d)/8*38:-9;
  stink=clamp(stink+rate*dt,0,100);
  if(stink>=100){end(false);return}
  return d}

// ---------- main update ----------
// TQ detector: beeps faster, louder and higher the closer TQ is
function updDetector(d,dt){
  const k=clamp((d-2)/24,0,1),near=1-k;
  nextBeep-=dt;
  if(nextBeep<=0){nextBeep=.1+Math.pow(k,1.3)*1.5;beep(520+near*620,.07+.05*near,'sine',.015+near*.2)}}
function update(dt){
  if(phase===2&&gld&&air){updAir(dt);return}
  yaw+=((keys.ArrowLeft||keys.KeyQ?1:0)-(keys.ArrowRight||keys.KeyE?1:0))*2*dt;
  bagK=clamp(bagK+(bag?1:-1)*dt*3.5,0,1);
  const f=lk?0:clamp((keys.KeyW||keys.ArrowUp?1:0)-(keys.KeyS||keys.ArrowDown?1:0)-tj.y,-1,1),s=lk?0:clamp((keys.KeyD?1:0)-(keys.KeyA?1:0)+tj.x,-1,1);
  const wantS=(keys.ShiftLeft||keys.ShiftRight||tsp)&&!bag&&(f||s)&&!tired;
  stam=clamp(stam+(wantS?-25:15)*dt,0,100);
  if(stam<=0){if(!tired)say('Out of breath!','#ff8a8a',1.5);tired=true}else if(tired&&stam>=30)tired=false;
  const sp=bag?2.2:(wantS?7.5:5);
  let dx=-Math.sin(yaw)*f+Math.cos(yaw)*s,dz=-Math.cos(yaw)*f-Math.sin(yaw)*s;const l=Math.hypot(dx,dz);moving=l>0;
  if(l>0){dx=dx/l*sp*dt;dz=dz/l*sp*dt;if(!hit(P.x+dx,P.z,.45))P.x+=dx;if(!hit(P.x,P.z+dz,.45))P.z+=dz}
  // camera (third person while a bag)
  const bx=Math.sin(yaw),bz=Math.cos(yaw);let cd=3.2*bagK;
  while(cd>0&&hit(P.x+bx*cd,P.z+bz*cd,.35))cd-=.2;
  cam.position.set(P.x+bx*Math.max(cd,0),1.7+.9*bagK,P.z+bz*Math.max(cd,0));cam.rotation.set(pitch-.25*bagK,yaw,0);
  flash.position.copy(cam.position);
  const hv=l>0&&bagK>.5;hop=hv?hop+dt*12:0;bagG.position.set(P.x,hv?Math.abs(Math.sin(hop))*.35:0,P.z);bagG.scale.setScalar(Math.max(.001,bagK));bagG.rotation.y=-yaw;
  const bt=$('bagtag');bt.style.display=bagK>.5?'block':'none';
  const bm=tq.sawMorph?'bad':'ok';
  if(bt.dataset.m!==bm){bt.dataset.m=bm;bt.className=bm==='bad'?'bad':'';bt.textContent=bm==='bad'?'👁️ '+nm()+' saw you morph! Break line of sight!':'🎁 Present mode: stay still when '+nm()+' is near'}
  const d=phase===2?updTQS(dt):(phase===3&&(tq.fl!==pf||tq.flee))?1e9:updTQ(dt);if(!playing)return;
  let dd=1e9;if(phase&&!(phase===3&&(dog.fl!==pf||dog.flee))){dd=updDog(dt);if(!playing)return}
  let wd=1e9;if(phase===2&&gld){wd=updWifeG(dt);if(!playing)return}
  xmasTick(dt);if(phase===3){schoolTick(dt);if(lvl===2)camsTick(dt)}
  // bottles
  items.forEach((b,i)=>{if(b.got||(phase===3&&b.fl!==pf))return;b.g.rotation.y=t*1.8;b.g.position.y=1+Math.sin(t*2+i)*.15;
    if(Math.hypot(b.x-P.x,b.z-P.z)<1.6){b.got=true;b.g.visible=false;got++;beep(880,.2,'triangle',.08);$('count').textContent=cnt();
      if(got===5){exitOpen=true;refreshObj();exitG.visible=phase!==3||pf===xf();if(phase===3&&lvl!==2)scareOff();say(phase===3?(lvl===2?'All 5 parts found! Head for the window on the top floor.':'All 5 books! Get out through the east door downstairs.'):phase?'All 5 keys! The prison gate is open: run to the east wall!':'All 5 socks found! Run to the green door on the east wall!','#4dff6a',4.5)}else say((phase===3?(lvl===2?'Part ':'Book '):phase?'Key ':'Sock ')+got+' / 5!','#5ef0ff',2)}});
  if(exitOpen&&(phase!==3||pf===xf())){beam.rotation.y=t;if(Math.hypot(exitP[0]-P.x,exitP[1]-P.z)<2.4){phase===3?(lvl===2?startGlide():startDm()):phase?toStreet():twist();return}}
  $('stink').style.width=stink+'%';$('stam').style.width=stam+'%';$('stam').className=tired?'low':'';$('vig').style.opacity=(stink/100*.85).toFixed(2);
  if(stink>60&&Math.random()<.01)say('*cough* The smell is unbearable!','#d8e22a',1.6);
  if(!(phase===3&&(tq.fl!==pf||tq.flee)))updDetector(d,dt);if(phase&&!(phase===3&&(dog.fl!==pf||dog.flee)))updDogPing(dd,dt);if(phase===2)streetTick(dt,gld?Math.min(d,wd):d);
  if(msgT>0){msgT-=dt;if(msgT<=0)$('msg').style.opacity=0}}
