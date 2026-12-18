// ---------- state ----------
const P={x:6,z:6};let yaw=-2.36,pitch=0,bag=false,bagK=0,stink=0,got=0,playing=false,t=0,msgT=0,exitOpen=false;
const keys={};let hop=0,nextBeep=0,sus=0,moving=false,stam=100,tired=false,phase=0,items=bottles,nextBeep2=0,pf=0;
function say(s,col='#fff',d=2.6){const m=$('msg');m.textContent=s;m.style.color=col;m.style.opacity=1;msgT=d}
function pickWp(){let c,r;const pr=phase===1;if(!pr&&Math.random()<.45){[c,r]=cellOf(P.x,P.z)}else{do{c=Math.random()*C|0;r=pr?1+(Math.random()*7|0):Math.random()*R|0}while(M[r][c]!=='.')}tq.wp=ctr(c,r)}
function nm(){return tq.wife?'TQ’s wife':'TQ'}
function setLbl(m){tq.lbl.material.map=tq.wife?(m===lblR?lblWR:lblWN):m;tq.lbl.material.needsUpdate=true}
function mpClearScenes(){
  if(intro)cleanIntro();
  if(fin)cleanEnd();
  if(cut&&cut.k==='c2')cleanC2();
  if(cut&&cut.k==='dm')cleanDm();
  if(cut&&cut.k==='gl')cleanGl();
  cut=null;lk=null;
  $('lock').style.display='none';
  $('ov').style.display='none';
  $('mp').style.display='none';
  $('blk').style.transition='none';$('blk').style.opacity=0;$('blkt').style.opacity=0;
  ['skip','lbt','lbb'].forEach(k=>{const e=$(k);if(e)e.style.display='none'});
  $('cap').style.opacity=0;$('hud').style.display='';
}
function mpEmitScene(sceneName,extra={}){
  if(typeof MP!=='undefined'&&MP.active&&MP.role==='host'){
    MP.currentScene={scene:sceneName,chap,phase,lvl,pf,gld,...extra};
    mpSend({type:'scene-sync',data:MP.currentScene});
  }
}
function reset(){
  if(typeof MP!=='undefined'&&MP.lockDone)MP.lockDone.clear();
  airOff();flash.intensity=1.55;useModel(phase===3&&lvl===2);alarmCd=3;sirenT=0;if(phase===3){FL=lvl===2?FL2:FL1;STAIRS=lvl===2?ST2:ST1}pf=phase===3?1:0;buildWorld(phase);const pr=phase===1,sc=phase===3,sp0=sc?(lvl===2?ctr(10,8):ctr(11,7)):pr?ctr(8,4):phase===2?[10,10]:[6,6];P.x=sp0[0];P.z=sp0[1];yaw=sc?(lvl===2?0:-1.57):pr?0:-2.36;pitch=0;bag=false;bagK=0;stink=0;got=0;exitOpen=false;exitP=sc?(lvl===2?ctr(19,8):ctr(21,7)):pr?ctr(19,8):ctr(13,8);const st=phase===2;exitG.position.set(st?HOME[0]-1.8:exitP[0],0,st?HOME[1]:exitP[1]);exitG.visible=st;exitG.children[0].material.color.setHex(sc&&lvl===2?0xaee4ff:st?0xffd24a:0x4dff6a);exitG.children[0].position.y=sc&&lvl===2?2.4:1.6;exitG.children[0].scale.set(1,sc&&lvl===2?.55:1,1);beam.material.color.setHex(st?0xffd24a:0x4dff6a);beam.scale.y=st?3:1;beam.position.set(st?1.8:0,H*beam.scale.y/2,0);homeLbl.visible=st;items=phase===2?[]:sc?(lvl===2?pparts:pbooks):pr?pkeys:bottles;
  bottles.forEach(b=>{b.got=false;b.g.visible=phase===0});pkeys.forEach(k=>{k.got=false;k.g.visible=pr});pbooks.forEach(b=>{b.got=false;b.g.visible=sc&&lvl!==2&&b.fl===pf});pparts.forEach(b=>{b.got=false;b.g.visible=sc&&lvl===2&&b.fl===pf});
  const ts=sc?(lvl===2?ctr(19,1):ctr(4,12)):phase===2?[6,6]:pr?ctr(19,1):[54,54];tq.x=ts[0];tq.z=ts[1];tq.fl=sc?pf:undefined;tq.arr=0;tq.stalk=15+Math.random()*10;dog.stalk=28+Math.random()*15;dog.fl=sc?1:undefined;dog.arr=0;stairCd=0;stepCd=0;tq.g.visible=true;tq.flee=dog.flee=false;tq.goS=dog.goS=null;tq.rw=dog.rw=null;tq.fz=dog.fz=null;tq.state='patrol';tq.step=null;tq.sawMorph=false;stam=100;tired=false;sus=0;setStage(0);setLbl(lblN);pickWp();const sg=phase>0;dog.g.visible=sg;dog.ring.visible=dog.edge.visible=sg;dog.g.rotation.x=0;if(sg){const ds=phase===3?(lvl===2?ctr(1,15):ctr(17,12)):phase===2?ctr(9,9):ctr(1,15);dog.x=ds[0];dog.z=ds[1];dog.state='patrol';dog.step=null;pickDogWp()}
  menu=false;paused=false;rel=false;relUntil=0;if($('pause'))$('pause').style.display='none';if(tq.sawMorphBy)tq.sawMorphBy.clear();tq.lastTargetId=null;if(typeof MP!=='undefined'&&MP.caughtCooldown)MP.caughtCooldown.clear();$('count').textContent=phase===2?'🏠 Get home!':cnt();$('ov').style.display='none';playing=true;lk=null;$('lock').style.display='none';$('mini').style.display=phase===2?'block':'none';if(phase===2){prepMini();tq.hold=5;setLbl(lblR)}
  say(phase===3?(lvl===2?'Find 5 parts to build a glider. The way down is sealed, and the cameras are watching.':'Find the 5 library books! Footsteps are following you…'):phase===2?'You escaped! Run to the yellow square on your map. TQ is coming!':pr?'Find the 5 keys! The blind dog sniffs out anything inside its orange circle.':'Find the 5 stolen socks!','#5ef0ff',4);if(phase===2&&gld)startAir();refreshObj();if(typeof MP!=='undefined'&&MP.active&&MP.role==='host'){MP.currentScene={scene:'play',chap,phase,lvl,pf,gld};mpSend({type:'scene-sync',data:MP.currentScene});}}
function end(win,why,fromNet){
  if(!playing&&$('ov')&&$('ov').style.display==='flex')return;
  if(typeof MP!=='undefined'&&MP.active&&!fromNet){
    if(MP.role==='host'){
      MP.currentScene={scene:'end-screen',win:!!win,why};
      mpSend({type:'game-event',data:{kind:'end',win:!!win,why}});
    }else{
      playing=false;
      mpSend({type:'player-outcome',data:{win:!!win,why}});
      return;
    }
  }
  if(typeof MP!=='undefined'&&MP.avatars)for(const g of MP.avatars.values())g.visible=false;
  $('go').style.display='';$('mpbtn').style.display='';$('chs').style.display='none';{const v=$('ver');if(v)v.style.display='none'}lk=null;$('tut').style.display='none';$('gfx').style.display='';$('ctl').style.display='none';$('lock').style.display='none';$('mini').style.display='none';
  menu=false;paused=false;rel=false;relUntil=0;if($('pause'))$('pause').style.display='none';for(const k in keys)keys[k]=0;if(typeof tj!=='undefined'){tj.x=0;tj.y=0;tsp=false;}playing=false;if(document.pointerLockElement&&document.exitPointerLock){relUntil=performance.now()+400;try{const pr=document.exitPointerLock();if(pr&&pr.catch)pr.catch(()=>{})}catch(e){}}
  $('ttl').textContent=win?UI.endOf+' '+(why==='ch2'?2:1):(why==='dog'?'The dog got you!':'You felt the wrath of his socks!');
  $('sub').textContent=win?(why==='ch2'?PH.tbc+' The books are back, the glider is hidden under your bed, and your window is locked. But someone out there knows how well you fly.':PH.tbc+' Every stolen sock is back where it belongs, and you made it home safe. But the shape at your window knows where you live. TQ will be back.'):(why==='dog'?(phase===3?'The blind dog tackled you in the '+(lvl===2?'prison corridor':'school hallway')+'.'+PH.orange:phase===2?'The blind dog tackled you in the street.'+PH.orange:'The blind dog sniffed you out and dragged you back to your cell.'+PH.orange):(why==='wifeair'?'TQ’s wife caught you in mid-air. Every turn costs altitude, and she cuts the corner. Plan a straighter line!':why==='wife'?'TQ’s wife caught you on the ground. Land closer to home, and keep moving!':why==='lock'?'You fumbled with the lock and TQ’s socks caught up with you. Strike green faster next time!':phase===3?(lvl===2?'TQ’s wife caught you in the prison.'+PH.bag('she'):'TQ caught you at school.'+PH.bag('he')):phase===2?'TQ caught you before you got home. Keep moving, and watch out for the dog!':'TQ got you. The smell will follow you for weeks. Try again: hide as a present when he gets close.'));if(win)phase=0;
  $('go').textContent=UI.retry;$('xm').style.display='none';$('oquit').style.display='';if($('pause'))$('pause').style.display='none';$('ov').style.zIndex='30';$('ov').style.display='flex';beep(win?660:110,.5,win?'triangle':'sawtooth',.08);}
let cut=null;
function twist(){
  mpEmitScene('twist');
  const c={t:0};cut=c;flash.intensity=0;bag=false;bagK=0;bagG.scale.setScalar(.001);$('msg').style.opacity=0;$('bagtag').style.display='none';bang();
  c.sx=P.x;c.sz=P.z;
  find:for(const a of [0,1.6,-1.6,3.14])for(const dist of [8,6,4]){const x=P.x-Math.sin(yaw+a)*dist,z=P.z-Math.cos(yaw+a)*dist;if(!hit(x,z,.6)&&los(P.x,P.z,x,z)){c.sx=x;c.sz=z;break find}}
  dog.g.visible=true;dog.ring.visible=dog.edge.visible=false;dog.x=c.sx;dog.z=c.sz;dog.g.position.set(dog.x,0,dog.z);
  $('blk').style.transition='none';$('blk').style.opacity=0;$('blkt').style.opacity=0;
  $('blkt').innerHTML='<b>The dog sniffed you out!</b>TQ’s blind dog tracked your scent, pounced, and dragged you into Stinkwood Prison. TQ patrols the top half and the dog sniffs around the bottom half. The dog can’t see you, but it chases anything inside its orange circle at sprint speed.'+objCard('Find all 5 keys and escape through the east gate. Stay out of the dog’s orange circle.')}
function updGate(dt){
  const c=cut;c.t+=dt;const T=c.t,gx=exitP[0]+1.8,gz=exitP[1];
  let da=Math.atan2(-(gx-P.x),-(gz-P.z))-yaw;da=Math.atan2(Math.sin(da),Math.cos(da));yaw+=da*Math.min(1,dt*6);pitch+=(0-pitch)*Math.min(1,dt*4);
  exitG.children[0].position.y=1.6+clamp((T-.3)/.9,0,1)*3.4;
  if(T>=c.s){beep(c.hi?880:640,.18,'square',.1);c.hi=!c.hi;c.s=T+.22}
  const run=clamp((T-1)/1,0,1);
  cam.position.set(P.x+(gx-P.x)*run*.9,1.7+Math.sin(T*18)*.04*run,P.z+(gz-P.z)*run*.9);cam.rotation.set(pitch,yaw,0);flash.position.copy(cam.position);
  $('blk').style.opacity=clamp((T-1.6)/.6,0,1);
  if(!c.cap){c.cap=1;$('blkt').innerHTML='<b>You broke out of prison!</b>The gate swings open and you sprint into the night, but TQ saw you. He is right behind you, running at speed 6, and he never stops. There are no presents to hide as out here, and the blind dog is on patrol.'+objCard('Find your house on the map and get inside. TQ isn’t on the map.')}
  if(T>2.8)$('blkt').style.opacity=1;
  if(T>12){cut=null;exitG.children[0].position.y=1.6;phase=2;$('blkt').style.opacity=0;reset();$('blk').style.transition='opacity 1.4s';$('blk').style.opacity=0}}
function updCut(dt){if(cut.k==='gate'){updGate(dt);return}if(cut.k==='c2'){updC2(dt);return}if(cut.k==='dm'){updDm(dt);return}if(cut.k==='gl'){updGl(dt);return}
  const c=cut;c.t+=dt;const T=c.t,dx=c.sx-P.x,dz=c.sz-P.z;
  let da=Math.atan2(-dx,-dz)-yaw;da=Math.atan2(Math.sin(da),Math.cos(da));yaw+=da*Math.min(1,dt*6);pitch+=(.1-pitch)*Math.min(1,dt*4);
  let f,y=0;const run=T<1.1;
  if(run)f=1-.75*(T/1.1);else{const u=clamp((T-1.1)/.5,0,1);f=.25*(1-u);y=.5+Math.sin(u*Math.PI)*1.1}
  dog.x=P.x+dx*f;dog.z=P.z+dz*f;dog.g.position.set(dog.x,y,dog.z);dog.g.rotation.y=Math.atan2(-dx,-dz);dog.g.rotation.x=run?0:-.7;
  dog.legs.forEach((l,i)=>{l.top.rotation.x=run?Math.sin(T*20+((i===0||i===3)?0:Math.PI))*.9:-1.1;l.low.rotation.x=run?.3:.7});dog.tail.rotation.y=Math.sin(T*25)*.6;
  if(!c.b1&&T>.3){c.b1=1;beep(260,.2,'square',.12)}
  if(!c.b2&&T>1.1){c.b2=1;beep(90,.5,'sawtooth',.16)}
  if(!c.b3&&T>1.55){c.b3=1;beep(55,.5,'sine',.25)}
  const sh=T>1.1?.07*(1-clamp((T-1.6)/.6,0,1)):0;
  cam.position.set(P.x+(Math.random()-.5)*sh,1.7+(Math.random()-.5)*sh,P.z+(Math.random()-.5)*sh);cam.rotation.set(pitch,yaw,(Math.random()-.5)*sh);flash.position.copy(cam.position);
  $('blk').style.opacity=clamp((T-1.35)/.5,0,1);
  if(T>2.1)$('blkt').style.opacity=1;
  if(T>10){cut=null;phase=1;$('blkt').style.opacity=0;reset();$('blk').style.transition='opacity 1.4s';$('blk').style.opacity=0}}
const HOME=[60.15,50];let lk=null;
const homeLbl=new THREE.Sprite(new THREE.SpriteMaterial({map:label('HOME','#ffd24a'),transparent:true,fog:false}));homeLbl.layers.set(1);homeLbl.scale.set(3.2,1.2,1);homeLbl.position.set(1.8,5,0);homeLbl.visible=false;exitG.add(homeLbl);
const mini=$('mini').getContext('2d');let mapC=null;
function prepMini(){mapC=document.createElement('canvas');mapC.width=mapC.height=150;const g=mapC.getContext('2d'),s=150/C;g.fillStyle='#0b1018';g.fillRect(0,0,150,150);for(let r=0;r<R;r++)for(let c=0;c<C;c++){g.fillStyle=M[r][c]==='#'?'#3a4452':'#171e2a';g.fillRect(c*s,r*s,s+.5,s+.5)}}
function drawMini(){
  const s=150/C,k=s/CS,pu=3+Math.sin(t*5)*1.5;mini.drawImage(mapC,0,0);
  mini.fillStyle='#ffd24a';mini.fillRect(HOME[0]*k-pu,HOME[1]*k-pu,pu*2,pu*2);
  mini.strokeStyle='rgba(255,138,31,.85)';mini.lineWidth=1;mini.beginPath();mini.arc(dog.x*k,dog.z*k,SMELL_R*k,0,7);mini.stroke();
  mini.fillStyle='#ff8a1f';mini.beginPath();mini.arc(dog.x*k,dog.z*k,2.5,0,7);mini.fill();
  mini.fillStyle='#fff';mini.strokeStyle='#fff';mini.beginPath();mini.arc(P.x*k,P.z*k,3.5,0,7);mini.fill();
  mini.beginPath();mini.moveTo(P.x*k,P.z*k);mini.lineTo(P.x*k-Math.sin(yaw)*9,P.z*k-Math.cos(yaw)*9);mini.stroke()}
function toStreet(){
  mpEmitScene('gate');
  cut={t:0,k:'gate',s:0,hi:true};flash.intensity=0;bag=false;bagK=0;bagG.scale.setScalar(.001);$('msg').style.opacity=0;$('bagtag').style.display='none';bang();$('blk').style.transition='none';
  beep(880,.2,'square',.12)}
function updTQS(dt){
  const d=Math.hypot(P.x-tq.x,P.z-tq.z);let sp=0;
  if(tq.hold>0){tq.hold-=dt;if(tq.hold<=0)say('TQ is chasing you! RUN!','#ff5470',3)}
  else{sp=6;steer(tq,[P.x,P.z],sp,dt)}
  tq.g.position.set(tq.x,0,tq.z);
  animateBiped(tq,tq.walk,sp,t,false,false);
  tq.clouds.forEach((c,i)=>{const a=t*1.5+i*.9;c.position.set(.65+Math.cos(a)*.5,1.1+Math.sin(a*1.3)*.4,.9+Math.sin(a)*.5);c.scale.setScalar(1+.3*Math.sin(t*3+i))});
  if(tq.icon.visible)setStage(0);
  stink=0;
  if(!paused&&d<1.4&&tq.hold<=0&&!air&&!(lk&&lk.done)){end(false);return}
  return d}
function mpAllLocksDone(){
  if(typeof MP==='undefined'||!MP.active)return true;
  if(!MP.lockDone.has(MP.id))return false;
  for(const id of MP.players.keys()){
    if(!MP.lockDone.has(id))return false;
  }
  return true;
}
function mpFinishGroupLock(){
  say('ALL LOCKS UNLOCKED! The door swings open!','#4dff6a',2.2);
  const b=$('blk');b.style.transition='opacity .9s';b.style.opacity=1;
  setTimeout(()=>{
    lk=null;$('lock').style.display='none';$('mini').style.display='none';
    if(typeof MP==='undefined'||!MP.active||MP.role==='host')(gld?startEnd2:startEnd)();
  },1100);
}
function strike(){
  if(!lk||lk.done||lk.cool>0)return;lk.cool=.25;
  if(Math.abs(lk.pos-lk.zone)<=lk.w/2){
    lk.done=true;beep(880,.25,'triangle',.1);setTimeout(()=>beep(1175,.3,'triangle',.1),150);
    if(typeof MP!=='undefined'&&MP.active){
      MP.lockDone.add(MP.id);
      const total=MP.players.size+1;
      const doneCnt=MP.lockDone.size;
      $('lkh').textContent=`Your lock is open! Waiting for squad (${doneCnt}/${total})…`;
      mpSend({type:'lock-progress',data:{id:MP.id,name:MP.name,done:true}});
      if(MP.role==='host'&&mpAllLocksDone()){
        mpSend({type:'all-locks-done'});
        mpFinishGroupLock();
      }else{
        say(`CLICK! Your lock is open (${doneCnt}/${total})!`,'#4dff6a',2.5);
      }
    }else{
      say('CLICK! The door swings open!','#4dff6a',2);
      const b=$('blk');b.style.transition='opacity .9s';b.style.opacity=1;
      setTimeout(()=>{if(lk&&lk.done){lk=null;$('lock').style.display='none';$('mini').style.display='none';(gld?startEnd2:startEnd)()}},1100);
    }
  }
  else{beep(120,.25,'sawtooth',.12);say('RED! Try again!','#ff4d6d',1.2);lk.pos=0;lk.dir=1;lk.zone=.12+Math.random()*.6}}
function startMyLock(fromSquad){
  if(lk)return;
  const mpOn=typeof MP!=='undefined'&&MP.active;
  lk={pos:0,dir:1,zone:.15+Math.random()*.55,w:.22,left:mpOn?12:8,cool:0};
  $('lkh').textContent='Strike on GREEN to unlock the door! (Space or click)';
  $('lock').style.display='block';
  say(fromSquad?'A teammate reached the door! Pick your lock!':'Strike on GREEN to unlock the door!','#ffd24a',3);
}
function updLock(dt,d){
  lk.cool=Math.max(0,(lk.cool||0)-dt);
  if(lk.done)return;
  lk.left-=dt;
  const mpOn=typeof MP!=='undefined'&&MP.active;
  const v=.8+1.7*(1-clamp(d/36,0,1));lk.pos+=lk.dir*v*dt;
  if(lk.pos>1){lk.pos=1;lk.dir=-1}if(lk.pos<0){lk.pos=0;lk.dir=1}
  $('lkm').style.left=(lk.pos*100)+'%';$('lkz').style.left=((lk.zone-lk.w/2)*100)+'%';$('lkz').style.width=(lk.w*100)+'%';$('lkt').style.width=(clamp(lk.left/(mpOn?12:8),0,1)*100)+'%';
  let da=Math.atan2(-(HOME[0]-P.x),-(HOME[1]-P.z))-yaw;da=Math.atan2(Math.sin(da),Math.cos(da));yaw+=da*Math.min(1,dt*5);
  if(!paused&&lk.left<=0)end(false,'lock')}
function streetTick(dt,d){
  drawMini();
  if(!lk&&Math.hypot(HOME[0]-P.x,HOME[1]-P.z)<3.4){
    startMyLock(false);
    if(typeof MP!=='undefined'&&MP.active)mpSend({type:'start-lock'});
  }
  if(lk)updLock(dt,d)}

// ---------- intro cinematic, menu, pause ----------
const IX=300;let ig=null,doorP=null,pl=null,puffs=[],intro=null,paused=false,menu=true,pauseT=0,chap=1;
const MENU_SUB='Sneak into TQ’s stinky mansion, take back the 5 stolen socks, and escape before his socks get you!';$('sub').textContent=MENU_SUB;
const CAP=[[.3,3.4,'Stinkwood Manor. Midnight.'],[3.5,7.5,'TQ stole every clean sock in town. You’re here to steal them back.'],[7.6,9,'Uh-oh. The front door creaks open…'],[9.2,11.4,'TQ’s on patrol! Quick: morph into a present!'],[11.6,13.2,'TQ: “Sniff… sniff… Hmm. A present? Lovely.”'],[13.4,16.6,'He carries you right inside. Perfect.']];
const KF=[[0,[0,9,56],[0,6,0]],[3,[2,4.5,42],[0,5,0]],[6,[6,2.2,30],[0,2,14]],[8,[7,2.4,24],[0,2.4,6]],[9.6,[8,1.6,23],[2.4,1.2,17.5]],[12,[6,2.4,22],[2.2,1.6,16.5]],[14.5,[4,3,14],[0,2,7]],[17,[1,3,10],[0,2.2,0]],[40,[1,3,10],[0,2.2,0]]];

function buildIntro(){
  ig=new THREE.Group();ig.position.set(IX,0,0);scene.add(ig);cam.far=200;cam.updateProjectionMatrix();
  const mt=(c,e,r=.85,m=.05)=>enhancePBR(new THREE.MeshStandardMaterial({color:c,emissive:e||0,roughness:r,metalness:m}),{bump:.014});
  const add=(geo,m,x,y,z,p)=>{const o=new THREE.Mesh(geo,m);o.position.set(x,y,z);o.castShadow=true;o.receiveShadow=true;(p||ig).add(o);return o};
  add(new THREE.PlaneGeometry(220,220),mt(0x16241a,0,.4,.1),0,0,0).rotation.x=-Math.PI/2;
  add(new THREE.PlaneGeometry(3.4,44),mt(0x3a3a46,0,.35,.1),0,.02,22).rotation.x=-Math.PI/2;
  add(new THREE.BoxGeometry(26,11,8),mt(0x3b2a52),0,5.5,-4);add(new THREE.BoxGeometry(8,17,8),mt(0x44305e),-9,8.5,-4);
  add(new THREE.ConeGeometry(6,5,4),mt(0x1c1226),-9,19.5,-4).rotation.y=Math.PI/4;add(new THREE.ConeGeometry(19,5,4),mt(0x1c1226),0,13.5,-4).rotation.y=Math.PI/4;
  const wl=new THREE.MeshStandardMaterial({color:0xffd070,emissive:0xffa020,emissiveIntensity:1.1}),wd=new THREE.MeshStandardMaterial({color:0x2a2438});
  [[-9,5,1],[-9,10,0],[-9,14,1],[-3.8,6,1],[4,6,0],[8.5,6,1],[11.5,6,0]].forEach(([x,y,l])=>add(new THREE.PlaneGeometry(1.6,2.4),l?wl:wd,x,y,.03));
  add(new THREE.BoxGeometry(3,4.8,.2),mt(0x050308),0,2.4,.02);add(new THREE.BoxGeometry(6,.3,2.4),mt(0x555560),0,.15,1.4);
  doorP=new THREE.Group();doorP.position.set(-1.4,0,.15);ig.add(doorP);
  add(new THREE.BoxGeometry(2.8,4.6,.25),mt(0x6a1a24,0,.45),1.4,2.3,0,doorP);add(new THREE.SphereGeometry(.14,8,8),mt(0xffd24a,0x553300,.2,.85),2.4,2.3,.2,doorP);
  [[-12,10],[-16,20],[-11,28],[12,12],[16,22],[11,30],[-22,6],[22,8]].forEach(([x,z])=>{add(new THREE.CylinderGeometry(.35,.45,3,8),mt(0x3a2a1a),x,1.5,z);add(new THREE.ConeGeometry(2.4,6,8),mt(0x143020),x,5.5,z)});
  for(let x=-24;x<=24;x+=2){if(Math.abs(x)<3)continue;add(new THREE.BoxGeometry(.25,2,.25),mt(0x222230),x,1,34)}
  add(new THREE.BoxGeometry(21,.15,.15),mt(0x222230),-13.5,1.5,34);add(new THREE.BoxGeometry(21,.15,.15),mt(0x222230),13.5,1.5,34);
  add(new THREE.CylinderGeometry(.55,.5,1.1,12),mt(0x556070),3.2,.55,17);add(new THREE.CylinderGeometry(.6,.6,.12,12),mt(0x667080),3.2,1.15,17);
  add(new THREE.SphereGeometry(.35,8,8),mt(0x0d0d14),4.2,.3,17.7);add(new THREE.SphereGeometry(.3,8,8),mt(0x0d0d14),4.7,.25,17.1);
  const moon=add(new THREE.SphereGeometry(4,16,12),new THREE.MeshBasicMaterial({color:0xe8f0ff,fog:false}),-30,34,-70);moon.castShadow=false;
  const gs=new THREE.Sprite(new THREE.SpriteMaterial({map:glowT,blending:THREE.AdditiveBlending,transparent:true,depthWrite:false,fog:false}));gs.scale.set(26,26,1);gs.position.copy(moon.position);ig.add(gs);
  const sp=new Float32Array(600);for(let i=0;i<200;i++){sp[i*3]=(Math.random()-.5)*200;sp[i*3+1]=14+Math.random()*50;sp[i*3+2]=-30-Math.random()*50}
  const sg=new THREE.BufferGeometry();sg.setAttribute('position',new THREE.BufferAttribute(sp,3));ig.add(new THREE.Points(sg,new THREE.PointsMaterial({color:0xffffff,size:.9,fog:false,depthWrite:false})));
  const ml=new THREE.PointLight(0x7f9cff,.95,120);ml.position.set(-20,30,10);ml.userData.allowShadow=true;ml.castShadow=gfx.shadowSize>0;ml.shadow.bias=-0.0003;ml.shadow.normalBias=0.05;ig.add(ml);
  const dl=new THREE.PointLight(0xffa060,1.2,22);dl.position.set(0,4.5,4);ig.add(dl);

  // ---------- 3. Player Character ----------
  pl=new THREE.Group();pl.visible=false;pl.scale.setScalar(.95);ig.add(pl);
  [-1,1].forEach(s=>{
    const hip=new THREE.Group();hip.position.set(s*.16,.6,0);pl.add(hip);
    add(new THREE.BoxGeometry(.2,.32,.2),mt(0x23344a),0,-.16,0,hip);
    const knee=new THREE.Group();knee.position.set(0,-.32,0);hip.add(knee);
    add(new THREE.BoxGeometry(.18,.26,.18),mt(0x1b2738),0,-.13,0,knee);
    add(new THREE.BoxGeometry(.2,.1,.28),mt(0x111115),0,-.26,.04,knee);
    if(s<0){pl.hipL=hip;pl.kneeL=knee}else{pl.hipR=hip;pl.kneeR=knee}
  });
  const pTorso=new THREE.Group();pTorso.position.set(0,.6,0);pl.add(pTorso);pl.torso=pTorso;
  add(new THREE.CylinderGeometry(.32,.4,1,10),mt(0x2aa6a0),0,.5,0,pTorso);
  add(new THREE.BoxGeometry(.45,.6,.25),mt(0x333333),0,.55,-.36,pTorso);
  [-1,1].forEach(s=>{
    const sh=new THREE.Group();sh.position.set(s*.4,.9,0);pTorso.add(sh);
    add(new THREE.BoxGeometry(.16,.34,.16),mt(0x2aa6a0),0,-.17,0,sh);
    const el=new THREE.Group();el.position.set(0,-.34,0);sh.add(el);
    add(new THREE.BoxGeometry(.14,.3,.14),mt(0xf0c8a0),0,-.15,0,el);
    if(s<0){pl.shoulderL=sh;pl.elbowL=el}else{pl.shoulderR=sh;pl.elbowR=el}
  });
  add(new THREE.SphereGeometry(.28,12,10),mt(0xf0c8a0),0,1.2,0,pTorso);
  add(new THREE.SphereGeometry(.31,12,8,0,Math.PI*2,0,Math.PI/2),mt(0xe8453c),0,1.26,0,pTorso);
  [-1,1].forEach(s=>add(new THREE.SphereGeometry(.04,6,6),mt(0x000000),s*.1,1.22,.26,pTorso));

  for(let i=0;i<8;i++){const p=new THREE.Mesh(new THREE.SphereGeometry(.45,8,8),new THREE.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:0,fog:false,depthWrite:false}));p.visible=false;p.userData.a=i/8*6.28;ig.add(p);puffs.push(p)}}

function animatePlayer(walkPhase,speed,time,gliding){
  const mv=clamp(speed/2.0,0,1);
  if(gliding){
    pl.hipL.rotation.x=.32+Math.sin(time*3)*.08;pl.kneeL.rotation.x=-.45;
    pl.hipR.rotation.x=.32-Math.sin(time*3)*.08;pl.kneeR.rotation.x=-.45;
    pl.shoulderL.rotation.x=-1.15;pl.shoulderL.rotation.z=-.35;pl.elbowL.rotation.x=-.4;
    pl.shoulderR.rotation.x=-1.15;pl.shoulderR.rotation.z=.35;pl.elbowR.rotation.x=-.4;
    return;
  }
  const s=Math.sin(walkPhase),c=Math.cos(walkPhase);
  pl.hipL.rotation.x=s*.65*mv;pl.hipR.rotation.x=-s*.65*mv;
  pl.kneeL.rotation.x=-Math.max(0,-c)*.75*mv;pl.kneeR.rotation.x=-Math.max(0,c)*.75*mv;
  pl.shoulderL.rotation.x=-s*.55*mv;pl.shoulderL.rotation.z=0;pl.elbowL.rotation.x=-.15-Math.max(0,s)*.3*mv;
  pl.shoulderR.rotation.x=s*.55*mv;pl.shoulderR.rotation.z=0;pl.elbowR.rotation.x=-.15-Math.max(0,-s)*.3*mv;
  pl.torso.position.y=.6+Math.abs(s)*.05*mv;
}

function startIntro(){
  mpEmitScene('intro');
  if(!ig)buildIntro();
  ig.visible=true;intro={t:0};playing=false;unlockMouse();
  $('ov').style.display='none';$('hud').style.display='none';$('skip').style.display='block';$('lbt').style.display=$('lbb').style.display='block';$('cap').style.opacity=0;
  scene.background.setHex(0x070b18);scene.fog.color.setHex(0x070b18);scene.fog.density=.012;amb.color.setHex(0x4a5a90);amb.intensity=.75;
  flash.intensity=0;rtUniforms.uFloorReflect.value=0.18;rtUniforms.uFogColor.value.setHex(0x070b18);rtUniforms.uFogDensity.value=.012;
  doorP.rotation.y=0;bagG.scale.setScalar(.001);$('blk').style.transition='none';$('blk').style.opacity=0}
function cleanIntro(){
  intro=null;if(ig)ig.visible=false;if(pl)pl.visible=false;if(doorP)doorP.rotation.y=0;$('blkt').style.opacity=0;
  bagG.scale.setScalar(.001);bagG.rotation.set(0,0,0);tq.g.visible=true;tq.g.rotation.set(0,0,0);
  ['skip','lbt','lbb'].forEach(k=>$(k).style.display='none');$('cap').style.opacity=0;$('hud').style.display=''}
function endIntro(){cleanIntro();reset();lock();requestAnimationFrame(()=>requestAnimationFrame(()=>{$('blk').style.transition='opacity 1.2s';$('blk').style.opacity=0}))}
function updIntro(dt){
  const c=intro;c.t+=dt;const T=c.t;
  let i=0;while(i<KF.length-2&&T>KF[i+1][0])i++;
  const a=KF[i],b=KF[i+1],u=clamp((T-a[0])/(b[0]-a[0]),0,1),e=u*u*(3-2*u),L=(p,q)=>p.map((v,j)=>v+(q[j]-v)*e);
  const cp=L(a[1],b[1]),lp=L(a[2],b[2]);
  cam.position.set(IX+cp[0],cp[1],cp[2]);cam.lookAt(IX+lp[0],lp[1],lp[2]);flash.position.copy(cam.position);
  let px=0,pz;if(T<7.8)pz=42-(T-1.8)*(25/6);else{const k=clamp((T-7.8)/1.2,0,1);pz=17+.4*k;px=2.2*k}
  pl.visible=T>1.8&&T<9.2;pl.position.set(px,0,pz);pl.rotation.y=T<7.8?Math.PI:Math.PI/2;
  animatePlayer(T*9,T<9?4:0,T,false);
  let tx=0,tz=1.2,tr=0,tw=false;
  if(T>=8.4&&T<11.6){const k=(T-8.4)/3.2;tx=2*k;tz=1.5+14.4*k;tw=true}
  else if(T>=11.6&&T<13){tx=2;tz=15.9}
  else if(T>=13){const k=clamp((T-13)/3.3,0,1);tx=2-2*k;tz=15.9-14.7*k;tr=Math.PI;tw=true}
  tq.g.visible=T>=8.2&&T<16.4;tq.g.position.set(IX+tx,0,tz);tq.g.rotation.set(T>11.6&&T<12.8?.3*Math.sin((T-11.6)/1.2*Math.PI):0,tr,0);
  tq.walk+=dt*(tw?4.5:0);
  animateBiped(tq,tq.walk,tw?4.5:0,T,false,false);
  tq.clouds.forEach((cl,j)=>{const an=T*1.5+j*.9;cl.position.set(.65+Math.cos(an)*.5,1.1+Math.sin(an*1.3)*.4,.9+Math.sin(an)*.5);cl.scale.setScalar(1+.3*Math.sin(T*3+j))});
  const dop=T<12?clamp((T-7.6)/.7,0,1):1-clamp((T-16.2)/.7,0,1);doorP.rotation.y=-1.6*dop;
  const pt=T-9.2;puffs.forEach(p=>{const on=pt>0&&pt<.9;p.visible=on;if(on){const r=.3+pt*2.4;p.position.set(2.2+Math.cos(p.userData.a)*r,.9+Math.sin(p.userData.a*2)*.3+pt*.6,17.4+Math.sin(p.userData.a)*r);p.scale.setScalar(.6+pt*1.8);p.material.opacity=.7*(1-pt/.9)}});
  if(!c.m&&T>=9.2){c.m=1;beep(500,.15,'triangle',.08);beep(300,.3,'sine',.08)}
  const bk=clamp((T-9.2)/.4,0,1);let bx=2.2,by=0,bz=17.4,bs=bk;
  if(T>=12.4){const k=clamp((T-12.4)/.6,0,1),hx=tx+Math.sin(tr)*.9,hz=tz+Math.cos(tr)*.9;bx+=(hx-bx)*k;bz+=(hz-bz)*k;by=(1.1+Math.sin(T*8)*.05)*k;bs=bk*(1-.2*k)}
  if(T>16.4)bs=0;
  bagG.visible=bs>0.002;bagG.position.set(IX+bx,by,bz);bagG.scale.setScalar(Math.max(.001,bs));bagG.rotation.z=T>=12.4?Math.sin(T*6)*.15:0;
  const cn=CAP.find(x=>T>=x[0]&&T<x[1]),cap=$('cap');
  if(cn){if(cap.textContent!==cn[2])cap.textContent=cn[2];cap.style.opacity=1}else cap.style.opacity=0;
  $('blk').style.opacity=clamp((T-16.9)/.9,0,1);
  if(T>=17.6&&!c.card){c.card=1;$('blkt').innerHTML='<b>'+chN(1)+'</b>TQ stole every clean sock in town.'+objCard('Find the 5 stolen socks, then reach the green door. Don’t get caught.')}
  if(T>=18.2)$('blkt').style.opacity=1;
  if(T>24.5)endIntro()}
function showMenu(){menu=true;$('ov').style.zIndex='18';$('ttl').textContent=UI.title;$('sub').textContent=MENU_SUB;$('go').textContent=UI.play;$('mpbtn').style.display='';$('oquit').style.display='none';$('xm').style.display='';$('go').style.display='';$('tut').style.display='';$('gfx').style.display='';$('ctl').style.display='';$('chs').style.display='none';if(typeof MP!=='undefined'&&MP.avatars)for(const g of MP.avatars.values())g.visible=false;const v=$('ver');if(v)v.style.display='';$('ov').style.display='flex'}

function pause(){
  if(paused||!(playing||intro||fin||cut)||$('ov').style.display==='flex')return;
  menu=false;
  paused=true;
  pauseT=performance.now();
  for(const k in keys)keys[k]=0;
  if(typeof tj!=='undefined'){tj.x=0;tj.y=0;tsp=false;}
  const pEl=$('pause');
  if(pEl)pEl.style.display='flex';
  if(document.pointerLockElement&&document.exitPointerLock){
    relUntil=performance.now()+400;
    try{const pr=document.exitPointerLock();if(pr&&pr.catch)pr.catch(()=>{})}catch(e){}
  }
}
function resume(){paused=false;rel=false;relUntil=0;$('pause').style.display='none';closeGfx();closeTut();if(playing&&!intro&&!fin&&!cut)lock()}
function openTut(){$('tutm').style.display='flex'}
function closeTut(){$('tutm').style.display='none'}
function escKey(){
  if($('mp').style.display==='flex'){$('mp').style.display='none';return}
  if($('gfxm').style.display==='flex'){closeGfx();return}
  if($('tutm').style.display==='flex'){closeTut();return}
  if(paused){
    if(performance.now()-pauseT>350)resume();
  }else{
    pause();
  }
}
function quit(){
  paused=false;$('pause').style.display='none';closeGfx();if(intro)cleanIntro();if(fin)cleanEnd();
  if(cut&&cut.k==='c2')cleanC2();if(cut&&cut.k==='dm')cleanDm();if(cut&&cut.k==='gl')cleanGl();cut=null;lk=null;phase=0;reset();playing=false;$('skip').style.display='none';
  $('msg').style.opacity=0;$('bang').classList.remove('pop');$('blk').style.transition='none';$('blk').style.opacity=0;$('blkt').style.opacity=0;showMenu()}
$('tut').onclick=openTut;$('ptut').onclick=openTut;$('tclose').onclick=closeTut;$('pres').onclick=resume;$('pquit').onclick=quit;
$('skip').onclick=()=>{if(paused)return;if(fin)(fin.ch2?endEnd2:endEnd)();else if(cut&&cut.k==='c2')endC2();else if(cut&&cut.k==='dm')endDm();else if(cut&&cut.k==='gl')endGl();else if(intro){$('blk').style.transition='none';$('blk').style.opacity=1;endIntro()}};
let rel=false,relUntil=0,lockT=-9999,gestureTry=false,lockFail=false;
function autoLock(){if(playing&&!paused&&!cut&&!document.pointerLockElement&&performance.now()-lockT>1000){lockT=performance.now();gestureTry=true;lock()}}
function unlockMouse(){if(document.pointerLockElement&&document.exitPointerLock){relUntil=performance.now()+400;try{const pr=document.exitPointerLock();if(pr&&pr.catch)pr.catch(()=>{})}catch(e){}}}
document.addEventListener('pointerlockchange',()=>{
  if(document.pointerLockElement){
    rel=false;relUntil=0;
    if(paused&&document.exitPointerLock){
      relUntil=performance.now()+400;
      try{const pr=document.exitPointerLock();if(pr&&pr.catch)pr.catch(()=>{})}catch(e){}
    }
    return;
  }
  const suppress=rel||performance.now()<relUntil;
  rel=false;relUntil=0;
  if(!suppress&&!paused)pause();
});
document.addEventListener('pointerlockerror',()=>{if(gestureTry)lockFail=true;gestureTry=false});
let lhv=null;function lockHint(){if(typeof isTouch!=='undefined'&&isTouch)return;const v=playing&&!paused&&!cut&&!document.pointerLockElement&&!lockFail;if(v!==lhv){lhv=v;$('lockhint').style.display=v?'block':'none'}}

// ---------- chapter 2: school logic ----------
let stairCd=0,stepCd=0,alarmCd=0,sirenT=0;
function refreshObj(){
  let o='';
  if(phase===0)o=exitOpen?'Reach the green door':'Find the 5 stolen socks';
  else if(phase===1)o=exitOpen?'Escape through the east gate':'Find the 5 keys';
  else if(phase===2)o=gld?(air?'Glide toward your house':'Run home and unlock the door'):'Get home and unlock the door';
  else if(phase===3)o=lvl===2?(exitOpen?'Reach the window on the top floor':'Find 5 glider parts'):(exitOpen?'Get out through the east door downstairs':'Find the 5 library books');
  const e=$('objt');if(e)e.textContent=o?UI.objective+': '+o:''}
function xf(){return lvl===2?1:0}
function cnt(){return (phase===3?(lvl===2?'\ud83e\uddf0 ':'\ud83d\udcda '):phase?'\ud83d\udddd\ufe0f ':'\ud83e\udde6 ')+got+' / 5'+(phase===3?(lvl===2?(pf?'  \u00b7 5F':'  \u00b7 4F'):(pf?'  \u00b7 2F':'  \u00b7 1F')):'')}
function arrive(e,s,chase){
  const a=ctr(s[2],s[3]);e.x=a[0];e.z=a[1];e.fl=pf;e.step=null;e.pt=0;e.arr=0;e.g.position.set(e.x,0,e.z);
  if(e===tq){if(chase){tq.state='chase';tq.chaseT=tq.cmax;tq.last=[P.x,P.z];setLbl(lblR)}else{tq.state='search';tq.last=[P.x,P.z];tq.look=0;setLbl(lblN)}}
  else{dog.state='patrol';pickDogWp();if(chase){dog.state='alerted';dog.alT=9;dog.last=[P.x,P.z]}}}
function useStairs(s){
  const b=$('blk');b.style.transition='none';b.style.opacity=1;
  [tq,dog].forEach(e=>{if(e.flee){e.flee=false;e.fl=-2;e.g.visible=false}});
  [tq,dog].forEach(e=>{if(e.fl!==pf)return;const ch=e===tq?tq.state==='chase':dog.state==='chase',dd=Math.hypot(e.x-P.x,e.z-P.z);
    if(ch&&dd<40){e.fl=-1;e.arr=2+dd/(e===tq?5:6.5);e.fs=s}});
  pf=1-pf;buildWorld(3);
  const a=ctr(s[2],s[3]);P.x=a[0];P.z=a[1];stairCd=2;sus=0;setStage(0);
  (lvl===2?pparts:pbooks).forEach(k=>{k.g.visible=!k.got&&k.fl===pf});exitG.visible=exitOpen&&pf===xf();$('count').textContent=cnt();
  [tq,dog].forEach(e=>{if(e.fl===pf){e.step=null;if(e===tq)pickWp();else pickDogWp()}});
  tq.stalk=18+Math.random()*14;
  tq.goS=dog.goS=null;dog.stalk=28+Math.random()*14;say(pf?'Upstairs\u2026':'Downstairs\u2026','#cfe3ff',1.8);beep(300,.1,'triangle',.07);setTimeout(()=>beep(380,.1,'triangle',.07),120);
  if(typeof MP!=='undefined'&&MP.active&&MP.role==='host'){MP.currentScene={scene:'play',chap,phase,lvl,pf,gld};mpSend({type:'scene-sync',data:MP.currentScene});}
  requestAnimationFrame(()=>requestAnimationFrame(()=>{b.style.transition='opacity .5s';b.style.opacity=0}))}
function schoolTick(dt){
  tq.g.visible=tq.fl===pf;dog.g.visible=dog.fl===pf;dog.ring.visible=dog.edge.visible=dog.fl===pf&&!dog.flee;
  if(tq.fl!==pf)stink=Math.max(0,stink-9*dt);
  [tq,dog].forEach(e=>{if(e.arr>0){e.arr-=dt;if(e.arr<=0){arrive(e,e.fs,true);say(PH.steps,'#ff8a8a',2.5)}}});
  [tq,dog].forEach(e=>{
    if(!(e.fl>=0&&e.fl!==pf&&!(e.arr>0)))return;
    offRoam(e,dt);
    if(!e.goS){e.stalk-=dt;if(e.stalk<=0){let bi=0,bd=1e9;STAIRS.forEach((st,i)=>{const q=ctr(st[0],st[1]),dd=Math.hypot(q[0]-e.x,q[1]-e.z);if(dd<bd){bd=dd;bi=i}});e.goS=STAIRS[bi]}}
    else{const q=ctr(e.goS[0],e.goS[1]);if(Math.hypot(q[0]-e.x,q[1]-e.z)<1.8){const st=e.goS;e.goS=null;e.stalk=(e===tq?18:28)+Math.random()*14;arrive(e,st,!!e.alr);e.alr=false;say(PH.steps,'#ff8a8a',2.5);beep(90,.15,'sine',.14)}}
    if(e.fl>=0&&e.fl!==pf){let md=1e9;STAIRS.forEach(st=>{const q=ctr(st[0],st[1]);md=Math.min(md,Math.hypot(q[0]-e.x,q[1]-e.z))});
      stepCd-=dt;if(md<14&&stepCd<=0){stepCd=9;say(PH.steps,'#ff8a8a',2.5);beep(90,.15,'sine',.14);setTimeout(()=>beep(80,.15,'sine',.12),260)}}});
  if(tq.flee&&tq.fl===pf)fleeStep(tq,dt);if(dog.flee&&dog.fl===pf)fleeStep(dog,dt);
  stairCd=Math.max(0,stairCd-dt);
  if(stairCd<=0)for(const s of STAIRS){const q=ctr(s[0],s[1]);if(Math.hypot(q[0]-P.x,q[1]-P.z)<2){useStairs(s);break}}}

// ---------- level 2: security cameras with lasers ----------
function alarm(){
  alarmCd=10;sirenT=3;say('ALARM! The cameras saw you. RUN!','#ff4d6d',3);bang();
  [tq,dog].forEach(e=>{
    if(e.fl<0)return;
    if(e.fl===pf){if(e===tq){tq.state='chase';tq.chaseT=tq.cmax;tq.last=[P.x,P.z];tq.step=null;setLbl(lblR)}else{dog.state='alerted';dog.alT=9;dog.last=[P.x,P.z];dog.step=null}}
    else{let bi=0,bd=1e9;STAIRS.forEach((st,i)=>{const q=ctr(st[0],st[1]),dd=Math.hypot(q[0]-e.x,q[1]-e.z);if(dd<bd){bd=dd;bi=i}});e.goS=STAIRS[bi];e.alr=true}})}
function camsTick(dt){
  alarmCd=Math.max(0,alarmCd-dt);
  if(sirenT>0){const a=sirenT*4|0;sirenT-=dt;if(a!==(sirenT*4|0))beep(a%2?900:700,.12,'square',.07)}
  cams.forEach(c=>{
    const an=c.a0+c.A*Math.sin(t*1.1+c.ph),dx=Math.cos(an),dz=Math.sin(an);
    let len=0;while(len<18&&!solid(c.cx+dx*(len+.4),c.cz+dz*(len+.4)))len+=.4;
    c.beam.scale.x=Math.max(.1,len);c.beam.position.set(c.cx+dx*len/2,1.1,c.cz+dz*len/2);c.beam.rotation.y=-an;
    const px=P.x-c.cx,pz=P.z-c.cz,k=clamp(px*dx+pz*dz,0,len),hx=c.cx+dx*k,hz=c.cz+dz*k;
    let hitLaser=!paused&&alarmCd<=0&&Math.hypot(P.x-hx,P.z-hz)<.6;
    if(!hitLaser&&alarmCd<=0&&typeof MP!=='undefined'&&MP.active&&MP.role==='host'){
      for(const p of MP.players.values()){
        if(p.x===undefined||p.z===undefined||p.paused||!mpSameFloor(p,pf))continue;
        const cpx=p.x-c.cx,cpz=p.z-c.cz,ck=clamp(cpx*dx+cpz*dz,0,len);
        if(Math.hypot(p.x-(c.cx+dx*ck),p.z-(c.cz+dz*ck))<.6){hitLaser=true;break;}
      }
    }
    if(hitLaser)alarm()})}

// ---------- chapter 2: roaming enemies, scaring them off, and the finale ----------
function offRoam(e,dt){
  const m0=M;M=FL[e.fl];
  if(!e.rw||Math.hypot(e.rw[0]-e.x,e.rw[1]-e.z)<1.6){let c,r;do{c=Math.random()*C|0;r=Math.random()*R|0}while(M[r][c]!=='.');e.rw=ctr(c,r)}
  const gs=e.goS;
  steer(e,gs?ctr(gs[0],gs[1]):e.rw,e===tq?(gs?(tq.wife?3.2:4):2.6):(gs?(e.alr?5.4:3.5):1.8),dt);
  M=m0}
function fleeStep(e,dt){
  const d=Math.hypot(P.x-e.x,P.z-e.z);
  if(!e.fz){let bd=-1;for(let r=0;r<R;r++)for(let c=0;c<C;c++)if(M[r][c]==='.'){const q=ctr(c,r),dd=Math.hypot(q[0]-P.x,q[1]-P.z);if(dd>bd){bd=dd;e.fz=q}}}
  steer(e,e.fz,e===tq?7:7.5,dt);e.g.position.set(e.x,0,e.z);
  if(e===tq)animateBiped(tq,e.walk,7,t,tq.wife,false);
  else animateDog(dog,7.5,t);
  if(d>28||(d>12&&!los(e.x,e.z,P.x,P.z))||Math.hypot(e.fz[0]-e.x,e.fz[1]-e.z)<2){e.flee=false;e.fl=-2;e.g.visible=false}}
function scareOff(){
  stink=0;sus=0;setStage(0);
  [tq,dog].forEach(e=>{if(e.fl===pf&&los(e.x,e.z,P.x,P.z)&&Math.hypot(e.x-P.x,e.z-P.z)<45){e.flee=true;e.fz=null;e.step=null;e.state='patrol';if(e===tq){setLbl(lblN);tq.sawMorph=false}}else{e.fl=-2;e.arr=0;e.g.visible=false}})}
const DMCAP=[[.9,3.6,'Silence\u2026 finally. You made it out.'],[4.2,7.6,'TQ: \u201cGoing somewhere?\u201d'],[8,11.8,'TQ: \u201cBack to your cell.\u201d']];
function startDm(){
  mpEmitScene('dm');
  if(!ig)buildIntro();if(!c2e)buildC2();
  cut={t:0,k:'dm',ev:{}};playing=true;
  $('hud').style.display='none';$('lbt').style.display=$('lbb').style.display='block';$('skip').style.display='block';$('cap').style.opacity=0;$('lock').style.display='none';$('mini').style.display='none';
  $('blk').style.transition='opacity .6s';$('blk').style.opacity=1;flash.intensity=0;bagG.scale.setScalar(.001)}
function updDm(dt){
  const c=cut;c.t+=dt;const T=c.t;
  if(T<.8)return;
  if(!c.a){c.a=1;worldObjs.forEach(o=>o.visible=false);c2e.visible=true;c2h.visible=false;c2hz.visible=false;c2e.add(pl);pl.visible=true;pl.scale.setScalar(.95);pl.rotation.set(0,0,0);
    tq.g.visible=true;tq.lbl.visible=true;tq.icon.visible=false;c2e.add(tq.g);dog.g.visible=false;dog.ring.visible=dog.edge.visible=false;
    scene.background.setHex(0x070a14);scene.fog.color.setHex(0x070a14);scene.fog.density=.02;amb.color.setHex(0x4a5a90);amb.intensity=.75;$('blk').style.transition='none'}
  const u=T-.8,ev=(k,tm,f)=>{if(T>=tm&&!c.ev[k]){c.ev[k]=1;f()}};
  const mv=u>.4&&u<3,pz=2.8+3.4*clamp((u-.4)/2.6,0,1);
  pl.position.set(0,(u>3.4&&u<3.7?Math.sin((u-3.4)/.3*Math.PI)*.2:0),pz);pl.rotation.y=0;
  animatePlayer(u*8,mv?4:0,T,false);
  cam.position.set(SX+Math.sin(u*.4)*.05+(T>10.8?(Math.random()-.5)*.15:0),1.75+(T>10.8?(Math.random()-.5)*.15:0),2.4+clamp(u/12,0,1)*.9);cam.lookAt(SX,1.6,16);
  const on=u>=3.2,tz=16-5*clamp((u-3.4)/5,0,1),walking=on&&u>=3.4&&u<8.4;
  tq.g.visible=on;dog.g.visible=on;
  if(on){tq.g.position.set(SX,0,tz);tq.g.rotation.set(0,Math.PI,0);tq.walk+=dt*(walking?2:0);
    animateBiped(tq,tq.walk,walking?2:0,T,false,false);
    tq.clouds.forEach((cl,j)=>{const an=T*1.5+j*.9;cl.position.set(.65+Math.cos(an)*.5,1.1+Math.sin(an*1.3)*.4,.9+Math.sin(an)*.5);cl.scale.setScalar(1+.3*Math.sin(T*3+j))});
    dog.g.position.set(SX+1.6,0,tz+.8);dog.g.rotation.set(0,Math.PI,0);
    dog.walk+=dt*(walking?3:0);animateDog(dog,walking?3:0,T)}
  c2eg.position.set(0,2.2,tz-1);c2eg.intensity=on?clamp((u-3.2)/1.2,0,1)*1.5+(u>3.2&&u<3.4?2.5:0):0;
  flash.position.copy(cam.position);
  ev('sting',4,()=>{beep(60,.5,'sawtooth',.2);beep(1500,.15,'square',.05)});ev('growl',6,()=>beep(110,.6,'sawtooth',.1));ev('end',12.4,()=>beep(40,1,'sawtooth',.22));
  const cn=DMCAP.find(x=>T>=x[0]&&T<x[1]),cap=$('cap');
  if(cn){if(cap.textContent!==cn[2])cap.textContent=cn[2];cap.style.opacity=1}else cap.style.opacity=0;
  let bo=0;if(u<1)bo=1-u;else if(T>=12.4)bo=clamp((T-12.4)/.4,0,1);
  $('blk').style.opacity=bo;
  ev('card',13.4,()=>{$('blkt').innerHTML='<b>TQ found you!</b>He dragged you back to Stinkwood Prison, on the 5th floor, and sealed the way down. Then he went out to steal more socks. His wife is on duty tonight.'+objCard('Find 5 parts to build a glider, then reach the window on the top floor. Avoid the laser beams.')});
  if(T>=13.8)$('blkt').style.opacity=1;
  if(T>21)endDm()}
function cleanDm(){cleanC2();if(c2eg)c2eg.intensity=0}
function endDm(){$('blk').style.transition='none';$('blk').style.opacity=1;cleanDm();cut=null;lvl=2;phase=3;reset();lock();requestAnimationFrame(()=>requestAnimationFrame(()=>{$('blk').style.transition='opacity 1.4s';$('blk').style.opacity=0}))}

// ---------- level 2 finale: the glider ----------
const GX=1500;let c3g=null,c3gl=null;
const GLCAP=[[.9,3.8,'Bedsheets, rods, rope and a lot of duct tape.'],[4.2,7.4,'There was no way down. So you went out the window.']];
function buildGl(){
  c3g=new THREE.Group();c3g.position.set(GX,0,0);scene.add(c3g);
  const mt=(c,e)=>enhancePBR(new THREE.MeshStandardMaterial({color:c,emissive:e||0,roughness:.85}),{bump:.014});
  const add=(geo,m,x,y,z,p)=>{const o=new THREE.Mesh(geo,m);o.position.set(x,y,z);o.castShadow=true;o.receiveShadow=true;(p||c3g).add(o);return o};
  add(new THREE.PlaneGeometry(400,400),mt(0x161f18),0,0,0).rotation.x=-Math.PI/2;
  add(new THREE.BoxGeometry(14,50,14),mt(0x4a505c),0,25,0);add(new THREE.BoxGeometry(16,2,16),mt(0x2a2e36),0,50.5,0);
  const wl=new THREE.MeshBasicMaterial({color:0x2a3040});
  for(let r=0;r<7;r++)for(let i=0;i<3;i++){if(r===5&&i===1)continue;add(new THREE.PlaneGeometry(1.6,2),wl,-4+i*4,6+r*6,7.03)}
  add(new THREE.PlaneGeometry(2.6,3.2),new THREE.MeshBasicMaterial({color:0xffd070}),0,36,7.04);
  add(new THREE.SphereGeometry(5,16,12),new THREE.MeshBasicMaterial({color:0xf0eadf,fog:false}),-40,48,110);
  const sp=new Float32Array(600);for(let i=0;i<200;i++){sp[i*3]=(Math.random()-.5)*300;sp[i*3+1]=20+Math.random()*90;sp[i*3+2]=60+Math.random()*120}
  const sg3=new THREE.BufferGeometry();sg3.setAttribute('position',new THREE.BufferAttribute(sp,3));c3g.add(new THREE.Points(sg3,new THREE.PointsMaterial({color:0xffffff,size:1.1,fog:false,depthWrite:false})));
  const ml=new THREE.PointLight(0x9fb0ff,.9,300);ml.position.set(-30,50,60);c3g.add(ml);
  c3gl=new THREE.Group();const sh=mt(0xf4f4f4,0x333333);
  add(new THREE.BoxGeometry(7,.1,2.4),sh,0,0,0,c3gl);add(new THREE.CylinderGeometry(.05,.05,7.4,6),mt(0x9aa4b0),0,.1,.4,c3gl).rotation.z=Math.PI/2;
  add(new THREE.CylinderGeometry(.04,.04,2.6,6),mt(0x9aa4b0),0,0,0,c3gl).rotation.x=Math.PI/2;
  c3g.add(c3gl);c3g.visible=false}
function startGlide(){
  mpEmitScene('gl');
  if(!ig)buildIntro();if(!c3g)buildGl();
  cut={t:0,k:'gl',ev:{}};playing=true;
  $('hud').style.display='none';$('lbt').style.display=$('lbb').style.display='block';$('skip').style.display='block';$('cap').style.opacity=0;$('lock').style.display='none';$('mini').style.display='none';
  $('blk').style.transition='opacity .6s';$('blk').style.opacity=1;flash.intensity=0;rtUniforms.uFloorReflect.value=0.18;bagG.scale.setScalar(.001)}
function updGl(dt){
  const c=cut;c.t+=dt;const T=c.t;
  if(T<.8)return;
  if(!c.a){c.a=1;worldObjs.forEach(o=>o.visible=false);c3g.visible=true;c3gl.add(pl);pl.visible=true;pl.scale.setScalar(.7);pl.rotation.set(0,0,0);pl.position.set(0,-1.5,0);
    tq.g.visible=false;dog.g.visible=false;dog.ring.visible=dog.edge.visible=false;
    scene.background.setHex(0x060912);scene.fog.color.setHex(0x060912);scene.fog.density=.006;amb.color.setHex(0x4a5a90);amb.intensity=.8;$('blk').style.transition='none'}
  const u=T-.8,ev=(k,tm,f)=>{if(T>=tm&&!c.ev[k]){c.ev[k]=1;f()}};
  const s2=Math.max(0,u-2.6),gx=Math.sin(u*1.1)*.9,gy=36-2.5*clamp(u/3.2,0,1)-1.2*s2,gz=6.8+2*clamp(u/3.2,0,1)+7*s2;
  c3gl.position.set(gx,gy,gz);c3gl.rotation.set(u<3.2?-.08:-.18,0,Math.cos(u*1.1)*.08);
  animatePlayer(0,0,T,true);
  if(u<3.2){cam.position.set(GX+4.5,35.6,12.5);cam.lookAt(GX,gy-.5,gz)}
  else{cam.position.set(GX+gx-5,gy+2,gz-9);cam.lookAt(GX+gx,gy-.5,gz+8)}
  flash.position.copy(cam.position);
  ev('w1',1,()=>{beep(520,.14,'triangle',.08);setTimeout(()=>beep(660,.2,'triangle',.09),140)});
  ev('w2',3.4,()=>{beep(200,.4,'sine',.09);setTimeout(()=>beep(330,.4,'sine',.07),220)});
  const cn=GLCAP.find(x=>T>=x[0]&&T<x[1]),cap=$('cap');
  if(cn){if(cap.textContent!==cn[2])cap.textContent=cn[2];cap.style.opacity=1}else cap.style.opacity=0;
  let bo=0;if(u<1)bo=1-u;else if(T>=7.6)bo=clamp((T-7.6)/.4,0,1);
  $('blk').style.opacity=bo;
  ev('card',8.6,()=>{$('blkt').innerHTML='<b>The great escape!</b>You glided off the prison roof, and TQ’s wife came right after you on her own glider.'+objCard('Steer your glider toward your house, then run inside and unlock the door.')});
  if(T>=9)$('blkt').style.opacity=1;
  if(T>16)endGl()}
function cleanGl(){if(c3g)c3g.visible=false;if(ig)ig.add(pl);pl.rotation.set(0,0,0);pl.position.set(0,0,0);pl.scale.setScalar(.95);pl.visible=false;flash.intensity=1.55;['skip','lbt','lbb'].forEach(k=>$(k).style.display='none');$('cap').style.opacity=0;$('hud').style.display='';$('blkt').style.opacity=0}
function endGl(){$('blk').style.transition='none';$('blk').style.opacity=1;cleanGl();cut=null;gld=true;phase=2;reset();lock();requestAnimationFrame(()=>requestAnimationFrame(()=>{$('blk').style.transition='opacity 1.4s';$('blk').style.opacity=0}))}

// ---------- chapter 2: intro cutscene ----------
const SX=1200;let c2e=null,c2h=null,c2hz=null,c2b=null,c2l=null,c2eg=null;
const C2CAP=[[.9,4.2,'The morning after. You walk to school like nothing happened.'],[4.5,7.4,'Until the school bus screeches up behind you…'],[7.8,11,'Wait. Who’s driving that bus?!'],[11.4,14,'TQ?! He chased you all the way to school!']];
function buildC2(){
  c2e=new THREE.Group();c2e.position.set(SX,0,0);scene.add(c2e);
  const mt=(c,e)=>enhancePBR(new THREE.MeshStandardMaterial({color:c,emissive:e||0,roughness:.85}),{bump:.014});
  const add=(geo,m,x,y,z,p)=>{const o=new THREE.Mesh(geo,m);o.position.set(x,y,z);o.castShadow=true;o.receiveShadow=true;(p||c2e).add(o);return o};
  add(new THREE.PlaneGeometry(240,240),mt(0x284d2a),0,0,0).rotation.x=-Math.PI/2;
  add(new THREE.PlaneGeometry(8,140),mt(0x3a3e48),0,.02,40).rotation.x=-Math.PI/2;
  add(new THREE.PlaneGeometry(4,140),mt(0xb9b4a4),6,.025,40).rotation.x=-Math.PI/2;
  for(let z=-10;z<100;z+=6)add(new THREE.PlaneGeometry(.25,2.5),new THREE.MeshBasicMaterial({color:0xffe066}),0,.03,z);
  add(new THREE.BoxGeometry(22,9,10),mt(0xc04a36),0,4.5,-10);add(new THREE.BoxGeometry(24,1.2,12),mt(0x523426),0,9.4,-10);
  add(new THREE.BoxGeometry(5,14,5),mt(0xc04a36),0,7,-10);add(new THREE.ConeGeometry(4,4,4),mt(0x523426),0,15.8,-10).rotation.y=Math.PI/4;
  add(new THREE.CylinderGeometry(1.1,1.1,.3,16),new THREE.MeshBasicMaterial({color:0xf8f4e0}),0,11,-7.4).rotation.x=Math.PI/2;
  const wl=new THREE.MeshBasicMaterial({color:0x88b4dc});
  [-7,-3.5,3.5,7].forEach(x=>[3,6.5].forEach(y=>add(new THREE.PlaneGeometry(1.7,2),wl,x,y,-4.96)));
  add(new THREE.BoxGeometry(3,4.2,.3),mt(0x3a2414),0,2.1,-4.95);
  [[-14,6],[-17,22],[-13,38],[-15,54],[14,8],[16,26],[13,44],[15,60]].forEach(([x,z])=>{
    add(new THREE.CylinderGeometry(.35,.45,3,8),mt(0x4a321a),x,1.5,z);add(new THREE.SphereGeometry(2.4,10,8),mt(0x3e7a2a),x,5,z)});
  c2l=new THREE.PointLight(0xfffaea,0.95,240);c2l.position.set(20,50,30);c2e.add(c2l);
  c2eg=new THREE.PointLight(0xff4d6d,0,32);c2e.add(c2eg);
  c2h=new THREE.Group();c2h.position.set(6,0,50);c2e.add(c2h);
  add(new THREE.BoxGeometry(5,3.6,6),mt(0xe8d9b8),0,1.8,0,c2h);add(new THREE.ConeGeometry(4.4,2.6,4),mt(0x7c2f26),0,4.8,0,c2h).rotation.y=Math.PI/4;
  add(new THREE.BoxGeometry(1.2,2.2,.2),mt(0x5a361a),0,1.1,-3.05,c2h);
  c2b=new THREE.Group();c2b.position.set(0,0,78);c2e.add(c2b);
  add(new THREE.BoxGeometry(2.8,2.5,9.5),mt(0xf5b800),0,1.75,0,c2b);add(new THREE.BoxGeometry(2.85,.35,9.6),mt(0x181818),0,2.3,0,c2b);
  add(new THREE.PlaneGeometry(2.4,1),new THREE.MeshBasicMaterial({color:0x6080a0}),0,2.35,-4.77,c2b);
  const hl=new THREE.MeshBasicMaterial({color:0xffffff});[-.9,.9].forEach(x=>add(new THREE.SphereGeometry(.22,8,8),hl,x,1.1,-4.8,c2b));
  [[-1.35,-3],[1.35,-3],[-1.35,3],[1.35,3]].forEach(([x,z])=>add(new THREE.CylinderGeometry(.55,.55,.35,12),mt(0x111111),x,.55,z,c2b).rotation.z=Math.PI/2);
  c2hz=new THREE.Group();c2hz.position.set(0,2.2,-4.1);c2b.add(c2hz);
  add(new THREE.CylinderGeometry(.35,.4,.65,10),mt(0x6d3a9c),0,0,0,c2hz);add(new THREE.SphereGeometry(.28,10,8),mt(0xf2c29b),0,.55,0,c2hz);
  [-1,1].forEach(s=>add(new THREE.SphereGeometry(.05,6,6),new THREE.MeshBasicMaterial({color:0xff2040}),s*.1,.58,-.24,c2hz));
  c2e.visible=false}
function startC2(){
  mpEmitScene('c2');
  if(!ig)buildIntro();if(!c2e)buildC2();
  cut={t:0,k:'c2',ev:{}};playing=true;
  $('ov').style.display='none';$('hud').style.display='none';$('lbt').style.display=$('lbb').style.display='block';$('skip').style.display='block';$('cap').style.opacity=0;
  $('blk').style.transition='opacity .6s';$('blk').style.opacity=1;flash.intensity=0;rtUniforms.uFloorReflect.value=0.18;bagG.scale.setScalar(.001)}
function updC2(dt){
  const c=cut;c.t+=dt;const T=c.t;
  if(T<.8)return;
  if(!c.a){c.a=1;worldObjs.forEach(o=>o.visible=false);c2e.visible=true;c2h.visible=true;c2hz.visible=true;c2e.add(pl);pl.visible=true;pl.scale.setScalar(.95);pl.rotation.set(0,0,0);
    tq.g.visible=true;tq.lbl.visible=true;tq.icon.visible=false;c2e.add(tq.g);dog.g.visible=false;dog.ring.visible=dog.edge.visible=false;
    scene.background.setHex(0x88b4dc);scene.fog.color.setHex(0x88b4dc);scene.fog.density=.005;amb.color.setHex(0xfff4e0);amb.intensity=.85;$('blk').style.transition='none'}
  const u=T-.8,ev=(k,tm,f)=>{if(T>=tm&&!c.ev[k]){c.ev[k]=1;f()}};
  let pz,sp;
  if(u<3.8){pz=47-u*4;sp=4}
  else if(u<4.4){pz=31.8-(u-3.8)*3;sp=2}
  else if(u<7.6){pz=30;sp=0}
  else{const q=clamp((u-7.6)/3.6,0,1);pz=30-33*q*q;sp=10*q}
  const jp=u>4.5&&u<4.85?Math.sin((u-4.5)/.35*Math.PI)*.45:0;
  pl.position.set(6,jp,pz);pl.rotation.y=u<4.4?Math.PI:u<7.6?Math.PI*(1-clamp((u-4.4)/.4,0,1)):0;
  animatePlayer(u*11,sp,T,false);
  let bz=86,w=0;
  if(u>=3.6&&u<6.4){const q=(u-3.6)/2.8;bz=86-46*(1-(1-q)*(1-q));w=1-q}
  else if(u>=6.4&&u<10.2)bz=40;
  else if(u>=10.2){const q=clamp((u-10.2)/3.2,0,1);bz=40-40*q*q;w=q}
  c2b.position.z=bz;c2b.rotation.x=-.035*w+Math.sin(u*32)*.004;tq.g.position.set(3.2,0,bz-1.2);tq.g.rotation.set(0,Math.PI,0);tq.g.visible=u>=7.6&&u<14.8;c2b.position.y=Math.abs(Math.sin(u*28))*.02;
  c2hz.rotation.y=Math.sin(u*5)*.25;c2hz.rotation.z=Math.cos(u*7)*.08;
  let cp,lp;
  if(u<3.8){cp=[SX+2.2,2.1,pz-6];lp=[SX+5.5,1.5,pz]}
  else if(u<7){cp=[SX+3.5,2.2,pz-4.5];lp=[SX+2,2,bz-4]}
  else if(u<10.2){cp=[SX-3.2,2.4,bz-6.5];lp=[SX,2.3,bz-4]}
  else{cp=[SX+9,2.8,20];lp=[SX+3,1.8,bz]}
  cam.position.set(cp[0],cp[1],cp[2]);cam.lookAt(lp[0],lp[1],lp[2]);flash.position.copy(cam.position);
  ev('horn',3.8,()=>{beep(190,.55,'sawtooth',.14);beep(240,.55,'sawtooth',.1)});
  ev('screech',5.1,()=>{for(let i=0;i<5;i++)setTimeout(()=>beep(1400-i*140,.09,'sawtooth',.06),i*70)});
  ev('gasp',7.8,()=>{beep(520,.14,'triangle',.1);setTimeout(()=>beep(330,.25,'triangle',.09),140)});
  ev('rev',10.2,()=>{beep(95,.7,'sawtooth',.13);setTimeout(()=>beep(130,.6,'sawtooth',.11),300)});
  const cn=C2CAP.find(x=>T>=x[0]&&T<x[1]),cap=$('cap');
  if(cn){if(cap.textContent!==cn[2])cap.textContent=cn[2];cap.style.opacity=1}else cap.style.opacity=0;
  let bo=0;if(u<1)bo=1-u;else if(T>=13.8)bo=clamp((T-13.8)/.5,0,1);
  $('blk').style.opacity=bo;
  ev('card',14.8,()=>{$('blkt').innerHTML='<b>'+chN(2)+'</b>TQ chased you to school, and he brought the blind dog.'+objCard('Find the 5 library books across both floors, then get out through the east door downstairs.')});
  if(T>=15.2)$('blkt').style.opacity=1;
  if(T>21.5)endC2()}
function cleanC2(){if(c2e){c2e.visible=false;c2e.remove(tq.g);scene.add(tq.g);tq.g.visible=false}if(ig)ig.add(pl);pl.rotation.set(0,0,0);pl.position.set(0,0,0);pl.scale.setScalar(.95);pl.visible=false;flash.intensity=1.55;['skip','lbt','lbb'].forEach(k=>$(k).style.display='none');$('cap').style.opacity=0;$('hud').style.display='';$('blkt').style.opacity=0}
function endC2(){$('blk').style.transition='none';$('blk').style.opacity=1;cleanC2();cut=null;lvl=1;phase=3;reset();lock();requestAnimationFrame(()=>requestAnimationFrame(()=>{$('blk').style.transition='opacity 1.4s';$('blk').style.opacity=0}))}

// ---------- ending cutscene ----------
const EX=900;let eg=null,fin=null,eDoor=null,eHead=null,eLids=null,eWin=null,eShade=null;
const ECAP=[[.9,4.2,PH.home],[4.5,8.2,'You lock the front door and double-bolt it.'],[8.6,12.2,'Every stolen sock is safe under your bed.'],[12.6,16,'Time to sleep. Nothing can get in now.'],[17,19.6,'Wait… what was that outside the window?!']];
function buildEnd(){
  eg=new THREE.Group();eg.position.set(EX,0,0);scene.add(eg);
  const mt=(c,e)=>enhancePBR(new THREE.MeshStandardMaterial({color:c,emissive:e||0,roughness:.85}),{bump:.014});
  const add=(geo,m,x,y,z,p)=>{const o=new THREE.Mesh(geo,m);o.position.set(x,y,z);o.castShadow=true;o.receiveShadow=true;(p||eg).add(o);return o};
  add(new THREE.PlaneGeometry(14,12),mt(0x5c3d28),0,0,0).rotation.x=-Math.PI/2;
  add(new THREE.PlaneGeometry(14,12),mt(0x3a2e42),0,5.2,0).rotation.x=Math.PI/2;
  add(new THREE.BoxGeometry(14,5.2,.4),mt(0x7c6a8a),0,2.6,6);
  add(new THREE.BoxGeometry(.4,5.2,12),mt(0x7c6a8a),-7,2.6,0);
  add(new THREE.BoxGeometry(.4,5.2,12),mt(0x7c6a8a),7,2.6,0);
  add(new THREE.BoxGeometry(4.4,5.2,.4),mt(0x7c6a8a),-4.8,2.6,-6);
  add(new THREE.BoxGeometry(4.4,5.2,.4),mt(0x7c6a8a),4.8,2.6,-6);
  add(new THREE.BoxGeometry(5.2,1.3,.4),mt(0x7c6a8a),0,.65,-6);
  add(new THREE.BoxGeometry(5.2,1.3,.4),mt(0x7c6a8a),0,4.55,-6);
  eDoor=new THREE.Group();eDoor.position.set(3.4,0,5.75);eg.add(eDoor);
  add(new THREE.BoxGeometry(2.2,4.2,.2),mt(0x4a2a14),1.1,2.1,0,eDoor);
  add(new THREE.SphereGeometry(.12,8,8),mt(0xffd24a,0x443300),1.95,2.1,-.15,eDoor);
  add(new THREE.BoxGeometry(2.5,.3,.3),mt(0x9a9aa6),0,1.05,-3.6);
  add(new THREE.BoxGeometry(2.3,.45,3.7),mt(0xe8e4dc),0,1.4,-2);
  add(new THREE.BoxGeometry(2.35,.28,2.5),mt(0x3866a8),0,1.62,-1.3);
  add(new THREE.BoxGeometry(1.5,.28,.8),mt(0xffffff),0,1.72,-3.2);
  const cols=[0xff6a8a,0x5ef0ff,0x9dff4a,0xffd24a,0xc98aff];
  for(let i=0;i<5;i++){const x=-.7+i*.35,m=mt(cols[i]);add(new THREE.CylinderGeometry(.12,.14,.4,8),m,x,.45,-2.6);add(new THREE.BoxGeometry(.16,.12,.3),m,x,.24,-2.5)}
  add(new THREE.BoxGeometry(1.4,1.2,1.2),mt(0x4a2a14),-2.4,.6,-3.2);
  add(new THREE.CylinderGeometry(.35,.45,.5,10),mt(0xffd24a,0x554400),-2.4,1.65,-3.2);
  add(new THREE.CylinderGeometry(.08,.08,.45,8),mt(0x9a7a3a),-2.4,1.35,-3.2);
  const el=new THREE.PointLight(0xffb86a,1.3,18);el.position.set(-2.4,1.7,-3.2);eg.add(el);
  add(new THREE.PlaneGeometry(5.2,2.6),new THREE.MeshBasicMaterial({color:0x060914,fog:false}),0,2.6,-6.05);
  add(new THREE.BoxGeometry(.12,2.6,.2),mt(0x2a1a10),0,2.6,-5.95);
  add(new THREE.BoxGeometry(5.2,.12,.2),mt(0x2a1a10),0,2.6,-5.95);
  eWin=new THREE.Group();eWin.position.set(.8,1.9,-7);eg.add(eWin);
  const sil=new THREE.MeshBasicMaterial({color:0x020308,fog:false});
  add(new THREE.SphereGeometry(.42,12,10),sil,0,.55,0,eWin);
  add(new THREE.CylinderGeometry(.55,.7,1.4,10),sil,0,-.35,0,eWin);
  [-1,1].forEach(s=>add(new THREE.SphereGeometry(.06,6,6),new THREE.MeshBasicMaterial({color:0xff2040,fog:false}),s*.14,.6,.36,eWin));
  eShade=new THREE.Mesh(new THREE.PlaneGeometry(5.2,2.6),new THREE.MeshBasicMaterial({color:0x1a1526,transparent:true,opacity:0,fog:false}));eShade.position.set(0,2.6,-5.88);eg.add(eShade);
  eHead=new THREE.Group();eHead.position.set(0,1.9,-3.2);eHead.visible=false;eg.add(eHead);
  add(new THREE.SphereGeometry(.3,12,10),mt(0xf0c8a0),0,0,0,eHead);
  add(new THREE.SphereGeometry(.33,12,8,0,Math.PI*2,0,Math.PI/2),mt(0xe8453c),0,.06,0,eHead);
  eLids=[-1,1].map(s=>add(new THREE.BoxGeometry(.11,.02,.05),mt(0xc89a70),s*.1,.03,.27,eHead));
  const nl=new THREE.PointLight(0x4a6aff,.5,20);nl.position.set(0,3,-8);eg.add(nl);
  eg.visible=false}
function startEnd(){
  mpEmitScene('end1');
  if(!ig)buildIntro();if(!eg)buildEnd();
  fin={t:0,ev:{}};playing=true;
  $('hud').style.display='none';$('lbt').style.display=$('lbb').style.display='block';$('skip').style.display='block';$('cap').style.opacity=0;$('lock').style.display='none';$('mini').style.display='none';
  $('blk').style.transition='none';$('blk').style.opacity=1;flash.intensity=0;bagG.scale.setScalar(.001)}
function updEnd(dt){
  const f=fin;f.t+=dt;const T=f.t;
  if(T<.6)return;
  if(!f.a){f.a=1;worldObjs.forEach(o=>o.visible=false);eg.visible=true;eg.add(pl);pl.visible=true;pl.scale.setScalar(.95);pl.rotation.set(0,0,0);
    tq.g.visible=false;dog.g.visible=false;dog.ring.visible=dog.edge.visible=false;
    scene.background.setHex(0x060914);scene.fog.color.setHex(0x060914);scene.fog.density=.02;amb.color.setHex(0x5a4a7a);amb.intensity=.85}
  const u=T-.6,ev=(k,tm,fn)=>{if(T>=tm&&!f.ev[k]){f.ev[k]=1;fn()}};
  if(u<10.4){
    pl.visible=true;eHead.visible=false;
    let px=4.3,pz=4.6,ry=Math.PI,w=0;
    if(u<2){px=4.3-4.3*(u/2);pz=4.6-1*(u/2);ry=Math.PI*.72;w=1}
    else if(u<4.4){px=0;pz=3.6;ry=0}
    else if(u<6.8){const q=(u-4.4)/2.4;px=0;pz=3.6-4.2*q;ry=Math.PI;w=1}
    else{px=0;pz=-.6;ry=0}
    pl.position.set(px,0,pz);pl.rotation.y=ry;
    animatePlayer(u*10,w?4:0,T,false);
  }else{
    pl.visible=false;eHead.visible=true;
    const sq=clamp((u-10.4)/1.2,0,1),z=Math.sin(sq*Math.PI*.5);
    eHead.rotation.x=-.4*z;eLids.forEach(l=>l.scale.y=1+2.5*z)}
  eDoor.rotation.y=-1.4*(1-clamp((u-2.2)/.7,0,1));
  ev('slam',2.9,()=>beep(95,.3,'sawtooth',.16));
  ev('bolt',3.4,()=>{beep(720,.08,'square',.1);setTimeout(()=>beep(920,.1,'square',.1),130)});
  let cp,lp;
  if(u<4.4){cp=[EX-2,2.4,1];lp=[EX+2.8,1.8,5.5]}
  else if(u<7){const q=(u-4.4)/2.6;cp=[EX-2-.8*q,2.4-.5*q,1-3*q];lp=[EX,1.3,-2.5]}
  else if(u<12){cp=[EX-2.8,1.9,-2];lp=[EX,1.5,-3]}
  else{const q=clamp((u-12)/2,0,1);cp=[EX-2.8+2.2*q,1.9+.4*q,-2-1*q];lp=[EX+.5*q,1.5+.9*q,-3-3*q]}
  cam.position.set(cp[0],cp[1],cp[2]);cam.lookAt(lp[0],lp[1],lp[2]);flash.position.copy(cam.position);
  const wq=clamp((u-14.2)/2.6,0,1);
  eWin.position.x=.8-.75*wq;eWin.position.y=1.3+.75*wq;
  ev('sting',15.8,()=>{beep(62,.7,'sawtooth',.2);beep(1500,.14,'square',.05)});
  const cn=ECAP.find(x=>T>=x[0]&&T<x[1]),cap=$('cap');
  if(cn){if(cap.textContent!==cn[2])cap.textContent=cn[2];cap.style.opacity=1}else cap.style.opacity=0;
  let bo=0;if(u<1)bo=1-u;else if(T>=19.6)bo=clamp((T-19.6)/.5,0,1);
  $('blk').style.opacity=bo;
  ev('card',20.5,()=>{$('blkt').innerHTML='<b>'+UI.endOf+' 1</b>'+PH.tbc+'<span class="obj">You escaped with all 5 socks.</span>'});
  if(T>=20.9)$('blkt').style.opacity=1;
  if(T>26)endEnd()}
function cleanEnd(){if(eg)eg.visible=false;if(ig)ig.add(pl);pl.rotation.set(0,0,0);pl.position.set(0,0,0);pl.scale.setScalar(.95);pl.visible=false;flash.intensity=1.55;['skip','lbt','lbb'].forEach(k=>$(k).style.display='none');$('cap').style.opacity=0;$('hud').style.display='';$('blkt').style.opacity=0}
function endEnd(){cleanEnd();fin=null;end(true)}

// ---------- chapter 2 ending ----------
const ECAP2=[[.9,4.2,PH.home],[4.5,8.2,'You bolt the door, slide the glider under your bed, and line up the 5 library books.'],[8.6,12.2,'No socks. No prison. No dog.'],[12.6,16.4,'Time to sleep.'],[17,20,'You pull the blind down over the window. Safe at last.']];
function startEnd2(){
  mpEmitScene('end2');
  if(!ig)buildIntro();if(!eg)buildEnd();
  fin={t:0,ev:{},ch2:1};playing=true;
  $('hud').style.display='none';$('lbt').style.display=$('lbb').style.display='block';$('skip').style.display='block';$('cap').style.opacity=0;$('lock').style.display='none';$('mini').style.display='none';
  $('blk').style.transition='none';$('blk').style.opacity=1;flash.intensity=0;bagG.scale.setScalar(.001)}
function updEnd2(dt){
  const f=fin;f.t+=dt;const T=f.t;
  if(T<.6)return;
  if(!f.a){f.a=1;worldObjs.forEach(o=>o.visible=false);eg.visible=true;eWin.visible=false;eShade.material.opacity=0;eg.add(pl);pl.visible=true;pl.scale.setScalar(.95);pl.rotation.set(0,0,0);
    tq.g.visible=false;dog.g.visible=false;dog.ring.visible=dog.edge.visible=false;
    scene.background.setHex(0x060914);scene.fog.color.setHex(0x060914);scene.fog.density=.02;amb.color.setHex(0x5a4a7a);amb.intensity=.85}
  const u=T-.6,ev=(k,tm,fn)=>{if(T>=tm&&!f.ev[k]){f.ev[k]=1;fn()}};
  if(u<10.4){
    pl.visible=true;eHead.visible=false;
    let px=4.3,pz=4.6,ry=Math.PI,w=0;
    if(u<2){px=4.3-4.3*(u/2);pz=4.6-1*(u/2);ry=Math.PI*.72;w=1}
    else if(u<4.4){px=0;pz=3.6;ry=0}
    else if(u<6.8){const q=(u-4.4)/2.4;px=0;pz=3.6-4.2*q;ry=Math.PI;w=1}
    else{px=0;pz=-.6;ry=0}
    pl.position.set(px,0,pz);pl.rotation.y=ry;
    animatePlayer(u*10,w?4:0,T,false);
  }else{
    pl.visible=false;eHead.visible=true;
    const sq=clamp((u-10.4)/1.2,0,1),z=Math.sin(sq*Math.PI*.5);
    eHead.rotation.x=-.4*z;eLids.forEach(l=>l.scale.y=1+2.5*z)}
  eDoor.rotation.y=-1.4*(1-clamp((u-2.2)/.7,0,1));
  ev('slam',2.9,()=>beep(95,.3,'sawtooth',.16));
  ev('bolt',3.4,()=>{beep(720,.08,'square',.1);setTimeout(()=>beep(920,.1,'square',.1),130)});
  let cp,lp;
  if(u<4.4){cp=[EX-2,2.4,1];lp=[EX+2.8,1.8,5.5]}
  else if(u<7){const q=(u-4.4)/2.6;cp=[EX-2-.8*q,2.4-.5*q,1-3*q];lp=[EX,1.3,-2.5]}
  else if(u<12){cp=[EX-2.8,1.9,-2];lp=[EX,1.5,-3]}
  else{const q=clamp((u-12)/2,0,1);cp=[EX-2.8+2.2*q,1.9+.4*q,-2-1*q];lp=[EX+.5*q,1.5+.9*q,-3-3*q]}
  cam.position.set(cp[0],cp[1],cp[2]);cam.lookAt(lp[0],lp[1],lp[2]);flash.position.copy(cam.position);
  eShade.material.opacity=clamp((u-14.2)/2.2,0,1);
  ev('shade',14.5,()=>beep(420,.25,'sine',.07));
  const cn=ECAP2.find(x=>T>=x[0]&&T<x[1]),cap=$('cap');
  if(cn){if(cap.textContent!==cn[2])cap.textContent=cn[2];cap.style.opacity=1}else cap.style.opacity=0;
  let bo=0;if(u<1)bo=1-u;else if(T>=19.6)bo=clamp((T-19.6)/.5,0,1);
  $('blk').style.opacity=bo;
  ev('card',20.5,()=>{$('blkt').innerHTML='<b>'+UI.endOf+' 2</b>'+PH.tbc+'<span class="obj">You made it home safe.</span>'});
  if(T>=20.9)$('blkt').style.opacity=1;
  if(T>26)endEnd2()}
function endEnd2(){eWin.visible=true;eShade.material.opacity=0;cleanEnd();fin=null;end(true,'ch2')}
