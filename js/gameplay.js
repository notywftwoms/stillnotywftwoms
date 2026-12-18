// ---------- state ----------
const P={x:6,z:6};let yaw=-2.36,pitch=0,bag=false,bagK=0,stink=0,got=0,playing=false,t=0,msgT=0,exitOpen=false;
const keys={};let hop=0,nextBeep=0,sus=0,moving=false,stam=100,tired=false,phase=0,items=bottles,nextBeep2=0,pf=0;
function say(s,col='#fff',d=2.6){const m=$('msg');m.textContent=s;m.style.color=col;m.style.opacity=1;msgT=d}
function pickWp(){let c,r;const pr=phase===1;if(!pr&&Math.random()<.45){[c,r]=cellOf(P.x,P.z)}else{do{c=Math.random()*C|0;r=pr?1+(Math.random()*7|0):Math.random()*R|0}while(M[r][c]!=='.')}tq.wp=ctr(c,r)}
function nm(){return tq.wife?'TQ’s wife':'TQ'}
function setLbl(m){tq.lbl.material.map=tq.wife?(m===lblR?lblWR:lblWN):m;tq.lbl.material.needsUpdate=true}
function reset(){
  airOff();useModel(phase===3&&lvl===2);alarmCd=3;sirenT=0;if(phase===3){FL=lvl===2?FL2:FL1;STAIRS=lvl===2?ST2:ST1}pf=phase===3?1:0;buildWorld(phase);const pr=phase===1,sc=phase===3,sp0=sc?(lvl===2?ctr(10,8):ctr(11,7)):pr?ctr(8,4):phase===2?[10,10]:[6,6];P.x=sp0[0];P.z=sp0[1];yaw=sc?(lvl===2?0:-1.57):pr?0:-2.36;pitch=0;bag=false;bagK=0;stink=0;got=0;exitOpen=false;exitP=sc?(lvl===2?ctr(19,8):ctr(21,7)):pr?ctr(19,8):ctr(13,8);const st=phase===2;exitG.position.set(st?HOME[0]-1.8:exitP[0],0,st?HOME[1]:exitP[1]);exitG.visible=st;exitG.children[0].material.color.setHex(sc&&lvl===2?0xaee4ff:st?0xffd24a:0x4dff6a);exitG.children[0].position.y=sc&&lvl===2?2.4:1.6;exitG.children[0].scale.set(1,sc&&lvl===2?.55:1,1);beam.material.color.setHex(st?0xffd24a:0x4dff6a);beam.scale.y=st?3:1;beam.position.set(st?1.8:0,H*beam.scale.y/2,0);homeLbl.visible=st;items=phase===2?[]:sc?(lvl===2?pparts:pbooks):pr?pkeys:bottles;
  bottles.forEach(b=>{b.got=false;b.g.visible=phase===0});pkeys.forEach(k=>{k.got=false;k.g.visible=pr});pbooks.forEach(b=>{b.got=false;b.g.visible=sc&&lvl!==2&&b.fl===pf});pparts.forEach(b=>{b.got=false;b.g.visible=sc&&lvl===2&&b.fl===pf});
  const ts=sc?(lvl===2?ctr(19,1):ctr(4,12)):phase===2?[6,6]:pr?ctr(19,1):[54,54];tq.x=ts[0];tq.z=ts[1];tq.fl=sc?0:undefined;tq.arr=0;tq.stalk=15+Math.random()*10;dog.stalk=28+Math.random()*15;dog.fl=sc?1:undefined;dog.arr=0;stairCd=0;stepCd=0;tq.g.visible=true;tq.flee=dog.flee=false;tq.goS=dog.goS=null;tq.rw=dog.rw=null;tq.fz=dog.fz=null;tq.state='patrol';tq.step=null;tq.sawMorph=false;stam=100;tired=false;sus=0;setStage(0);setLbl(lblN);pickWp();const sg=phase>0;dog.g.visible=sg;dog.ring.visible=dog.edge.visible=sg;dog.g.rotation.x=0;if(sg){const ds=phase===3?(lvl===2?ctr(1,15):ctr(17,12)):phase===2?ctr(9,9):ctr(1,15);dog.x=ds[0];dog.z=ds[1];dog.state='patrol';dog.step=null;pickDogWp()}
  $('count').textContent=phase===2?'🏠 Get home!':cnt();$('ov').style.display='none';playing=true;lk=null;$('lock').style.display='none';$('mini').style.display=phase===2?'block':'none';if(phase===2){prepMini();tq.hold=5;setLbl(lblR)}
  say(phase===3?(lvl===2?'Find 5 parts to build a glider. The way down is sealed, and the cameras are watching.':'Find the 5 library books! Footsteps are following you…'):phase===2?'You escaped! Run to the yellow square on your map. TQ is coming!':pr?'Find the 5 keys! The blind dog sniffs out anything inside its orange circle.':'Find the 5 stolen socks!','#5ef0ff',4);if(phase===2&&gld)startAir();refreshObj()}
function end(win,why){$('go').style.display='';$('chs').style.display='none';{const v=$('ver');if(v)v.style.display='none'}lk=null;$('tut').style.display='none';$('ctl').style.display='none';$('lock').style.display='none';$('mini').style.display='none';
  playing=false;if(document.exitPointerLock)document.exitPointerLock();
  $('ttl').textContent=win?UI.endOf+' '+(why==='ch2'?2:1):(why==='dog'?'The dog got you!':'You felt the wrath of his socks!');
  $('sub').textContent=win?(why==='ch2'?PH.tbc+' The books are back, the glider is hidden under your bed, and your window is locked. But someone out there knows how well you fly.':PH.tbc+' Every stolen sock is back where it belongs, and you made it home safe. But the shape at your window knows where you live. TQ will be back.'):(why==='dog'?(phase===3?'The blind dog tackled you in the '+(lvl===2?'prison corridor':'school hallway')+'.'+PH.orange:phase===2?'The blind dog tackled you in the street.'+PH.orange:'The blind dog sniffed you out and dragged you back to your cell.'+PH.orange):(why==='wifeair'?'TQ’s wife caught you in mid-air. Every turn costs altitude, and she cuts the corner. Plan a straighter line!':why==='wife'?'TQ’s wife caught you on the ground. Land closer to home, and keep moving!':why==='lock'?'You fumbled with the lock and TQ’s socks caught up with you. Strike green faster next time!':phase===3?(lvl===2?'TQ’s wife caught you in the prison.'+PH.bag('she'):'TQ caught you at school.'+PH.bag('he')):phase===2?'TQ caught you before you got home. Keep moving, and watch out for the dog!':'TQ got you. The smell will follow you for weeks. Try again: hide as a present when he gets close.'));if(win)phase=0;
  $('go').textContent=UI.retry;$('xm').style.display='none';$('oquit').style.display='';$('ov').style.display='flex';beep(win?660:110,.5,win?'triangle':'sawtooth',.08);}
let cut=null;
function twist(){
  const c={t:0};cut=c;bag=false;bagK=0;bagG.scale.setScalar(.001);$('msg').style.opacity=0;$('bagtag').style.display='none';bang();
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
  dog.legs.forEach((l,i)=>{l.rotation.x=run?Math.sin(T*20+((i===0||i===3)?0:Math.PI))*.9:-1.1});dog.tail.rotation.y=Math.sin(T*25)*.6;
  if(!c.b1&&T>.3){c.b1=1;beep(260,.2,'square',.12)}
  if(!c.b2&&T>1.1){c.b2=1;beep(90,.5,'sawtooth',.16)}
  if(!c.b3&&T>1.55){c.b3=1;beep(55,.5,'sine',.25)}
  const sh=T>1.1?.07*(1-clamp((T-1.6)/.6,0,1)):0;
  cam.position.set(P.x+(Math.random()-.5)*sh,1.7+(Math.random()-.5)*sh,P.z+(Math.random()-.5)*sh);cam.rotation.set(pitch,yaw,(Math.random()-.5)*sh);flash.position.copy(cam.position);
  $('blk').style.opacity=clamp((T-1.35)/.5,0,1);
  if(T>2.1)$('blkt').style.opacity=1;
  if(T>10){cut=null;phase=1;$('blkt').style.opacity=0;reset();$('blk').style.transition='opacity 1.4s';$('blk').style.opacity=0}}
const HOME=[60.15,50];let lk=null;
const homeLbl=new THREE.Sprite(new THREE.SpriteMaterial({map:label('HOME','#ffd24a'),transparent:true,fog:false}));homeLbl.scale.set(3.2,1.2,1);homeLbl.position.set(1.8,5,0);homeLbl.visible=false;exitG.add(homeLbl);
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
  cut={t:0,k:'gate',s:0,hi:true};bag=false;bagK=0;bagG.scale.setScalar(.001);$('msg').style.opacity=0;$('bagtag').style.display='none';bang();$('blk').style.transition='none';
  
  
  beep(880,.2,'square',.12)}
function updTQS(dt){
  const d=Math.hypot(P.x-tq.x,P.z-tq.z);let sp=0;
  if(tq.hold>0){tq.hold-=dt;if(tq.hold<=0)say('TQ is chasing you! RUN!','#ff5470',3)}
  else{sp=6;steer(tq,[P.x,P.z],sp,dt)}
  tq.g.position.set(tq.x,0,tq.z);
  const sw=sp>0?Math.sin(tq.walk*2.2)*.6:0;tq.legL.rotation.x=sw;tq.legR.rotation.x=-sw;tq.armR.rotation.x=-1.5+Math.sin(t*5)*.12;
  tq.clouds.forEach((c,i)=>{const a=t*1.5+i*.9;c.position.set(.65+Math.cos(a)*.5,1.1+Math.sin(a*1.3)*.4,.9+Math.sin(a)*.5);c.scale.setScalar(1+.3*Math.sin(t*3+i))});
  if(tq.icon.visible)setStage(0);
  stink=0;
  if(d<1.4&&tq.hold<=0&&!air&&!(lk&&lk.done)){end(false);return}
  return d}
function strike(){
  if(!lk||lk.done||lk.cool>0)return;lk.cool=.25;
  if(Math.abs(lk.pos-lk.zone)<=lk.w/2){
    lk.done=true;beep(880,.25,'triangle',.1);setTimeout(()=>beep(1175,.3,'triangle',.1),150);say('CLICK! The door swings open!','#4dff6a',2);
    const b=$('blk');b.style.transition='opacity .9s';b.style.opacity=1;
    setTimeout(()=>{if(lk&&lk.done){lk=null;$('lock').style.display='none';$('mini').style.display='none';(gld?startEnd2:startEnd)()}},1100)}
  else{beep(120,.25,'sawtooth',.12);say('RED! Try again!','#ff4d6d',1.2);lk.pos=0;lk.dir=1;lk.zone=.12+Math.random()*.6}}
function updLock(dt,d){
  lk.left-=dt;lk.cool=Math.max(0,(lk.cool||0)-dt);
  if(lk.done)return;
  const v=.8+1.7*(1-clamp(d/36,0,1));lk.pos+=lk.dir*v*dt;
  if(lk.pos>1){lk.pos=1;lk.dir=-1}if(lk.pos<0){lk.pos=0;lk.dir=1}
  $('lkm').style.left=(lk.pos*100)+'%';$('lkz').style.left=((lk.zone-lk.w/2)*100)+'%';$('lkz').style.width=(lk.w*100)+'%';$('lkt').style.width=(clamp(lk.left/8,0,1)*100)+'%';
  let da=Math.atan2(-(HOME[0]-P.x),-(HOME[1]-P.z))-yaw;da=Math.atan2(Math.sin(da),Math.cos(da));yaw+=da*Math.min(1,dt*5);
  if(lk.left<=0)end(false,'lock')}
function streetTick(dt,d){
  drawMini();
  if(!lk&&Math.hypot(HOME[0]-P.x,HOME[1]-P.z)<3.4){lk={pos:0,dir:1,zone:.15+Math.random()*.55,w:.22,left:8,cool:0};$('lock').style.display='block';say('Strike on GREEN to unlock the door!','#ffd24a',3)}
  if(lk)updLock(dt,d)}
// ---------- intro cinematic, menu, pause ----------
const IX=300;let ig=null,doorP=null,pl=null,puffs=[],intro=null,paused=false,menu=true,pauseT=0,chap=1;
const MENU_SUB='Sneak into TQ’s stinky mansion, take back the 5 stolen socks, and escape before his socks get you!';$('sub').textContent=MENU_SUB;
const CAP=[[.3,3.4,'Stinkwood Manor. Midnight.'],[3.5,7.5,'TQ stole every clean sock in town. You’re here to steal them back.'],[7.6,9,'Uh-oh. The front door creaks open…'],[9.2,11.4,'TQ’s on patrol! Quick: morph into a present!'],[11.6,13.2,'TQ: “Sniff… sniff… Hmm. A present? Lovely.”'],[13.4,16.6,'He carries you right inside. Perfect.']];
const KF=[[0,[0,9,56],[0,6,0]],[3,[2,4.5,42],[0,5,0]],[6,[6,2.2,30],[0,2,14]],[8,[7,2.4,24],[0,2.4,6]],[9.6,[8,1.6,23],[2.4,1.2,17.5]],[12,[6,2.4,22],[2.2,1.6,16.5]],[14.5,[4,3,14],[0,2,7]],[17,[1,3,10],[0,2.2,0]],[40,[1,3,10],[0,2.2,0]]];
function buildIntro(){
  ig=new THREE.Group();ig.position.set(IX,0,0);scene.add(ig);cam.far=200;cam.updateProjectionMatrix();
  const mt=(c,e)=>new THREE.MeshStandardMaterial({color:c,emissive:e||0,roughness:.9});
  const add=(geo,m,x,y,z,p)=>{const o=new THREE.Mesh(geo,m);o.position.set(x,y,z);(p||ig).add(o);return o};
  add(new THREE.PlaneGeometry(220,220),mt(0x16241a),0,0,0).rotation.x=-Math.PI/2;
  add(new THREE.PlaneGeometry(3.4,44),mt(0x3a3a46),0,.02,22).rotation.x=-Math.PI/2;
  add(new THREE.BoxGeometry(26,11,8),mt(0x3b2a52),0,5.5,-4);add(new THREE.BoxGeometry(8,17,8),mt(0x44305e),-9,8.5,-4);
  add(new THREE.ConeGeometry(6,5,4),mt(0x1c1226),-9,19.5,-4).rotation.y=Math.PI/4;add(new THREE.ConeGeometry(19,5,4),mt(0x1c1226),0,13.5,-4).rotation.y=Math.PI/4;
  const wl=new THREE.MeshBasicMaterial({color:0xffd070}),wd=new THREE.MeshBasicMaterial({color:0x2a2438});
  [[-9,5,1],[-9,10,0],[-9,14,1],[-3.8,6,1],[4,6,0],[8.5,6,1],[11.5,6,0]].forEach(([x,y,l])=>add(new THREE.PlaneGeometry(1.6,2.4),l?wl:wd,x,y,.03));
  add(new THREE.BoxGeometry(3,4.8,.2),mt(0x050308),0,2.4,.02);add(new THREE.BoxGeometry(6,.3,2.4),mt(0x555560),0,.15,1.4);
  doorP=new THREE.Group();doorP.position.set(-1.4,0,.15);ig.add(doorP);
  add(new THREE.BoxGeometry(2.8,4.6,.25),mt(0x6a1a24),1.4,2.3,0,doorP);add(new THREE.SphereGeometry(.14,8,8),mt(0xffd24a,0x553300),2.4,2.3,.2,doorP);
  [[-12,10],[-16,20],[-11,28],[12,12],[16,22],[11,30],[-22,6],[22,8]].forEach(([x,z])=>{add(new THREE.CylinderGeometry(.35,.45,3,8),mt(0x3a2a1a),x,1.5,z);add(new THREE.ConeGeometry(2.4,6,8),mt(0x143020),x,5.5,z)});
  for(let x=-24;x<=24;x+=2){if(Math.abs(x)<3)continue;add(new THREE.BoxGeometry(.25,2,.25),mt(0x222230),x,1,34)}
  add(new THREE.BoxGeometry(21,.15,.15),mt(0x222230),-13.5,1.5,34);add(new THREE.BoxGeometry(21,.15,.15),mt(0x222230),13.5,1.5,34);
  add(new THREE.CylinderGeometry(.55,.5,1.1,12),mt(0x556070),3.2,.55,17);add(new THREE.CylinderGeometry(.6,.6,.12,12),mt(0x667080),3.2,1.15,17);
  add(new THREE.SphereGeometry(.35,8,8),mt(0x0d0d14),4.2,.3,17.7);add(new THREE.SphereGeometry(.3,8,8),mt(0x0d0d14),4.7,.25,17.1);
  const moon=add(new THREE.SphereGeometry(4,16,12),new THREE.MeshBasicMaterial({color:0xe8f0ff,fog:false}),-30,34,-70);
  const gs=new THREE.Sprite(new THREE.SpriteMaterial({map:glowT,blending:THREE.AdditiveBlending,transparent:true,depthWrite:false,fog:false}));gs.scale.set(26,26,1);gs.position.copy(moon.position);ig.add(gs);
  const sp=new Float32Array(600);for(let i=0;i<200;i++){sp[i*3]=(Math.random()-.5)*200;sp[i*3+1]=14+Math.random()*50;sp[i*3+2]=-30-Math.random()*50}
  const sg=new THREE.BufferGeometry();sg.setAttribute('position',new THREE.BufferAttribute(sp,3));ig.add(new THREE.Points(sg,new THREE.PointsMaterial({color:0xffffff,size:.9,fog:false})));
  const ml=new THREE.PointLight(0x7f9cff,.8,120);ml.position.set(-20,30,10);ig.add(ml);const dl=new THREE.PointLight(0xffa060,1.1,22);dl.position.set(0,4.5,4);ig.add(dl);
  pl=new THREE.Group();pl.legs=[];pl.visible=false;pl.scale.setScalar(.95);ig.add(pl);
  [-1,1].forEach(s=>pl.legs.push(add(new THREE.BoxGeometry(.22,.6,.22),mt(0x23344a),s*.16,.3,0,pl)));
  add(new THREE.CylinderGeometry(.32,.4,1,10),mt(0x2aa6a0),0,1.1,0,pl);add(new THREE.SphereGeometry(.28,12,10),mt(0xf0c8a0),0,1.8,0,pl);
  add(new THREE.SphereGeometry(.31,12,8,0,Math.PI*2,0,Math.PI/2),mt(0xe8453c),0,1.86,0,pl);add(new THREE.BoxGeometry(.45,.6,.25),mt(0x333333),0,1.15,-.36,pl);
  [-1,1].forEach(s=>add(new THREE.SphereGeometry(.04,6,6),mt(0x000000),s*.1,1.82,.26,pl));
  for(let i=0;i<8;i++){const p=new THREE.Mesh(new THREE.SphereGeometry(.45,8,8),new THREE.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:0,fog:false}));p.visible=false;p.userData.a=i/8*6.28;ig.add(p);puffs.push(p)}}
function startIntro(){
  if(!ig)buildIntro();
  ig.visible=true;intro={t:0};playing=false;unlockMouse();
  $('ov').style.display='none';$('hud').style.display='none';$('skip').style.display='block';$('lbt').style.display=$('lbb').style.display='block';$('cap').style.opacity=0;
  scene.background.setHex(0x070b18);scene.fog.color.setHex(0x070b18);scene.fog.density=.012;amb.color.setHex(0x4a5a90);amb.intensity=.75;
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
  pl.visible=T>1.8&&T<9.2;pl.position.set(px,Math.abs(Math.sin(T*9))*.06,pz);pl.rotation.y=T<7.8?Math.PI:Math.PI/2;
  pl.legs.forEach((l,j)=>{l.rotation.x=Math.sin(T*9+j*Math.PI)*.6});
  let tx=0,tz=1.2,tr=0,tw=false;
  if(T>=8.4&&T<11.6){const k=(T-8.4)/3.2;tx=2*k;tz=1.5+14.4*k;tw=true}
  else if(T>=11.6&&T<13){tx=2;tz=15.9}
  else if(T>=13){const k=clamp((T-13)/3.3,0,1);tx=2-2*k;tz=15.9-14.7*k;tr=Math.PI;tw=true}
  tq.g.visible=T>=8.2&&T<16.4;tq.g.position.set(IX+tx,0,tz);tq.g.rotation.set(T>11.6&&T<12.8?.3*Math.sin((T-11.6)/1.2*Math.PI):0,tr,0);
  tq.walk+=dt*(tw?4.5:0);const sw=tw?Math.sin(tq.walk*2.2)*.6:0;tq.legL.rotation.x=sw;tq.legR.rotation.x=-sw;tq.armR.rotation.x=-1.35+Math.sin(T*5)*.12;
  tq.clouds.forEach((cl,j)=>{const an=T*1.5+j*.9;cl.position.set(.65+Math.cos(an)*.5,1.1+Math.sin(an*1.3)*.4,.9+Math.sin(an)*.5);cl.scale.setScalar(1+.3*Math.sin(T*3+j))});
  const dop=T<12?clamp((T-7.6)/.7,0,1):1-clamp((T-16.2)/.7,0,1);doorP.rotation.y=-1.6*dop;
  const pt=T-9.2;puffs.forEach(p=>{const on=pt>0&&pt<.9;p.visible=on;if(on){const r=.3+pt*2.4;p.position.set(2.2+Math.cos(p.userData.a)*r,.9+Math.sin(p.userData.a*2)*.3+pt*.6,17.4+Math.sin(p.userData.a)*r);p.scale.setScalar(.6+pt*1.8);p.material.opacity=.7*(1-pt/.9)}});
  if(!c.m&&T>=9.2){c.m=1;beep(500,.15,'triangle',.08);beep(300,.3,'sine',.08)}
  const bk=clamp((T-9.2)/.4,0,1);let bx=2.2,by=0,bz=17.4,bs=bk;
  if(T>=12.4){const k=clamp((T-12.4)/.6,0,1),hx=tx+Math.sin(tr)*.9,hz=tz+Math.cos(tr)*.9;bx+=(hx-bx)*k;bz+=(hz-bz)*k;by=(1.1+Math.sin(T*8)*.05)*k;bs=bk*(1-.2*k)}
  if(T>16.4)bs=0;
  bagG.position.set(IX+bx,by,bz);bagG.scale.setScalar(Math.max(.001,bs));bagG.rotation.z=T>=12.4?Math.sin(T*6)*.15:0;
  const cn=CAP.find(x=>T>=x[0]&&T<x[1]),cap=$('cap');
  if(cn){if(cap.textContent!==cn[2])cap.textContent=cn[2];cap.style.opacity=1}else cap.style.opacity=0;
  $('blk').style.opacity=clamp((T-16.9)/.9,0,1);
  if(T>=17.6&&!c.card){c.card=1;$('blkt').innerHTML='<b>'+chN(1)+'</b>TQ stole every clean sock in town.'+objCard('Find the 5 stolen socks, then reach the green door. Don’t get caught.')}
  if(T>=18.2)$('blkt').style.opacity=1;
  if(T>24.5)endIntro()}
function showMenu(){menu=true;$('ttl').textContent=UI.title;$('sub').textContent=MENU_SUB;$('go').textContent=UI.play;$('oquit').style.display='none';$('xm').style.display='';$('go').style.display='';$('tut').style.display='';$('ctl').style.display='';$('chs').style.display='none';const v=$('ver');if(v)v.style.display='';$('ov').style.display='flex'}
function pause(){if(paused||!(playing||intro||fin)||$('ov').style.display==='flex')return;paused=true;pauseT=performance.now();$('pause').style.display='flex';if(document.pointerLockElement&&document.exitPointerLock)document.exitPointerLock()}
function resume(){paused=false;$('pause').style.display='none';if(playing&&!intro&&!fin&&!cut)lock()}
function openTut(){$('tutm').style.display='flex'}
function closeTut(){$('tutm').style.display='none'}
function escKey(){if($('tutm').style.display==='flex'){closeTut();return}if(paused){if(performance.now()-pauseT>350)resume()}else pause()}
function quit(){
  paused=false;$('pause').style.display='none';if(intro)cleanIntro();if(fin)cleanEnd();
  if(cut&&cut.k==='c2')cleanC2();if(cut&&cut.k==='dm')cleanDm();if(cut&&cut.k==='gl')cleanGl();cut=null;lk=null;phase=0;reset();playing=false;$('skip').style.display='none';
  $('msg').style.opacity=0;$('bang').classList.remove('pop');$('blk').style.transition='none';$('blk').style.opacity=0;$('blkt').style.opacity=0;showMenu()}
$('tut').onclick=openTut;$('ptut').onclick=openTut;$('tclose').onclick=closeTut;$('pres').onclick=resume;$('pquit').onclick=quit;
$('skip').onclick=()=>{if(paused)return;if(fin)(fin.ch2?endEnd2:endEnd)();else if(cut&&cut.k==='c2')endC2();else if(cut&&cut.k==='dm')endDm();else if(cut&&cut.k==='gl')endGl();else if(intro){$('blk').style.transition='none';$('blk').style.opacity=1;endIntro()}};
let rel=false,lockT=-9999,gestureTry=false,lockFail=false;
function autoLock(){if(playing&&!paused&&!cut&&!document.pointerLockElement&&performance.now()-lockT>1000){lockT=performance.now();gestureTry=true;lock()}}
function unlockMouse(){if(document.pointerLockElement&&document.exitPointerLock){rel=true;document.exitPointerLock()}}
document.addEventListener('pointerlockchange',()=>{if(!document.pointerLockElement&&!rel)pause();rel=false});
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
    if(alarmCd<=0&&Math.hypot(P.x-hx,P.z-hz)<.6)alarm()})}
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
  if(e===tq){const sw=Math.sin(e.walk*2.2)*.6;tq.legL.rotation.x=sw;tq.legR.rotation.x=-sw}else dog.legs.forEach((l,i)=>{l.rotation.x=Math.sin(e.walk*2.5+((i===0||i===3)?0:Math.PI))*.7});
  if(d>28||(d>12&&!los(e.x,e.z,P.x,P.z))||Math.hypot(e.fz[0]-e.x,e.fz[1]-e.z)<2){e.flee=false;e.fl=-2;e.g.visible=false}}
function scareOff(){
  stink=0;sus=0;setStage(0);
  [tq,dog].forEach(e=>{if(e.fl===pf&&los(e.x,e.z,P.x,P.z)&&Math.hypot(e.x-P.x,e.z-P.z)<45){e.flee=true;e.fz=null;e.step=null;e.state='patrol';if(e===tq){setLbl(lblN);tq.sawMorph=false}}else{e.fl=-2;e.arr=0;e.g.visible=false}})}
const DMCAP=[[.9,3.6,'Silence\u2026 finally. You made it out.'],[4.2,7.6,'TQ: \u201cGoing somewhere?\u201d'],[8,11.8,'TQ: \u201cBack to your cell.\u201d']];
function startDm(){
  if(!ig)buildIntro();if(!c2e)buildC2();
  cut={t:0,k:'dm',ev:{}};playing=true;
  $('hud').style.display='none';$('lbt').style.display=$('lbb').style.display='block';$('skip').style.display='block';$('cap').style.opacity=0;$('lock').style.display='none';$('mini').style.display='none';
  $('blk').style.transition='opacity .6s';$('blk').style.opacity=1;flash.intensity=.4;bagG.scale.setScalar(.001)}
function updDm(dt){
  const c=cut;c.t+=dt;const T=c.t;
  if(T<.8)return;
  if(!c.a){c.a=1;worldObjs.forEach(o=>o.visible=false);c2e.visible=true;c2h.visible=false;c2hz.visible=false;c2e.add(pl);pl.visible=true;pl.scale.setScalar(.95);pl.rotation.set(0,0,0);
    tq.g.visible=false;tq.lbl.visible=true;tq.icon.visible=false;dog.g.visible=false;dog.ring.visible=dog.edge.visible=false;
    scene.background.setHex(0x070a14);scene.fog.color.setHex(0x070a14);scene.fog.density=.02;amb.color.setHex(0x4a5a90);amb.intensity=.75;$('blk').style.transition='none'}
  const u=T-.8,ev=(k,tm,f)=>{if(T>=tm&&!c.ev[k]){c.ev[k]=1;f()}};
  const mv=u>.4&&u<3,pz=2.8+3.4*clamp((u-.4)/2.6,0,1);
  pl.position.set(0,(u>3.4&&u<3.7?Math.sin((u-3.4)/.3*Math.PI)*.2:0)+(mv?Math.abs(Math.sin(u*8))*.05:0),pz);pl.rotation.y=0;
  pl.legs.forEach((l,j)=>{l.rotation.x=mv?Math.sin(u*8+j*Math.PI)*.6:0});
  cam.position.set(SX+Math.sin(u*.4)*.05+(T>10.8?(Math.random()-.5)*.15:0),1.75+(T>10.8?(Math.random()-.5)*.15:0),2.4+clamp(u/12,0,1)*.9);cam.lookAt(SX,1.6,16);
  const on=u>=3.2,tz=16-5*clamp((u-3.4)/5,0,1),walking=on&&u>=3.4&&u<8.4;
  tq.g.visible=on;dog.g.visible=on;
  if(on){tq.g.position.set(SX,0,tz);tq.g.rotation.set(0,Math.PI,0);tq.walk+=dt*(walking?2:0);const sw=walking?Math.sin(tq.walk*2.2)*.6:0;tq.legL.rotation.x=sw;tq.legR.rotation.x=-sw;tq.armR.rotation.x=-1.35+Math.sin(T*5)*.12;
    tq.clouds.forEach((cl,j)=>{const an=T*1.5+j*.9;cl.position.set(.65+Math.cos(an)*.5,1.1+Math.sin(an*1.3)*.4,.9+Math.sin(an)*.5);cl.scale.setScalar(1+.3*Math.sin(T*3+j))});
    dog.g.position.set(SX+1.6,0,tz+.8);dog.g.rotation.set(0,Math.PI,0);dog.legs.forEach((l,j)=>{l.rotation.x=walking?Math.sin(T*9+((j===0||j===3)?0:Math.PI))*.7:0});dog.tail.rotation.y=Math.sin(T*12)*.6}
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
  const mt=(c,e)=>new THREE.MeshStandardMaterial({color:c,emissive:e||0,roughness:.9});
  const add=(geo,m,x,y,z,p)=>{const o=new THREE.Mesh(geo,m);o.position.set(x,y,z);(p||c3g).add(o);return o};
  add(new THREE.PlaneGeometry(400,400),mt(0x161f18),0,0,0).rotation.x=-Math.PI/2;
  add(new THREE.BoxGeometry(14,50,14),mt(0x4a505c),0,25,0);add(new THREE.BoxGeometry(16,2,16),mt(0x2a2e36),0,50.5,0);
  const wl=new THREE.MeshBasicMaterial({color:0x2a3040});
  for(let r=0;r<7;r++)for(let i=0;i<3;i++){if(r===5&&i===1)continue;add(new THREE.PlaneGeometry(1.6,2),wl,-4+i*4,6+r*6,7.03)}
  add(new THREE.PlaneGeometry(2.6,3.2),new THREE.MeshBasicMaterial({color:0xffd070}),0,36,7.04);
  add(new THREE.SphereGeometry(5,16,12),new THREE.MeshBasicMaterial({color:0xf0eadf,fog:false}),-40,48,110);
  const sp=new Float32Array(600);for(let i=0;i<200;i++){sp[i*3]=(Math.random()-.5)*300;sp[i*3+1]=20+Math.random()*90;sp[i*3+2]=60+Math.random()*120}
  const sg3=new THREE.BufferGeometry();sg3.setAttribute('position',new THREE.BufferAttribute(sp,3));c3g.add(new THREE.Points(sg3,new THREE.PointsMaterial({color:0xffffff,size:1.1,fog:false})));
  const ml=new THREE.PointLight(0x9fb0ff,.9,300);ml.position.set(-30,50,60);c3g.add(ml);
  c3gl=new THREE.Group();const sh=mt(0xf4f4f4,0x333333);
  add(new THREE.BoxGeometry(7,.1,2.4),sh,0,0,0,c3gl);add(new THREE.CylinderGeometry(.05,.05,7.4,6),mt(0x9aa4b0),0,.1,.4,c3gl).rotation.z=Math.PI/2;
  add(new THREE.CylinderGeometry(.04,.04,2.6,6),mt(0x9aa4b0),0,0,0,c3gl).rotation.x=Math.PI/2;
  c3g.add(c3gl);c3g.visible=false}
function startGlide(){
  if(!ig)buildIntro();if(!c3g)buildGl();
  cut={t:0,k:'gl',ev:{}};playing=true;
  $('hud').style.display='none';$('lbt').style.display=$('lbb').style.display='block';$('skip').style.display='block';$('cap').style.opacity=0;$('lock').style.display='none';$('mini').style.display='none';
  $('blk').style.transition='opacity .6s';$('blk').style.opacity=1;flash.intensity=.4;bagG.scale.setScalar(.001)}
function updGl(dt){
  const c=cut;c.t+=dt;const T=c.t;
  if(T<.8)return;
  if(!c.a){c.a=1;worldObjs.forEach(o=>o.visible=false);c3g.visible=true;c3gl.add(pl);pl.visible=true;pl.scale.setScalar(.7);pl.rotation.set(0,0,0);pl.position.set(0,-1.5,0);
    tq.g.visible=false;dog.g.visible=false;dog.ring.visible=dog.edge.visible=false;
    scene.background.setHex(0x060912);scene.fog.color.setHex(0x060912);scene.fog.density=.006;amb.color.setHex(0x4a5a90);amb.intensity=.8;$('blk').style.transition='none'}
  const u=T-.8,ev=(k,tm,f)=>{if(T>=tm&&!c.ev[k]){c.ev[k]=1;f()}};
  const s2=Math.max(0,u-2.6),gx=Math.sin(s2*.6)*2.5,gy=u<2.6?36:36-s2*1.1,gz=u<2.6?7.6:7.6+s2*7;
  c3gl.position.set(gx,gy,gz);c3gl.rotation.set(.05,0,Math.sin(s2*.7)*.18);c3gl.visible=u>=2;
  if(u<4.8){const k=clamp((u-2)/2.8,0,1);cam.position.set(GX+k*3,14+k*8,34);cam.lookAt(GX,36-k*3,7+k*10)}
  else{cam.position.set(GX+gx+3,gy+3,gz-11);cam.lookAt(GX+gx,gy-.5,gz+10)}
  flash.position.copy(cam.position);
  ev('rustle',2,()=>beep(240,.25,'triangle',.07));ev('jump',3.4,()=>{beep(520,.2,'triangle',.08);beep(330,.5,'sine',.07)});ev('end',11.8,()=>beep(60,.8,'sine',.18));
  const cn=GLCAP.find(x=>T>=x[0]&&T<x[1]),cap=$('cap');
  if(cn){if(cap.textContent!==cn[2])cap.textContent=cn[2];cap.style.opacity=1}else cap.style.opacity=0;
  let bo=0;if(u<1)bo=1-u;else if(T>=11.8)bo=clamp((T-11.8)/.5,0,1);
  $('blk').style.opacity=bo;
  ev('card',12.8,()=>{$('blkt').innerHTML='<b>Out the window!</b>TQ is hunting you from the ground and his wife is flying after you. You can only steer, and you cannot stop sinking.'+objCard('Glide toward your house and land as close as you can, then run inside before they catch you.')});
  if(T>=13.2)$('blkt').style.opacity=1;
  if(T>20)endGl()}
function cleanGl(){cleanC2();if(c3g)c3g.visible=false;if(pl)pl.scale.setScalar(.95)}
function endGl(){$('blk').style.transition='none';$('blk').style.opacity=1;cleanGl();cut=null;gld=true;phase=2;reset();lock();requestAnimationFrame(()=>requestAnimationFrame(()=>{$('blk').style.transition='opacity 1.4s';$('blk').style.opacity=0}))}
// ---------- chapter 2 intro cinematic ----------
const SX=900,HX=1200;let c2e=null,c2h=null,c2p=[],c2l=[],c2g=null,c2hz=null,c2eg=null;
const C2CAP=[[.4,3.4,'Late evening. The school is empty.'],[3.5,7.2,'You stayed behind to find 5 library books.'],[8.4,12,'Everyone has gone home\u2026 hasn\u2019t everyone?'],[12.8,16.8,'Something is following you.'],[17.6,20,'TQ has been stalking you. And he brought the dog.']];
const KF2=[[0,[0,7,62],[0,5,0]],[3.5,[5,3,34],[0,4,0]],[6.8,[3,2.2,14],[0,2.4,0]],[40,[3,2.2,14],[0,2.4,0]]];
function buildC2(){
  c2e=new THREE.Group();c2e.position.set(SX,0,0);scene.add(c2e);
  c2h=new THREE.Group();c2h.position.set(HX,0,0);scene.add(c2h);
  const mt=(c,e)=>new THREE.MeshStandardMaterial({color:c,emissive:e||0,roughness:.9});
  const add=(p,geo,m,x,y,z)=>{const o=new THREE.Mesh(geo,m);o.position.set(x,y,z);p.add(o);return o};
  const B=(w,h,d)=>new THREE.BoxGeometry(w,h,d);
  // exterior: the school at dusk
  add(c2e,new THREE.PlaneGeometry(240,240),mt(0x1d2a1c),0,0,0).rotation.x=-Math.PI/2;
  add(c2e,new THREE.PlaneGeometry(4,64),mt(0x4a4a52),0,.02,32).rotation.x=-Math.PI/2;
  add(c2e,B(40,10,12),mt(0x8a5a4a),0,5,-6);add(c2e,B(42,.8,13),mt(0x3a2a2a),0,10.4,-6);
  add(c2e,B(10,5.5,3),mt(0x9a6a58),0,2.75,1.5);add(c2e,B(11,.5,3.6),mt(0x3a2a2a),0,5.7,1.6);
  add(c2e,B(4,3.4,.3),mt(0x2a1a14),0,1.7,3.05);add(c2e,B(7,.3,2.6),mt(0x666670),0,.15,4.5);
  const wl=new THREE.MeshBasicMaterial({color:0xffd070}),wd=new THREE.MeshBasicMaterial({color:0x1c2234});
  for(let r=0;r<2;r++)for(let i=0;i<8;i++){const x=-17.5+i*5;if(Math.abs(x)<5&&r===0)continue;const lit=(r===1&&(i===1||i===2))||(r===0&&i===6);add(c2e,new THREE.PlaneGeometry(2,2.4),lit?wl:wd,x,r?7.5:3.2,.03)}
  add(c2e,new THREE.CylinderGeometry(.08,.08,10,6),mt(0xbbbbbb),-9,5,7);add(c2e,B(2,1.2,.05),mt(0xc0392b),-8,9.2,7);
  [[-14,10],[-18,22],[-12,32],[14,12],[18,24],[12,34],[-26,6],[26,8]].forEach(([x,z])=>{add(c2e,new THREE.CylinderGeometry(.35,.45,3,8),mt(0x3a2a1a),x,1.5,z);add(c2e,new THREE.ConeGeometry(2.4,6,8),mt(0x143020),x,5.5,z)});
  const moon=add(c2e,new THREE.SphereGeometry(4,16,12),new THREE.MeshBasicMaterial({color:0xf0eadf,fog:false}),-30,34,-70);
  const gc=document.createElement('canvas');gc.width=gc.height=64;const gx=gc.getContext('2d'),gg=gx.createRadialGradient(32,32,0,32,32,32);gg.addColorStop(0,'rgba(255,140,60,.85)');gg.addColorStop(1,'rgba(255,140,60,0)');gx.fillStyle=gg;gx.fillRect(0,0,64,64);
  const hz=new THREE.Sprite(new THREE.SpriteMaterial({map:new THREE.CanvasTexture(gc),blending:THREE.AdditiveBlending,transparent:true,depthWrite:false,fog:false}));hz.scale.set(170,46,1);hz.position.set(0,6,-60);c2e.add(hz);c2hz=hz;
  const sp=new Float32Array(450);for(let i=0;i<150;i++){sp[i*3]=(Math.random()-.5)*200;sp[i*3+1]=18+Math.random()*50;sp[i*3+2]=-30-Math.random()*50}
  const sg2=new THREE.BufferGeometry();sg2.setAttribute('position',new THREE.BufferAttribute(sp,3));c2e.add(new THREE.Points(sg2,new THREE.PointsMaterial({color:0xffffff,size:.9,fog:false})));
  const ml=new THREE.PointLight(0x9fb0ff,.8,200);ml.position.set(-20,30,20);c2e.add(ml);c2eg=new THREE.PointLight(0x7aff3a,0,22);c2e.add(c2eg);
  // interior: a long, dark hallway
  const hm=mt(0xc9ccb0),fm=mt(0x8d9380);
  add(c2h,new THREE.PlaneGeometry(5,56),fm,0,0,14).rotation.x=-Math.PI/2;add(c2h,new THREE.PlaneGeometry(5,56),mt(0x9a9d88),0,6.6,14).rotation.x=Math.PI/2;
  add(c2h,B(.3,6.6,56),hm,-2.65,3.3,14);add(c2h,B(.3,6.6,56),hm,2.65,3.3,14);add(c2h,B(5.6,6.6,.3),hm,0,3.3,-13);
  for(let i=0;i<26;i++){const z=-11+i*2;[-1,1].forEach(sd=>add(c2h,B(.5,2.4,.9),mt((i+(sd>0?1:0))%2?0x3f6d86:0x4a7a5e),sd*2.15,1.2,z))}
  [0,6,12,18,24].forEach(z=>{c2p.push(add(c2h,B(1.2,.1,2.4),new THREE.MeshBasicMaterial({color:0xf4f8ff}),0,6.5,z));const l=new THREE.PointLight(0xdfe8ff,.9,18);l.position.set(0,5,z);c2h.add(l);c2l.push(l)});
  c2g=new THREE.PointLight(0x7aff3a,0,14);c2h.add(c2g);c2e.visible=false;c2h.visible=false}
function startCh2(){
  menu=false;chap=2;gld=false;lvl=1;phase=3;if(!ig)buildIntro();if(!c2e)buildC2();
  $('ov').style.display='none';$('hud').style.display='none';$('lbt').style.display=$('lbb').style.display='block';$('skip').style.display='block';$('cap').style.opacity=0;
  playing=true;cut={t:0,k:'c2',ev:{}};$('blk').style.transition='none';$('blk').style.opacity=1;$('blkt').style.opacity=0;flash.intensity=.4;bagG.scale.setScalar(.001)}
function updC2(dt){
  const c=cut;c.t+=dt;const T=c.t;
  if(!c.a){c.a=1;worldObjs.forEach(o=>o.visible=false);c2e.visible=true;c2h.visible=false;c2hz.visible=true;c2e.add(pl);pl.visible=false;pl.scale.setScalar(.95);pl.rotation.set(0,0,0);
    tq.g.visible=false;tq.lbl.visible=true;tq.icon.visible=false;dog.g.visible=false;dog.ring.visible=dog.edge.visible=false;
    scene.background.setHex(0x2b2140);scene.fog.color.setHex(0x2b2140);scene.fog.density=.012;amb.color.setHex(0x8a7aa8);amb.intensity=.85}
  if(T>=7.4&&!c.b){c.b=1;c2e.visible=false;c2h.visible=true;c2h.add(pl);pl.visible=true;
    scene.background.setHex(0x04060a);scene.fog.color.setHex(0x04060a);scene.fog.density=.05;amb.color.setHex(0x404a66);amb.intensity=.4;tq.armR.rotation.x=-1.35;beep(70,1.2,'sine',.1)}
  const ev=(k,tm,f)=>{if(T>=tm&&!c.ev[k]){c.ev[k]=1;f()}};
  if(T<7.4){
    let i=0;while(i<KF2.length-2&&T>KF2[i+1][0])i++;
    const a=KF2[i],b=KF2[i+1],u=clamp((T-a[0])/(b[0]-a[0]),0,1),e=u*u*(3-2*u),L=(p,q)=>p.map((v,j)=>v+(q[j]-v)*e);
    const cp=L(a[1],b[1]),lp=L(a[2],b[2]);
    cam.position.set(SX+cp[0],cp[1],cp[2]);cam.lookAt(SX+lp[0],lp[1],lp[2]);
    const pz=T<.6?30:30-clamp((T-.6)/6,0,1)*27,mv=T>=.6&&T<6.6;
    pl.visible=T>.2;pl.position.set(0,mv?Math.abs(Math.sin(T*8))*.06:0,pz);pl.rotation.y=Math.PI;
    pl.legs.forEach((l,j)=>{l.rotation.x=mv?Math.sin(T*8+j*Math.PI)*.6:0})
  }else{
    const u=T-7.6,mv=u>0&&u<3.6,pz=2+11*clamp(u/3.6,0,1),tn=clamp((T-16.8)/.6,0,1);
    pl.position.set(0,(T>18.4&&T<18.75?Math.sin((T-18.4)/.35*Math.PI)*.22:0)+(mv?Math.abs(Math.sin(T*8))*.05:0),pz);pl.rotation.y=Math.PI*tn*tn*(3-2*tn);
    pl.legs.forEach((l,j)=>{l.rotation.x=mv?Math.sin(T*8+j*Math.PI)*.6:0});
    cam.position.set(HX+Math.sin(T*.5)*.04,1.65,24-clamp(u/12,0,1)*3);cam.lookAt(HX,1.5,0);
    const on=T>=12.2,tz=-8+11*clamp((T-12.2)/6.2,0,1);
    tq.g.visible=on;dog.g.visible=on;
    if(on){tq.g.position.set(HX,0,tz);tq.g.rotation.set(0,0,0);tq.walk+=dt*2;const sw=Math.sin(tq.walk*2.2)*.6;tq.legL.rotation.x=sw;tq.legR.rotation.x=-sw;tq.armR.rotation.x=-1.35+Math.sin(T*5)*.12;
      tq.clouds.forEach((cl,j)=>{const an=T*1.5+j*.9;cl.position.set(.65+Math.cos(an)*.5,1.1+Math.sin(an*1.3)*.4,.9+Math.sin(an)*.5);cl.scale.setScalar(1+.3*Math.sin(T*3+j))});
      dog.g.position.set(HX+1.3,0,tz+1.8);dog.g.rotation.set(0,0,0);dog.legs.forEach((l,j)=>{l.rotation.x=Math.sin(T*9+((j===0||j===3)?0:Math.PI))*.7});dog.tail.rotation.y=Math.sin(T*9)*.5;
      c2g.position.set(HX-HX,2,tz+1.5)}
    c2g.intensity=T>=13.5?clamp((T-13.5)/3,0,1)*1.3+(T>18.4&&T<18.6?2:0):0;
    const OFF=[13.2,14.4,15.6,16.6,99];
    c2l.forEach((l,k)=>{const off=OFF[k],lit=T<off-.5||(T<off&&Math.sin(T*70)>0);l.intensity=lit?.9:0;c2p[k].material.color.setHex(lit?0xf4f8ff:0x14161c)});
    ev('s1',18.4,()=>{beep(70,.6,'sawtooth',.2);beep(1800,.2,'square',.05)});
    if(T>=13&&T<19.3&&T>=(c.hb||13)){beep(55,.12,'sine',.2);c.hb=T+Math.max(.5,1-(T-13)*.08)}
  }
  flash.position.copy(cam.position);
  const cn=C2CAP.find(x=>T>=x[0]&&T<x[1]),cap=$('cap');
  if(cn){if(cap.textContent!==cn[2])cap.textContent=cn[2];cap.style.opacity=1}else cap.style.opacity=0;
  let bo=0;if(T<.8)bo=1-T/.8;else if(T>=6.6&&T<7.6)bo=T-6.6;else if(T>=7.6&&T<8.4)bo=1-(T-7.6)/.8;else if(T>=19.4)bo=(T-19.4)/.3;
  $('blk').style.opacity=clamp(bo,0,1);
  ev('card',20.2,()=>{$('blkt').innerHTML='<b>'+chN(2)+'</b>'+objCard('Find the 5 library books across both floors, then get out through the east door downstairs.')});
  if(T>=20.6)$('blkt').style.opacity=1;
  if(T>27)endC2()}
function cleanC2(){
  if(c2e)c2e.visible=false;if(c2h)c2h.visible=false;
  if(ig&&pl){ig.add(pl);pl.rotation.set(0,0,0);pl.position.set(0,0,0);pl.visible=false}
  tq.g.visible=true;tq.g.rotation.set(0,0,0);tq.lbl.visible=true;tq.armR.rotation.x=-1.35;
  dog.g.visible=false;dog.g.rotation.set(0,0,0);flash.intensity=1.1;
  ['skip','lbt','lbb'].forEach(k=>$(k).style.display='none');$('cap').style.opacity=0;$('hud').style.display='';$('blkt').style.opacity=0}
function endC2(){
  $('blk').style.transition='none';$('blk').style.opacity=1;
  cleanC2();cut=null;reset();lock();
  requestAnimationFrame(()=>requestAnimationFrame(()=>{$('blk').style.transition='opacity 1.4s';$('blk').style.opacity=0}))}
function showChapters(){$('oquit').style.display='none';$('xm').style.display='';$('ttl').textContent=UI.title;$('sub').textContent=MENU_SUB;$('go').style.display='none';$('tut').style.display='none';$('ctl').style.display='none';$('chs').style.display='flex';const v=$('ver');if(v)v.style.display=''}
// ---------- ending cinematic ----------
const EX=600;let eg=null,elamp=null,etl=null,esun=null,emoon=null,dsocks=[],hw=[],fin=null;
const XP=[-15,-12,-6,0,6,12,16],TT=[.6,1.4,2.7,4,5.3,6.6,7.6];
const CAPE=[[.4,4.2,'By sunrise, you had returned every stolen sock.'],[4.4,7.2,'The whole town slept peacefully again.'],[9.6,12.6,PH.home],[17.2,20.2,'TQ: “You missed one…”'],[22.4,24.6,'TO BE CONTINUED…'],[24.8,27.6,'END OF CHAPTER 1']];
function buildEnd(){
  eg=new THREE.Group();eg.position.set(EX,0,0);scene.add(eg);
  const mt=(c,e)=>new THREE.MeshStandardMaterial({color:c,emissive:e||0,roughness:.9});
  const add=(geo,m,x,y,z)=>{const o=new THREE.Mesh(geo,m);o.position.set(x,y,z);eg.add(o);return o};
  const B=(w,h,d)=>new THREE.BoxGeometry(w,h,d),wall=mt(0x6a5a7a);
  const mkSock=col=>{const g=new THREE.Group(),m=mt(col);const a=new THREE.Mesh(new THREE.CylinderGeometry(.1,.11,.4,10),m),b=new THREE.Mesh(new THREE.BoxGeometry(.18,.12,.28),m);b.position.set(0,-.22,.08);g.add(a,b);return g};
  add(new THREE.PlaneGeometry(12,12),mt(0x5a3a24),0,0,0).rotation.x=-Math.PI/2;
  add(new THREE.PlaneGeometry(12,12),mt(0x3a2a24),0,4.5,0).rotation.x=Math.PI/2;
  add(B(12.6,1.1,.3),wall,0,.55,-6.15);add(B(12.6,1.2,.3),wall,0,3.9,-6.15);add(B(4.4,2.2,.3),wall,-3.8,2.2,-6.15);add(B(4.4,2.2,.3),wall,3.8,2.2,-6.15);
  add(B(12.6,4.5,.3),wall,0,2.25,6.15);add(B(.3,4.5,12.6),wall,-6.15,2.25,0);add(B(.3,4.5,12.6),wall,6.15,2.25,0);add(B(2,3.4,.12),mt(0x6a1a24),3,1.7,5.9);
  add(new THREE.PlaneGeometry(3.2,2.2),new THREE.MeshStandardMaterial({color:0x8ab0ff,transparent:true,opacity:.14,roughness:.1}),0,2.2,-6.02);
  add(B(.7,2.9,.2),mt(0x7a2a3a),-2.1,2.3,-5.85);add(B(.7,2.9,.2),mt(0x7a2a3a),2.1,2.3,-5.85);
  add(new THREE.CircleGeometry(2.2,24),mt(0x7a2a30),0,.01,.5).rotation.x=-Math.PI/2;
  add(B(3.2,.8,1.4),mt(0x2a4a6a),-3.2,.4,-4.8);add(B(3.2,.9,.3),mt(0x24405c),-3.2,1.2,-5.5);add(B(.3,.7,1.4),mt(0x24405c),-4.9,.9,-4.8);add(B(.3,.7,1.4),mt(0x24405c),-1.5,.9,-4.8);
  add(B(2,.55,1),mt(0x3a2414),1.6,.28,-1.4);add(new THREE.SphereGeometry(.55,12,10),mt(0x8a6a3a),1.6,.9,-1.4).scale.y=1.1;
  add(new THREE.CylinderGeometry(.05,.05,2.4,8),mt(0x222222),4.4,1.2,-4.8);add(new THREE.CylinderGeometry(.5,.7,.6,12),new THREE.MeshBasicMaterial({color:0xffc880}),4.4,2.6,-4.8);
  elamp=new THREE.PointLight(0xffb070,0,16);elamp.position.set(4.4,2.4,-4.4);eg.add(elamp);
  add(new THREE.PlaneGeometry(200,200),mt(0x2a3a24),0,-.02,-60).rotation.x=-Math.PI/2;add(new THREE.PlaneGeometry(200,4),mt(0x33343b),0,0,-11.9).rotation.x=-Math.PI/2;
  [-12,-6,0,6,12].forEach((x,k)=>{
    add(B(4.6,3.6,5),mt([0x8a5a5a,0x5a7a8a,0x8a8a5a,0x6a5a8a,0x5a8a6a][k]),x,1.8,-16.7);add(new THREE.ConeGeometry(4,2,4),mt(0x4a2a2a),x,4.6,-16.7).rotation.y=Math.PI/4;
    add(B(1.1,2.1,.12),mt(0x5a3a1a),x,1.05,-14.14);
    hw.push(add(new THREE.PlaneGeometry(1,1.1),new THREE.MeshBasicMaterial({color:0x2a2438}),x+1.5,2.2,-14.19));
    const s=mkSock([0xff4d6d,0x5ef0ff,0xffd24a,0x9dff4a,0xc58bff][k]);s.scale.setScalar(1.7);s.position.set(x-.35,1.45,-14);s.visible=false;eg.add(s);dsocks.push(s)});
  emoon=add(new THREE.SphereGeometry(4,16,12),new THREE.MeshBasicMaterial({color:0xe8f0ff,fog:false}),-18,22,-70);emoon.visible=false;
  esun=new THREE.PointLight(0xffc890,1.3,260);esun.position.set(25,28,-35);eg.add(esun);
  etl=new THREE.PointLight(0x7aff3a,0,12);etl.position.set(0,2.2,-6.4);eg.add(etl)}
function startEnd(){
  if(!ig)buildIntro();if(!eg)buildEnd();
  fin={t:0,ev:{},dl:[],hb:11.5,cx:-20};playing=false;unlockMouse();eg.visible=true;eg.add(pl);pl.visible=true;pl.scale.setScalar(.95);
  tq.g.visible=false;tq.lbl.visible=false;tq.icon.visible=false;bagG.scale.setScalar(.001);dog.g.visible=false;exitG.visible=false;
  elamp.intensity=0;etl.intensity=0;esun.intensity=1.3;emoon.visible=false;dsocks.forEach(s=>s.visible=false);hw.forEach(w=>w.material.color.setHex(0x2a2438));
  $('hud').style.display='none';$('lbt').style.display=$('lbb').style.display='block';$('cap').style.opacity=0;$('lock').style.display='none';$('skip').style.display='block';$('mini').style.display='none';
  scene.background.setHex(0xf2a860);scene.fog.color.setHex(0xf2a860);scene.fog.density=.018;amb.color.setHex(0xffe0c0);amb.intensity=.95;flash.intensity=.15;
  $('blk').style.transition='none';$('blk').style.opacity=1}
function cleanEnd(){
  fin=null;if(eg)eg.visible=false;if(c2e)c2e.visible=false;e2Off();if(ig&&pl){ig.add(pl);pl.rotation.set(0,0,0);pl.visible=false}
  tq.g.visible=true;tq.lbl.visible=true;tq.g.rotation.set(0,0,0);flash.intensity=1.1;
  ['skip','lbt','lbb'].forEach(k=>$(k).style.display='none');$('cap').style.opacity=0;$('hud').style.display=''}
function endEnd(){cleanEnd();phase=0;reset();playing=false;$('msg').style.opacity=0;$('blk').style.transition='none';$('blk').style.opacity=0;end(true)}
function updEnd(dt){
  const c=fin;c.t+=dt;const T=c.t;
  if(T>=8&&!c.n){c.n=1;scene.background.setHex(0x05060d);scene.fog.color.setHex(0x05060d);scene.fog.density=.03;amb.color.setHex(0x3a4470);amb.intensity=.5;esun.intensity=0;elamp.intensity=1;emoon.visible=true;pl.visible=true;pl.rotation.set(0,0,-Math.PI/2);pl.position.set(-4.6,1.2,-4.8);beep(70,1.5,'sine',.1)}
  if(T<8){
    let i=0;while(i<XP.length-2&&T>TT[i+1])i++;
    const t0=TT[i]+.3,u=clamp((T-t0)/(TT[i+1]-t0),0,1),px=XP[i]+(XP[i+1]-XP[i])*u,mv=u>0&&u<1;
    pl.position.set(px,mv?Math.abs(Math.sin(T*14))*.08:0,-12.2);pl.rotation.set(0,Math.PI/2,0);pl.visible=T<7.8;
    pl.legs.forEach((l,j)=>{l.rotation.x=mv?Math.sin(T*14+j*Math.PI)*.8:0});
    for(let k=0;k<5;k++)if(T>=TT[k+1]&&!c.dl[k]){c.dl[k]=1;dsocks[k].visible=true;hw[k].material.color.setHex(0xffd070);beep(700+k*90,.14,'triangle',.07)}
    c.cx+=(px-5-c.cx)*clamp(dt*4,0,1);cam.position.set(EX+c.cx,2.3,-8.2);cam.lookAt(EX+c.cx+6.5,1.7,-13.5)
  }else{
    cam.position.set(EX+Math.sin(T*.4)*.06,1.7+Math.sin(T*.7)*.03,4.2-clamp((T-9)/11,0,1)*1.8);cam.lookAt(EX,1.6,-6);
    pl.position.y=1.2+Math.sin(T*1.6)*.015;
    const rise=clamp((T-13)/3,0,1),er=rise*rise*(3-2*rise),ry=T<15.5?Math.sin(T*1.3)*.35:T<19.4?-.75:-.75*(1-clamp((T-19.4)/.4,0,1));
    tq.g.visible=T>=13&&T<21.6;tq.g.position.set(EX,-2.4+1.65*er,-7.2+.6*clamp((T-16)/4,0,1));tq.g.rotation.set(0,ry,Math.sin(T*.7)*.08);
    tq.armR.rotation.x=-.3;tq.legL.rotation.x=0;tq.legR.rotation.x=0;
    tq.clouds.forEach((cl,j)=>{const an=T*1.5+j*.9;cl.position.set(.65+Math.cos(an)*.5,1.1+Math.sin(an*1.3)*.4,.9+Math.sin(an)*.5);cl.scale.setScalar(1+.3*Math.sin(T*3+j))});
    etl.intensity=T>=21.6?0:clamp((T-13.5)/2,0,1)*1.6*(.8+.2*Math.sin(T*30));
    elamp.intensity=T>=20.3?0:(T>11.5&&Math.sin(T*47)>.8?.15:1)}
  flash.position.copy(cam.position);
  const ev=(k,tm,f)=>{if(T>=tm&&!c.ev[k]){c.ev[k]=1;f()}};
  ev('a',13,()=>beep(90,.8,'sawtooth',.08));ev('b',16,()=>beep(1500,.15,'square',.03));
  ev('k1',18.2,()=>beep(110,.07,'square',.25));ev('k2',18.45,()=>beep(110,.07,'square',.25));
  ev('l',20.3,()=>beep(45,.7,'sawtooth',.2));ev('s',21.6,()=>{beep(35,1,'sawtooth',.22);beep(2000,.25,'square',.06)});
  if(T>=11.5&&T<21.5&&T>=c.hb){beep(55,.12,'sine',.22);setTimeout(()=>beep(50,.1,'sine',.18),180);c.hb=T+Math.max(.55,1.1-(T-11.5)*.06)}
  let bo=0;if(T<1)bo=1-T;else if(T>=7.2&&T<8.2)bo=T-7.2;else if(T>=8.2&&T<9.4)bo=1-(T-8.2)/1.2;else if(T>=21.6)bo=clamp((T-21.6)/.15,0,1);
  $('blk').style.opacity=bo;
  const cn=CAPE.find(x=>T>=x[0]&&T<x[1]),cap=$('cap');
  if(cn){if(cap.textContent!==cn[2])cap.textContent=cn[2];cap.style.opacity=1}else cap.style.opacity=0;
  if(T>28)endEnd()}
// ---------- chapter 2 ending (same format as chapter 1's) ----------
let e2b=null,e2gl=null;
const CAPE2=[[.4,3.6,'By sunrise, all 5 library books were back where they belong.'],[3.8,7.2,'The school was quiet again.'],[9.6,12.6,PH.home],[12.8,16.8,'Something is out there\u2026'],[17.2,20.2,'TQ: \u201cNice flying.\u201d'],[22.4,24.6,'TO BE CONTINUED\u2026'],[24.8,27.6,'END OF CHAPTER 2']];
function e2Off(){if(e2b)e2b.forEach(b=>{b.visible=false});if(e2gl)e2gl.visible=false;wf.g.visible=false;dog.g.rotation.set(0,0,0);dog.g.visible=false}
function startEnd2(){
  if(!ig)buildIntro();if(!eg)buildEnd();if(!c2e)buildC2();
  if(!e2b){e2b=[];[0xc0392b,0x2e86c1,0x27ae60,0x8e44ad,0xe67e22].forEach((col,k)=>{const b=new THREE.Mesh(new THREE.BoxGeometry(.55,.14,.4),new THREE.MeshLambertMaterial({color:col,emissive:0x222222}));b.position.set(-1.6+k*.8,.4,4.5);b.rotation.y=(k-2)*.12;b.visible=false;c2e.add(b);e2b.push(b)})}
  if(!e2gl){e2gl=mkGlider(0xf4f4f4,2.2);e2gl.position.set(EX+5,.2,-2.2);e2gl.rotation.set(0,Math.PI/2,.5);e2gl.visible=false}
  airOff();
  fin={t:0,ev:{},ch2:1,hb:11.5};playing=false;unlockMouse();lk=null;
  worldObjs.forEach(o=>{o.visible=false});c2e.visible=true;c2h.visible=false;c2hz.visible=true;eg.visible=false;c2e.add(pl);pl.visible=false;pl.scale.setScalar(.95);pl.rotation.set(0,0,0);
  tq.g.visible=false;tq.lbl.visible=true;tq.icon.visible=false;bagG.scale.setScalar(.001);dog.g.visible=false;dog.ring.visible=dog.edge.visible=false;exitG.visible=false;
  if(c2eg)c2eg.intensity=0;e2gl.visible=false;e2b.forEach(b=>{b.visible=false});
  $('hud').style.display='none';$('lbt').style.display=$('lbb').style.display='block';$('cap').style.opacity=0;$('lock').style.display='none';$('skip').style.display='block';$('mini').style.display='none';
  scene.background.setHex(0x7a5a86);scene.fog.color.setHex(0x7a5a86);scene.fog.density=.012;amb.color.setHex(0xffd0b0);amb.intensity=.95;flash.intensity=.15;
  $('blk').style.transition='none';$('blk').style.opacity=1}
function updEnd2(dt){
  const c=fin;c.t+=dt;const T=c.t;
  if(T>=7.4&&!c.n){c.n=1;c2e.visible=false;eg.visible=true;eg.add(pl);pl.visible=true;
    scene.background.setHex(0x05060d);scene.fog.color.setHex(0x05060d);scene.fog.density=.03;amb.color.setHex(0x3a4470);amb.intensity=.5;
    esun.intensity=0;elamp.intensity=1;emoon.visible=true;e2gl.visible=true;hw.forEach(w=>w.material.color.setHex(0x2a2438));dsocks.forEach(sk=>{sk.visible=false});
    pl.rotation.set(0,0,-Math.PI/2);pl.position.set(-4.6,1.2,-4.8);beep(70,1.5,'sine',.1)}
  if(T<7.4){
    let i=0;while(i<KF2.length-2&&T>KF2[i+1][0])i++;
    const a=KF2[i],b=KF2[i+1],u=clamp((T-a[0])/(b[0]-a[0]),0,1),e=u*u*(3-2*u),L=(p,q)=>p.map((v,j)=>v+(q[j]-v)*e);
    const cp=L(a[1],b[1]),lp=L(a[2],b[2]);cam.position.set(SX+cp[0],cp[1],cp[2]);cam.lookAt(SX+lp[0],lp[1],lp[2]);
    const mv=T>=.6&&T<5.6,pz=T<.6?30:30-clamp((T-.6)/5,0,1)*23.2;
    pl.visible=T>.2;pl.position.set(0,mv?Math.abs(Math.sin(T*8))*.06:0,pz);pl.rotation.y=Math.PI;
    pl.legs.forEach((l,j)=>{l.rotation.x=mv?Math.sin(T*8+j*Math.PI)*.6:0});
    e2b.forEach((bk,k)=>{if(T>=5+k*.35&&!bk.visible){bk.visible=true;beep(600+k*80,.12,'triangle',.07)}})
  }else{
    cam.position.set(EX+Math.sin(T*.4)*.06,1.7+Math.sin(T*.7)*.03,4.2-clamp((T-9)/11,0,1)*1.8);cam.lookAt(EX,1.6,-6);
    pl.position.y=1.2+Math.sin(T*1.6)*.015;
    const on=T>=13&&T<21.6,rise=clamp((T-13)/3,0,1),er=rise*rise*(3-2*rise),lean=.6*clamp((T-16)/4,0,1);
    const ry=T<15.5?Math.sin(T*1.3)*.35:T<19.4?-.75:-.75*(1-clamp((T-19.4)/.4,0,1));
    tq.g.visible=on;wf.g.visible=on;dog.g.visible=on;
    tq.g.position.set(EX-.9,-2.4+1.65*er,-7.2+lean);tq.g.rotation.set(0,ry,Math.sin(T*.7)*.08);
    wf.g.position.set(EX+.9,-2.35+1.6*er,-7.2+lean);wf.g.rotation.set(0,-ry*.8,Math.sin(T*.6+1)*.08);
    dog.g.position.set(EX,-2.3+1.9*er,-7);dog.g.rotation.set(0,0,0);
    tq.armR.rotation.x=-.3;tq.legL.rotation.x=0;tq.legR.rotation.x=0;wf.armR.rotation.x=-.3;wf.legL.rotation.x=0;wf.legR.rotation.x=0;
    [tq,wf].forEach(o=>o.clouds.forEach((cl,j)=>{const an=T*1.5+j*.9;cl.position.set(.65+Math.cos(an)*.5,1.1+Math.sin(an*1.3)*.4,.9+Math.sin(an)*.5);cl.scale.setScalar(1+.3*Math.sin(T*3+j))}));
    dog.tail.rotation.y=Math.sin(T*10)*.6;
    etl.intensity=T>=21.6?0:clamp((T-13.5)/2,0,1)*1.6*(.8+.2*Math.sin(T*30));
    elamp.intensity=T>=20.3?0:(T>11.5&&Math.sin(T*47)>.8?.15:1)}
  flash.position.copy(cam.position);
  const ev=(k,tm,f)=>{if(T>=tm&&!c.ev[k]){c.ev[k]=1;f()}};
  ev('a',13,()=>beep(90,.8,'sawtooth',.08));ev('g',15.5,()=>beep(110,.6,'sawtooth',.1));ev('b',16,()=>beep(1500,.15,'square',.03));
  ev('k1',18.2,()=>beep(110,.07,'square',.25));ev('k2',18.45,()=>beep(110,.07,'square',.25));
  ev('l',20.3,()=>beep(45,.7,'sawtooth',.2));ev('s',21.6,()=>{beep(35,1,'sawtooth',.22);beep(2000,.25,'square',.06)});
  if(T>=11.5&&T<21.5&&T>=c.hb){beep(55,.12,'sine',.22);setTimeout(()=>beep(50,.1,'sine',.18),180);c.hb=T+Math.max(.55,1.1-(T-11.5)*.06)}
  let bo=0;if(T<1)bo=1-T;else if(T>=6.6&&T<7.6)bo=T-6.6;else if(T>=7.6&&T<8.4)bo=1-(T-7.6)/.8;else if(T>=21.6)bo=clamp((T-21.6)/.15,0,1);
  $('blk').style.opacity=clamp(bo,0,1);
  const cn=CAPE2.find(x=>T>=x[0]&&T<x[1]),cap=$('cap');
  if(cn){if(cap.textContent!==cn[2])cap.textContent=cn[2];cap.style.opacity=1}else cap.style.opacity=0;
  if(T>28)endEnd2()}
function endEnd2(){cleanEnd();gld=false;phase=0;reset();playing=false;$('msg').style.opacity=0;$('blk').style.transition='none';$('blk').style.opacity=0;end(true,'ch2');}
