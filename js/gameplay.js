// ---------- state ----------
const P={x:6,z:6};let yaw=-2.36,pitch=0,bag=false,bagK=0,stink=0,got=0,playing=false,t=0,msgT=0,exitOpen=false;
const keys={};let hop=0,nextBeep=0,sus=0,moving=false,stam=100,tired=false,phase=0,items=bottles,nextBeep2=0,pf=0;
function say(s,col='#fff',d=2.6){const m=$('msg');m.textContent=s;m.style.color=col;m.style.opacity=1;msgT=d}
function pickWp(){let c,r;const pr=phase===1;if(!pr&&Math.random()<.45){[c,r]=cellOf(P.x,P.z)}else{do{c=Math.random()*C|0;r=pr?1+(Math.random()*7|0):Math.random()*R|0}while(M[r][c]!=='.')}tq.wp=ctr(c,r)}
function nm(){return tq.wife?'TQ’s wife':'TQ'}
function fam(){return phase===3&&lvl===4?'TQ family':nm()}
function setLbl(m){tq.lbl.material.map=tq.wife?(m===lblR?lblWR:lblWN):m;tq.lbl.material.needsUpdate=true}
const JRS=6;let agD=1e9;
function disg(){return phase===3&&lvl===4&&exitOpen}
function mkPerson(suit,hat,sc,tag){const g=new THREE.Group(),M=c=>new THREE.MeshLambertMaterial({color:c,emissive:0x1a1a1a}),bx=(w,h,d,c,x,y,z)=>{const o=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),M(c));o.position.set(x,y,z);g.add(o);return o};
  const lg=x=>{const q=new THREE.Group();q.position.set(x,1,0);g.add(q);const o=new THREE.Mesh(new THREE.BoxGeometry(.35,1,.35),M(0x15101c));o.position.y=-.5;q.add(o);return q},ag=x=>{const q=new THREE.Group();q.position.set(x,2.15,0);g.add(q);const o=new THREE.Mesh(new THREE.BoxGeometry(.28,.95,.28),M(suit));o.position.y=-.45;q.add(o);return q};
  const legL=lg(-.25),legR=lg(.25),armL=ag(-.68),armR=ag(.68);bx(1,1.2,.55,suit,0,1.6,0);
  const hd=new THREE.Mesh(new THREE.SphereGeometry(.38,12,10),M(0xe8b48a));hd.position.y=2.55;g.add(hd);
  const h=new THREE.Mesh(new THREE.ConeGeometry(.4,.7,10),M(hat));h.position.y=3.1;g.add(h);
  const sp=new THREE.Sprite(new THREE.SpriteMaterial({map:label(tag[0],tag[1]),transparent:true,fog:false}));sp.scale.set(2.6,.9,1);sp.position.y=4.2;g.add(sp);
  g.scale.setScalar(sc);g.visible=false;scene.add(g);return{g,legL,legR,armL,armR}}
function cloneTQ(){const o=[],c=[],cl=tqModel.g.clone(true);tqModel.g.traverse(x=>o.push(x));cl.traverse(x=>c.push(x));const mp=x=>c[o.indexOf(x)];
  [tqModel.lbl,tqModel.icon,...tqModel.clouds].forEach(x=>{const y=mp(x);if(y)y.visible=false});XM.h.forEach(x=>{const y=mp(x);if(y)y.visible=!XMAS});XM.o.forEach(x=>{const y=mp(x);if(y)y.visible=XMAS});
  cl.visible=false;scene.add(cl);return{g:cl,legL:mp(tqModel.legL)||{rotation:{}},legR:mp(tqModel.legR)||{rotation:{}}}}
const jr=Object.assign({x:0,z:0,fl:1,state:'patrol',wp:[0,0],pt:0,step:null,walk:0,chaseT:0,last:[0,0],conf:0,mv:false},mkPerson(0xff8a1f,0x2a6ad8,.72,['TQ JUNIOR','#ffd24a']));
const gd=Object.assign({x:0,z:0,fl:0,state:'post',pt:0,step:null,walk:0,chaseT:0,last:[0,0],post:[0,0],waved:false,mv:false},cloneTQ());
function mkPa(){const o=[],c=[],cl=tqModel.g.clone(true);tqModel.g.traverse(x=>o.push(x));cl.traverse(x=>c.push(x));const mp=x=>c[o.indexOf(x)];
  [tqModel.lbl,tqModel.icon,...tqModel.clouds,...XM.h,...XM.o].forEach(x=>{const y=mp(x);if(y)y.visible=false});
  cl.traverse(x=>{if(x.isMesh&&x.material){x.material=x.material.clone();if(x.material.color)x.material.color.multiplyScalar(.4);if(x.material.emissive)x.material.emissive.setHex(0)}});
  const wh=new THREE.MeshLambertMaterial({color:0x6a6a72}),pt=(g,m,x,y,z,sx,sy,sz)=>{const e=new THREE.Mesh(g,m);e.position.set(x,y,z);e.scale.set(sx,sy,sz);cl.add(e)};
  pt(new THREE.SphereGeometry(.14,6,6),wh,-.34,2.62,0,1,1.3,1);pt(new THREE.SphereGeometry(.14,6,6),wh,.34,2.62,0,1,1.3,1);pt(new THREE.SphereGeometry(.2,6,6),wh,0,2.92,-.05,1.5,.6,1.3);pt(new THREE.BoxGeometry(.3,.07,.1),wh,0,2.38,.34,1,1,1);
  pt(new THREE.BoxGeometry(.06,1.7,.06),new THREE.MeshLambertMaterial({color:0x2a1a0e}),.75,.85,.4,1,1,1);
  cl.scale.setScalar(.66);cl.visible=false;scene.add(cl);return cl}
const pa=mkPa();
function jrPick(){let c,r;do{c=Math.random()*C|0;r=Math.random()*R|0}while(M[r][c]!=='.');jr.wp=ctr(c,r)}
function initAgents(){jr.g.visible=gd.g.visible=pa.visible=false;MN.forEach(m=>{m.g.visible=m.beam.visible=false;m.act=false});agD=1e9;
  if(bun===2&&phase===3){let ei=0;MN.forEach(m=>{if(m.k!=='elf')return;m.act=true;m.fl=ei++%2;const G=FL1[m.fl];let c,r;do{c=Math.random()*G[0].length|0;r=Math.random()*G.length|0}while(G[r][c]!=='.');const q=ctr(c,r);m.x=q[0];m.z=q[1];m.wp=[0,0];m.step=null;m.cd=0});
    {const G=FL1[1];let c,r;do{c=Math.random()*G[0].length|0;r=Math.random()*G.length|0}while(G[r][c]!=='.'||Math.hypot(c-11,r-7)<6);const q=ctr(c,r);jr.x=q[0];jr.z=q[1];jr.fl=1;jr.state='patrol';jr.step=null;jr.conf=0;jrPick()}}
  if(!(phase===3&&lvl===4&&!bun))return;
  let q=ctr(8,5);jr.x=q[0];jr.z=q[1];jr.fl=1;jr.state='patrol';jr.step=null;jr.conf=0;jrPick();
  q=ctr(13,8);gd.x=q[0]+CS*2.7;gd.z=q[1];gd.fl=0;gd.state='post';gd.step=null;gd.waved=false;gd.warn=0;
  let si=0;MN.forEach(m=>{if(m.k!=='sock')return;m.act=true;m.fl=si++%2;const G=FL4[m.fl];let c,r;do{c=Math.random()*15|0;r=Math.random()*15|0}while(G[r][c]!=='.');const q2=ctr(c,r);m.x=q2[0];m.z=q2[1];m.wp=[0,0];m.step=null;m.cd=0})}
function updJr(dt){
  const hid=bagK>.7||disg(),d=Math.hypot(P.x-jr.x,P.z-jr.z),see=!hid&&d<22&&los(jr.x,jr.z,P.x,P.z);
  if(see){if(jr.state!=='chase'){say('TQ Junior spotted you! He is FAST!','#ff5470',2.6);bang()}jr.state='chase';jr.chaseT=5;jr.last=[P.x,P.z]}
  else if(jr.state==='chase'){if(hid&&d<16&&los(jr.x,jr.z,P.x,P.z)){jr.state='fooled';jr.conf=3.5;say('Junior fell for it! He thinks you are just a present…','#ffe14a',2.6)}else{jr.chaseT-=dt;if(jr.chaseT<=0){jr.state='patrol';jrPick()}}}
  let sp=0,tg;
  if(jr.state==='chase'){tg=see?[P.x,P.z]:jr.last;sp=JRS}
  else if(jr.state==='fooled'){jr.conf-=dt;jr.g.rotation.y+=dt*3;if(jr.conf<=0){jr.state='patrol';jrPick()}}
  else{tg=jr.wp;sp=2.6;if(Math.hypot(tg[0]-jr.x,tg[1]-jr.z)<1.2)jrPick()}
  jr.mv=sp>0;if(sp>0)steer(jr,tg,sp,dt);
  if(!hid&&d<1.3)end(false,'jr')}
function updGd(dt){
  const d=Math.hypot(P.x-gd.x,P.z-gd.z),dg=disg(),dd=Math.hypot(P.x-exitP[0],P.z-exitP[1]);gd.warn=Math.max(0,(gd.warn||0)-dt);
  if(dg&&d<10&&!gd.waved){gd.waved=true;say('TQ: “Junior? Off you go, kid.”','#7CFF9A',3.5)}
  if(!dg&&dd<7&&gd.warn<=0){gd.warn=9;say('TQ is waiting right outside! Without Junior’s clothes he would catch you.','#ff5470',3.2);beep(150,.25,'sawtooth',.07)}
  gd.g.rotation.y=-Math.PI/2;gd.mv=false}
const MN=[];
function mkMinion(elf){const g=new THREE.Group(),M=c=>new THREE.MeshLambertMaterial({color:c,emissive:0x1a1a1a}),bx=(w,h,d,c,x,y,z)=>{const o=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),M(c));o.position.set(x,y,z);g.add(o);return o},ball=(r,c,x,y,z)=>{const o=new THREE.Mesh(new THREE.SphereGeometry(r,8,8),M(c));o.position.set(x,y,z);g.add(o);return o};
  const pv=(x,y,w,h,d,c)=>{const q=new THREE.Group();q.position.set(x,y,0);g.add(q);const o=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),M(c));o.position.y=-h/2;q.add(o);return q};
  let legL,legR,armL,armR;
  if(elf){legL=pv(-.15,.7,.18,.7,.22,0x2a7a3a);legR=pv(.15,.7,.18,.7,.22,0x2a7a3a);armL=pv(-.4,1.38,.14,.55,.14,0x2aa84a);armR=pv(.4,1.38,.14,.55,.14,0x2aa84a);bx(.62,.7,.4,0x2aa84a,0,1.05,0);bx(.66,.12,.44,0xd8202a,0,.8,0);ball(.3,0xe8b48a,0,1.65,0);
    [-1,1].forEach(sd=>{const e=new THREE.Mesh(new THREE.ConeGeometry(.08,.3,6),M(0xe8b48a));e.position.set(sd*.34,1.72,0);e.rotation.z=-sd*1.3;g.add(e)});
    const h=new THREE.Mesh(new THREE.ConeGeometry(.3,.7,8),M(0xd8202a));h.position.set(0,2.15,-.03);g.add(h);ball(.08,0xffffff,0,2.5,-.03)}
  else{armL=pv(-.4,1.4,.12,.5,.12,0xf4f4f4);armR=pv(.4,1.4,.12,.5,.12,0xf4f4f4);bx(.6,1.5,.6,0xf4f4f4,0,.95,0);bx(.66,.22,.66,0xd8202a,0,1.78,0);bx(.64,.2,.64,0xd8202a,0,1.4,0);bx(.64,.2,.64,0xd8202a,0,.8,0);bx(.6,.4,1,0xf4f4f4,0,.25,.35)}
  const ey=elf?1.7:1.1;[-1,1].forEach(sd=>{const e=new THREE.Mesh(new THREE.SphereGeometry(.11,8,8),new THREE.MeshBasicMaterial({color:0xff2020}));e.position.set(sd*(elf?.1:.16),ey,elf?.27:.32);g.add(e)});
  const beam=new THREE.Mesh(new THREE.BoxGeometry(1,.07,.07),new THREE.MeshBasicMaterial({color:0xff2a2a,transparent:true,opacity:.85,fog:false}));scene.add(beam);scene.add(g);g.visible=beam.visible=false;
  return{g,beam,legL,legR,armL,armR,k:elf?'elf':'sock',ey,act:false,x:0,z:0,fl:0,wp:[0,0],pt:0,step:null,walk:0,cd:0,ph:Math.random()*6}}
for(let i=0;i<6;i++)MN.push(mkMinion(false));for(let i=0;i<6;i++)MN.push(mkMinion(true));
function minionAlert(m){alarm(m.k==='elf'?'An elf saw you! Everyone knows where you are!':'A sock minion saw you! Everyone knows where you are!');
  if((lvl===4&&!bun)||bun===2){if(jr.fl===pf){jr.state='chase';jr.chaseT=6;jr.last=[P.x,P.z]}}
  if(lvl===4&&!bun&&gd.fl===pf&&!disg()){gd.state='chase';gd.chaseT=6;gd.last=[P.x,P.z]}}
function updMinions(dt){MN.forEach(m=>{const on=m.act&&m.fl===pf;m.g.visible=m.beam.visible=on;if(!on)return;
  if(!m.wp[0]||Math.hypot(m.wp[0]-m.x,m.wp[1]-m.z)<1.2){let c,r;do{c=Math.random()*C|0;r=Math.random()*R|0}while(M[r][c]!=='.');m.wp=ctr(c,r)}
  steer(m,m.wp,m.k==='elf'?2.4:2.1,dt);{const w=Math.sin(m.walk*2.4)*.7;if(m.legL){m.legL.rotation.x=w;m.legR.rotation.x=-w}m.armL.rotation.x=-w;m.armR.rotation.x=w}m.g.position.set(m.x,Math.abs(Math.sin(m.walk*1.6))*.15,m.z);
  const an=Math.PI/2-m.g.rotation.y+Math.sin(t*1.6+m.ph)*.5,dx=Math.cos(an),dz=Math.sin(an);let len=0;while(len<14&&!solid(m.x+dx*(len+.5),m.z+dz*(len+.5)))len+=.5;
  m.beam.scale.x=Math.max(.2,len);m.beam.position.set(m.x+dx*len/2,m.ey,m.z+dz*len/2);m.beam.rotation.y=-an;
  m.cd-=dt;const k=clamp((P.x-m.x)*dx+(P.z-m.z)*dz,0,len);
  if(m.cd<=0&&Math.hypot(P.x-(m.x+dx*k),P.z-(m.z+dz*k))<.6){m.cd=8;minionAlert(m)}})}
function jrTick(dt){jr.g.visible=jr.fl===pf;if(jr.fl===pf){updJr(dt);if(playing){jr.g.position.set(jr.x,0,jr.z);const w=jr.mv?Math.sin(jr.walk*2.2)*.6:0;jr.legL.rotation.x=w;jr.legR.rotation.x=-w}}if(playing)updMinions(dt)}
function agentsTick(dt){
  jr.g.visible=jr.fl===pf;gd.g.visible=gd.fl===pf;if(jr.fl===pf)updJr(dt);if(playing&&gd.fl===pf)updGd(dt);
  updMinions(dt);
  [jr,gd].forEach(a=>{if(a.g.visible){a.g.position.set(a.x,0,a.z);const w=a.mv?Math.sin(a.walk*2.2)*.6:0;a.legL.rotation.x=w;a.legR.rotation.x=-w}})}
function xmasMode(on){XM.o.forEach(o=>o.visible=on);XM.h.forEach(o=>o.visible=!on);XM.m.forEach(([m,a,b])=>m.color.setHex(on?a:b))}
function reset(){lockSnow(false);gas=bun===3?15:0;if(typeof runG!=='undefined'&&runG){runG.visible=false;if(pl&&ig&&pl.parent===runG)ig.add(pl)}xmasMode(XMAS);$('c').style.filter=(phase===3&&lvl===3&&!bun)?'sepia(.8) saturate(1.6) hue-rotate(-10deg) brightness(1.08)':'';lockFail=false;
  airOff();useModel((phase===3&&(lvl===2||lvl===4))||bun===1);if(bun===1||(phase===3&&lvl===4)){tq.vis=22;tq.watch=16;tq.cmax=4}alarmCd=3;sirenT=0;if(phase===3){FL=lvl===2?FL2:lvl===3?FL3:lvl===4?FL4:FL1;STAIRS=lvl===2?ST2:lvl===4?ST4:ST1}pf=phase===3?1:0;buildWorld(phase);initAgents();const pr=phase===1,sc=phase===3,sp0=sc?(lvl===2?ctr(10,8):lvl===4?ctr(4,9):ctr(11,7)):pr?ctr(8,4):phase===2?[10,10]:[6,6];P.x=sp0[0];P.z=sp0[1];yaw=sc?(lvl===2?0:-1.57):pr?0:-2.36;pitch=0;bag=false;bagK=0;stink=0;got=0;exitOpen=false;exitP=sc?(lvl===2?ctr(19,8):lvl===4?ctr(13,8):ctr(21,7)):pr?ctr(19,8):ctr(13,8);const st=phase===2;exitG.position.set(st?HOME[0]-1.8:exitP[0],0,st?HOME[1]:exitP[1]);exitG.visible=st&&bun!==3;exitG.children[0].material.color.setHex(sc&&lvl===2?0xaee4ff:st?0xffd24a:0x4dff6a);exitG.children[0].position.y=sc&&lvl===2?2.4:1.6;exitG.children[0].scale.set(1,sc&&lvl===2?.55:1,1);beam.material.color.setHex(st?0xffd24a:0x4dff6a);beam.scale.y=st?3:1;beam.position.set(st?1.8:0,H*beam.scale.y/2,0);homeLbl.visible=st;items=phase===2?[]:sc?(lvl===2?pparts:pbooks):pr?pkeys:bottles;
  bottles.forEach(b=>{b.got=false;b.g.visible=phase===0;b.gx.visible=bun===1;b.g.children.forEach(o=>{if(o!==b.gx&&o.type!=='Sprite')o.visible=bun!==1})});pkeys.forEach(k=>{k.got=false;k.g.visible=pr});pbooks.forEach((b,i)=>{if(lvl===4){const c=CL4[i],q=ctr(c[0],c[1]);b.x=q[0];b.z=q[1];b.fl=c[2];b.g.position.x=q[0];b.g.position.z=q[1]}else if(b.o){b.x=b.o[0];b.z=b.o[1];b.fl=b.o[2];b.g.position.x=b.o[3];b.g.position.z=b.o[4]}b.got=false;b.g.visible=sc&&lvl!==2&&b.fl===pf;b.sk.visible=lvl===3&&!bun;b.toy.visible=bun===2;b.cl.visible=lvl===4&&!bun;b.g.children[0].visible=b.g.children[1].visible=lvl<3&&!bun});pparts.forEach(k=>{k.gx.visible=!!bun;k.g.children.forEach(o=>{if(o!==k.gx&&o.type!=='Sprite')o.visible=!bun})});pparts.forEach(b=>{b.got=false;b.g.visible=sc&&lvl===2&&b.fl===pf});
  const ts=sc?(lvl===2?ctr(19,1):ctr(4,12)):phase===2?[6,6]:pr?ctr(19,1):[54,54];tq.x=ts[0];tq.z=ts[1];tq.fl=sc?0:undefined;tq.arr=0;tq.stalk=15+Math.random()*10;dog.stalk=28+Math.random()*15;dog.fl=sc?1:undefined;dog.arr=0;stairCd=0;stepCd=0;tq.g.visible=true;tq.flee=dog.flee=false;tq.goS=dog.goS=null;tq.rw=dog.rw=null;tq.fz=dog.fz=null;tq.state='patrol';tq.step=null;tq.sawMorph=false;stam=100;tired=false;sus=0;setStage(0);setLbl(lblN);pickWp();const sg=phase>0||bun===1;dog.g.visible=sg;dog.ring.visible=dog.edge.visible=sg;dog.g.rotation.x=0;if(sg){const ds=bun===1?ctr(13,12):phase===3?(lvl===2?ctr(1,15):lvl===4?ctr(11,12):ctr(17,12)):phase===2?ctr(9,9):ctr(1,15);dog.x=ds[0];dog.z=ds[1];dog.state='patrol';dog.step=null;pickDogWp()}
  $('count').textContent=phase===2?(bun===3?'🎄 Reach the tree!':'🏠 Get home!'):cnt();$('ov').style.display='none';playing=true;lk=null;$('lock').style.display='none';$('mini').style.display=phase===2?'block':'none';if(phase===2){prepMini();tq.hold=5;setLbl(lblR)}
  say(phase===3?(lvl===2?'Collect 5 sleigh parts! The way down is sealed, and the cameras are watching.':lvl===4?'Collect 5 pieces of Junior’s clothes! He is fast, but turn into a present in front of him.':lvl===3?'Collect 5 stockings! TQ and the dog are patrolling the hospital.':'Collect 5 books! Footsteps are following you…'):phase===2?'You escaped! Run to the yellow square on your map. TQ is coming!':pr?'Collect 5 candy canes! The blind dog sniffs out anything inside its orange circle.':'Collect 5 stockings!','#5ef0ff',4);if(phase===2&&gld)startAir();refreshObj()}
function end(win,why){$('go').style.display='';$('chs').style.display='none';{const v=$('ver');if(v)v.style.display='none'}lk=null;$('tut').style.display='none';$('ctl').style.display='none';$('gfxb').style.display='none';$('lock').style.display='none';$('mini').style.display='none';
  playing=false;if(document.exitPointerLock)document.exitPointerLock();
  $('ttl').textContent=win?(why==='bun'?'Merry Christmas!':why==='ch3'?UI.endOf+' 3':UI.endOf+' '+(why==='ch2'?2:1)):(why==='run'?'TQ caught you!':why==='xmas'?'CHRISTMAS IS OVER':why==='jr'?'TQ Junior got you!':why==='dog'?'The dog got you!':'You felt the wrath of his socks!');
  $('sub').textContent=win?(why==='bun'?'Every Christmas item is under the town tree and TQ’s plan to ruin Christmas has failed… this time. Time left: '+tfmt(bl):why==='ch3'?PH.tbc+' You made it home, but TQ knows who you are now. And TQ Junior is still out there…':why==='ch2'?PH.tbc+' The books are back, the sleigh is hidden under your bed, and your window is locked. But someone out there knows how well you fly.':PH.tbc+' Every stolen stocking is back where it belongs, and you made it home safe. But the shape at your window knows where you live. TQ will be back.'):(why==='xmas'?'The clock ran out and TQ ruined Christmas. Retry to start the race again.':why==='run'?'You crashed into a car or bus and TQ caught up with you. Change lanes with A/D or the arrow keys, and jump low cars with W or Space (swipe on touch).':why==='jr'?'TQ Junior caught you! He is the fastest in the family: sprint, or fool him by turning into a present right in front of him.':why==='dog'?(phase===3?'The blind dog tackled you in the '+(lvl===2?'prison corridor':lvl===4?'manor hallway':lvl===3?'hospital hallway':'school hallway')+'.'+PH.orange:phase===2?'The blind dog tackled you in the street.'+PH.orange:'The blind dog sniffed you out and dragged you back to your cell.'+PH.orange):(why==='wifeair'?'TQ’s wife caught you in mid-air. Every turn costs altitude, and she cuts the corner. Plan a straighter line!':why==='wife'?'TQ’s wife caught you on the ground. Land closer to home, and keep moving!':why==='lock'?(bun===3?'You missed the bell and TQ caught up with you. Strike the bell faster next time!':'You fumbled with the lock and TQ’s socks caught up with you. Strike green faster next time!'):phase===3?(lvl===4?'Mrs. TQ caught you in the manor.'+PH.bag('she'):lvl===2?'TQ’s wife caught you in the prison.'+PH.bag('she'):(lvl===3?'TQ caught you in the hospital.':'TQ caught you at school.')+PH.bag('he')):phase===2?(bun===3?'TQ caught you before you reached the tree. Keep moving, and watch out for the dog!':'TQ caught you before you got home. Keep moving, and watch out for the dog!'):'TQ got you. The smell will follow you for weeks. Try again: hide as a present when he gets close.'));if(win)phase=0;
  $('go').textContent=UI.retry;$('xm').style.display='none';$('oquit').style.display='';$('ov').style.display='flex';beep(win?660:110,.5,win?'triangle':'sawtooth',.08);}
let cut=null;
function startC1b(){
  const c={t:0};cut=c;bag=false;bagK=0;bagG.scale.setScalar(.001);$('msg').style.opacity=0;$('bagtag').style.display='none';bang();
  c.sx=P.x;c.sz=P.z;
  find:for(const a of [0,1.6,-1.6,3.14])for(const dist of [8,6,4]){const x=P.x-Math.sin(yaw+a)*dist,z=P.z-Math.cos(yaw+a)*dist;if(!hit(x,z,.6)&&los(P.x,P.z,x,z)){c.sx=x;c.sz=z;break find}}
  
  
  dog.g.visible=true;dog.ring.visible=dog.edge.visible=false;dog.x=c.sx;dog.z=c.sz;dog.g.position.set(dog.x,0,dog.z);
  $('blk').style.transition='none';$('blk').style.opacity=0;$('blkt').style.opacity=0;
  $('blkt').innerHTML='<b>The dog sniffed you out!</b>TQ’s blind dog tracked your scent, pounced, and dragged you into Stinkwood Prison. TQ patrols the top half and the dog sniffs around the bottom half. The dog can’t see you, but it chases anything inside its orange circle at sprint speed.'+objCard('Collect 5 candy canes, then reach the east gate. Stay out of the dog’s orange circle.')}
function updC1c(dt){
  const c=cut;c.t+=dt;const T=c.t,gx=exitP[0]+1.8,gz=exitP[1];
  let da=Math.atan2(-(gx-P.x),-(gz-P.z))-yaw;da=Math.atan2(Math.sin(da),Math.cos(da));yaw+=da*Math.min(1,dt*6);pitch+=(0-pitch)*Math.min(1,dt*4);
  exitG.children[0].position.y=1.6+clamp((T-.3)/.9,0,1)*3.4;
  if(T>=c.s){beep(c.hi?880:640,.18,'square',.1);c.hi=!c.hi;c.s=T+.22}
  const run=clamp((T-1)/1,0,1);
  cam.position.set(P.x+(gx-P.x)*run*.9,1.7+Math.sin(T*18)*.04*run,P.z+(gz-P.z)*run*.9);cam.rotation.set(pitch,yaw,0);flash.position.copy(cam.position);
  $('blk').style.opacity=clamp((T-1.6)/.6,0,1);
  if(!c.cap){c.cap=1;$('blkt').innerHTML='<b>You broke out of prison!</b>The gate swings open and you sprint into the night, but TQ saw you. He is right behind you, running at speed 6, and he never stops. There are no presents to hide as out here, and the blind dog is on patrol.'+objCard('Reach your house and unlock the door. TQ isn’t on the map.')}
  if(T>2.8)$('blkt').style.opacity=1;
  if(T>12){cut=null;exitG.children[0].position.y=1.6;phase=2;$('blkt').style.opacity=0;reset();$('blk').style.transition='opacity 1.4s';$('blk').style.opacity=0}}
function updCut(dt){if(cut.k==='c1c'){updC1c(dt);return}if(cut.k==='c2a'){updC2a(dt);return}if(cut.k==='c3a'){updC3a(dt);return}if(cut.k==='bb'){updBb(dt);return}if(cut.k==='ba'){updBa(dt);return}if(cut.k==='c3b'){updC3b(dt);return}if(cut.k==='c3c'){updC3c(dt);return}if(cut.k==='c3d'){updC3d(dt);return}if(cut.k==='c3e'){updC3e(dt);return}if(cut.k==='bc'){updBc(dt);return}if(cut.k==='c2b'){updC2b(dt);return}if(cut.k==='c2c'){updC2c(dt);return}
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
const HOME=[60.15,50],TREE=[88,12];let lk=null;
function goal(){return bun===3?TREE:HOME}
function lockSnow(on){let e=$('lsnow');if(!on){if(e)e.remove();return}if(e)return;e=document.createElement('div');e.id='lsnow';let h='';for(let i=0;i<70;i++){const z=7+Math.random()*13;h+='<i class="lf" style="left:'+(Math.random()*100)+'%;width:'+z+'px;height:'+z+'px;opacity:'+(.5+Math.random()*.5)+';animation-duration:'+(.7+Math.random()*1)+'s;animation-delay:-'+(Math.random()*2)+'s;--dx:'+((Math.random()-.5)*60)+'px"></i>'}e.innerHTML=h;$('lock').appendChild(e)}
function setBell(on){$('lkz').classList.toggle('bell',on);$('lkh').textContent=on?'Strike the BELL to light the Christmas tree! (Space or click)':'Strike on GREEN to unlock the door! (Space or click)'}
const homeLbl=new THREE.Sprite(new THREE.SpriteMaterial({map:label('HOME','#ffd24a'),transparent:true,fog:false}));homeLbl.scale.set(3.2,1.2,1);homeLbl.position.set(1.8,5,0);homeLbl.visible=false;exitG.add(homeLbl);
const mini=$('mini').getContext('2d');let mapC=null;
function prepMini(){mapC=document.createElement('canvas');mapC.width=mapC.height=150;const g=mapC.getContext('2d'),s=150/C;g.fillStyle='#0b1018';g.fillRect(0,0,150,150);for(let r=0;r<R;r++)for(let c=0;c<C;c++){g.fillStyle=M[r][c]==='#'?'#3a4452':'#171e2a';g.fillRect(c*s,r*s,s+.5,s+.5)}}
function drawMini(){
  const s=150/C,k=s/CS,pu=3+Math.sin(t*5)*1.5;mini.drawImage(mapC,0,0);
  mini.fillStyle='#ffd24a';mini.fillRect(goal()[0]*k-pu,goal()[1]*k-pu,pu*2,pu*2);
  mini.strokeStyle='rgba(255,138,31,.85)';mini.lineWidth=1;mini.beginPath();mini.arc(dog.x*k,dog.z*k,SMELL_R*k,0,7);mini.stroke();
  mini.fillStyle='#ff8a1f';mini.beginPath();mini.arc(dog.x*k,dog.z*k,2.5,0,7);mini.fill();
  mini.fillStyle='#fff';mini.strokeStyle='#fff';mini.beginPath();mini.arc(P.x*k,P.z*k,3.5,0,7);mini.fill();
  mini.beginPath();mini.moveTo(P.x*k,P.z*k);mini.lineTo(P.x*k-Math.sin(yaw)*9,P.z*k-Math.cos(yaw)*9);mini.stroke()}
function startC1c(){
  cut={t:0,k:'c1c',s:0,hi:true};bag=false;bagK=0;bagG.scale.setScalar(.001);$('msg').style.opacity=0;$('bagtag').style.display='none';bang();$('blk').style.transition='none';
  
  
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
    lk.done=true;beep(880,.25,'triangle',.1);setTimeout(()=>beep(1175,.3,'triangle',.1),150);say(bun===3?'DING! The Christmas tree lights up!':'CLICK! The door swings open!','#4dff6a',2);
    const b=$('blk');b.style.transition='opacity .9s';b.style.opacity=1;
    setTimeout(()=>{if(lk&&lk.done){lk=null;$('lock').style.display='none';lockSnow(false);$('mini').style.display='none';bun===3?bunDone():(gld?startC2d:startC1d)()}},1100)}
  else{beep(120,.25,'sawtooth',.12);say(bun===3?'Missed the bell! Try again!':'RED! Try again!','#ff4d6d',1.2);lk.pos=0;lk.dir=1;lk.zone=.12+Math.random()*.6}}
function updLock(dt,d){
  lk.left-=dt;lk.cool=Math.max(0,(lk.cool||0)-dt);
  if(lk.done)return;
  const v=.8+1.7*(1-clamp(d/36,0,1));lk.pos+=lk.dir*v*dt;
  if(lk.pos>1){lk.pos=1;lk.dir=-1}if(lk.pos<0){lk.pos=0;lk.dir=1}
  $('lkm').style.left=(lk.pos*100)+'%';$('lkz').style.left=((lk.zone-lk.w/2)*100)+'%';$('lkz').style.width=(lk.w*100)+'%';$('lkt').style.width=(clamp(lk.left/8,0,1)*100)+'%';
  let da=Math.atan2(-(goal()[0]-P.x),-(goal()[1]-P.z))-yaw;da=Math.atan2(Math.sin(da),Math.cos(da));yaw+=da*Math.min(1,dt*5);
  if(lk.left<=0)end(false,'lock')}
function streetTick(dt,d){
  drawMini();
  if(!lk&&Math.hypot(goal()[0]-P.x,goal()[1]-P.z)<3.4){lk={pos:0,dir:1,zone:.15+Math.random()*.55,w:.22,left:8,cool:0};$('lock').style.display='block';lockSnow(bun===3);setBell(bun===3);say('Strike on GREEN to unlock the door!','#ffd24a',3)}
  if(lk)updLock(dt,d)}
// ---------- intro cinematic, menu, pause ----------
const IX=300;let ig=null,doorP=null,pl=null,puffs=[],intro=null,paused=false,menu=true,pauseT=0,chap=1;
const MENU_SUB='Sneak into TQ’s stinky mansion, take back the 5 stolen stockings, and escape before his socks get you!';$('sub').textContent=MENU_SUB;
const CAP=[[.3,3.4,'Stinkwood Manor. Midnight.'],[3.5,7.5,'TQ stole every clean stocking in town. You’re here to steal them back.'],[7.6,9,'Uh-oh. The front door creaks open…'],[9.2,11.4,'TQ’s on patrol! Quick: morph into a present!'],[11.6,13.2,'TQ: “Sniff… sniff… Hmm. A present? Lovely.”'],[13.4,16.6,'He carries you right inside. Perfect.']];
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
  [-1,1].forEach(s=>{const lg=new THREE.Group();lg.position.set(s*.16,.6,0);pl.add(lg);const m=new THREE.Mesh(new THREE.BoxGeometry(.22,.6,.22),mt(0x23344a));m.position.y=-.3;lg.add(m);pl.legs.push(lg)});
  pl.arms=[-1,1].map(s=>{const ag=new THREE.Group();ag.position.set(s*.42,1.5,0);pl.add(ag);const m=new THREE.Mesh(new THREE.BoxGeometry(.14,.55,.14),mt(0x2aa6a0));m.position.y=-.27;ag.add(m);const h=new THREE.Mesh(new THREE.SphereGeometry(.08,6,6),mt(0xf0c8a0));h.position.y=-.58;ag.add(h);return ag});
  add(new THREE.CylinderGeometry(.32,.4,1,10),mt(0x2aa6a0),0,1.1,0,pl);add(new THREE.SphereGeometry(.28,12,10),mt(0xf0c8a0),0,1.8,0,pl);
  add(new THREE.SphereGeometry(.31,12,8,0,Math.PI*2,0,Math.PI/2),mt(0xe8453c),0,1.86,0,pl);add(new THREE.BoxGeometry(.45,.6,.25),mt(0x333333),0,1.15,-.36,pl);
  [-1,1].forEach(s=>add(new THREE.SphereGeometry(.04,6,6),mt(0x000000),s*.1,1.82,.26,pl));
  for(let i=0;i<8;i++){const p=new THREE.Mesh(new THREE.SphereGeometry(.45,8,8),new THREE.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:0,fog:false}));p.visible=false;p.userData.a=i/8*6.28;ig.add(p);puffs.push(p)}}
function startC1a(){
  if(!ig)buildIntro();
  ig.visible=true;intro={t:0};playing=false;unlockMouse();
  $('ov').style.display='none';$('hud').style.display='none';$('skip').style.display='block';$('lbt').style.display=$('lbb').style.display='block';$('cap').style.opacity=0;
  scene.background.setHex(0x070b18);scene.fog.color.setHex(0x070b18);scene.fog.density=.012;amb.color.setHex(0x4a5a90);amb.intensity=.75;
  doorP.rotation.y=0;bagG.scale.setScalar(.001);$('blk').style.transition='none';$('blk').style.opacity=0}
function cleanC1a(){
  intro=null;if(ig)ig.visible=false;if(pl)pl.visible=false;if(doorP)doorP.rotation.y=0;$('blkt').style.opacity=0;
  bagG.scale.setScalar(.001);bagG.rotation.set(0,0,0);tq.g.visible=true;tq.g.rotation.set(0,0,0);
  ['skip','lbt','lbb'].forEach(k=>$(k).style.display='none');$('cap').style.opacity=0;$('hud').style.display=''}
function endC1a(){cleanC1a();reset();lock();requestAnimationFrame(()=>requestAnimationFrame(()=>{$('blk').style.transition='opacity 1.2s';$('blk').style.opacity=0}))}
function updC1a(dt){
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
  if(T>=17.6&&!c.card){c.card=1;$('blkt').innerHTML='<b>'+chN(1)+'</b>TQ stole every clean stocking in town.'+objCard('Collect 5 stockings, then reach the green door. Don’t get caught.')}
  if(T>=18.2)$('blkt').style.opacity=1;
  if(T>24.5)endC1a()}
function clearCine(){['skip','lbt','lbb'].forEach(k=>{$(k).style.display='none'});$('cap').style.opacity=0;$('blkt').style.opacity=0;$('blk').style.transition='none';$('blk').style.opacity=0}
function showMenu(){clearCine();menu=true;$('ttl').textContent=UI.title;$('sub').textContent=MENU_SUB;$('go').textContent=UI.play;$('oquit').style.display='none';$('xm').style.display='';$('go').style.display='';$('tut').style.display='';$('ctl').style.display='';$('gfxb').style.display='';$('chs').style.display='none';const v=$('ver');if(v)v.style.display='';$('ov').style.display='flex'}
function pause(){if(paused||!(playing||intro||fin)||$('ov').style.display==='flex')return;paused=true;pauseT=performance.now();$('pause').style.display='flex';if(document.pointerLockElement&&document.exitPointerLock)document.exitPointerLock()}
function resume(){paused=false;$('pause').style.display='none';if(playing&&!intro&&!fin&&!cut)lock()}
function openTut(){$('tutm').style.display='flex'}
function closeTut(){$('tutm').style.display='none'}
function escKey(){if($('gfxm').style.display==='flex'){closeGfx();return}if($('tutm').style.display==='flex'){closeTut();return}if(paused){if(performance.now()-pauseT>350)resume()}else pause()}
function quit(){clearCine();
  bun=0;paused=false;$('pause').style.display='none';if(intro)cleanC1a();if(fin)cleanC1d();
  if(cut&&cut.k==='c2a')cleanC2a();if(cut&&cut.k==='c3a')cleanC3a();if(cut&&cut.k==='ba')cleanBa();if(cut&&cut.k==='c3b')cleanC3b();if(cut&&cut.k==='c3c')cleanC3c();if(cut&&cut.k==='c3d')cleanC3d();if(cut&&cut.k==='c3e')cleanC3e();if(cut&&cut.k==='bc')cleanBc();if(cut&&cut.k==='c2b')cleanC2b();if(cut&&cut.k==='c2c')cleanC2c();cut=null;lk=null;phase=0;reset();playing=false;$('skip').style.display='none';
  $('msg').style.opacity=0;$('bang').classList.remove('pop');$('blk').style.transition='none';$('blk').style.opacity=0;$('blkt').style.opacity=0;showMenu()}
$('tut').onclick=openTut;$('ptut').onclick=openTut;$('tclose').onclick=closeTut;$('pres').onclick=resume;$('pquit').onclick=quit;
$('skip').onclick=()=>{if(paused)return;if(fin)(fin.ch2?endC2d:endC1d)();else if(cut&&cut.k==='c2a')endC2a();else if(cut&&cut.k==='c3a')endC3a();else if(cut&&cut.k==='bb')endBb();else if(cut&&cut.k==='ba')endBa();else if(cut&&cut.k==='c3b')endC3b();else if(cut&&cut.k==='c3c')endC3c();else if(cut&&cut.k==='c3e')endC3e();else if(cut&&cut.k==='bc')endBc();else if(cut&&cut.k==='c2b')endC2b();else if(cut&&cut.k==='c2c')endC2c();else if(intro){$('blk').style.transition='none';$('blk').style.opacity=1;endC1a()}};
let rel=false,lockT=-9999,gestureTry=false,lockFail=false;
function autoLock(){if(playing&&!paused&&!cut&&!document.pointerLockElement&&performance.now()-lockT>1000){lockT=performance.now();gestureTry=true;lock()}}
function unlockMouse(){if(document.pointerLockElement&&document.exitPointerLock){rel=true;document.exitPointerLock()}}
document.addEventListener('pointerlockchange',()=>{if(!document.pointerLockElement&&!rel)pause();rel=false});
document.addEventListener('pointerlockerror',()=>{if(gestureTry)lockFail=true;gestureTry=false});
let lhv=null;function lockHint(){if(typeof isTouch!=='undefined'&&isTouch)return;const v=playing&&!paused&&!cut&&!document.pointerLockElement&&!lockFail;if(v!==lhv){lhv=v;$('lockhint').style.display=v?'block':'none'}}
// ---------- chapter 2: school logic ----------
let stairCd=0,stepCd=0,alarmCd=0,sirenT=0;
function bunObj(){return bun===1?(exitOpen?'Reach the green door':'Collect 5 Christmas items in Stinkwood Manor'):bun===2?(exitOpen?'Reach the east door downstairs':'Collect 5 toys in Stinkwood Factory'):'Reach the town’s Christmas tree'}
function refreshObj(){
  let o='';
  if(phase===0)o=exitOpen?'Reach the green door':'Collect 5 stockings';
  else if(phase===1)o=exitOpen?'Reach the east gate':'Collect 5 candy canes';
  else if(phase===2)o=gld?(air?'Fly your sleigh home':'Reach your house and unlock the door'):'Reach your house and unlock the door';
  else if(phase===3)o=lvl===2?(exitOpen?'Reach the window on the top floor':'Collect 5 sleigh parts'):lvl===4?(exitOpen?'Reach the green door, disguised as TQ Junior':'Collect 5 pieces of TQ Junior’s clothes'):lvl===3?(exitOpen?'Reach the east door downstairs':'Collect 5 stockings'):(exitOpen?'Reach the east door downstairs':'Collect 5 books');
  if(bun)o=bunObj();const e=$('objt');if(e)e.textContent=o?UI.objective+': '+o:''}
function xf(){return lvl===2?1:0}
function cnt(){return (bun?['','\ud83c\udf81 ','\ud83e\uddf8 ','\ud83c\udf84 '][bun]:phase===3?(lvl===2?'\ud83e\uddf0 ':lvl===3?'\ud83e\udde6 ':lvl===4?'\ud83d\udc55 ':'\ud83d\udcda '):phase?'\ud83c\udf6c ':'\ud83e\udde6 ')+got+' / 5'+(phase===3?(lvl===2?(pf?'  \u00b7 5F':'  \u00b7 4F'):(pf?'  \u00b7 2F':'  \u00b7 1F')):'')}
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
function alarm(m){
  alarmCd=10;sirenT=3;say(m||'ALARM! The cameras saw you. RUN!','#ff4d6d',3);bang();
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
function startC2b(){
  if(!ig)buildIntro();if(!c2e)buildC2();
  cut={t:0,k:'c2b',ev:{}};playing=true;
  $('hud').style.display='none';$('lbt').style.display=$('lbb').style.display='block';$('skip').style.display='block';$('cap').style.opacity=0;$('lock').style.display='none';$('mini').style.display='none';
  $('blk').style.transition='opacity .6s';$('blk').style.opacity=1;flash.intensity=.4;bagG.scale.setScalar(.001)}
function updC2b(dt){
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
  ev('card',13.4,()=>{$('blkt').innerHTML='<b>TQ found you!</b>He dragged you back to Stinkwood Prison, on the 5th floor, and sealed the way down. Then he went out to steal more socks. His wife is on duty tonight.'+objCard('Collect 5 sleigh parts, then reach the window on the top floor. Avoid the laser beams.')});
  if(T>=13.8)$('blkt').style.opacity=1;
  if(T>21)endC2b()}
function cleanC2b(){cleanC2a();if(c2eg)c2eg.intensity=0}
function endC2b(){$('blk').style.transition='none';$('blk').style.opacity=1;cleanC2b();cut=null;lvl=2;phase=3;reset();lock();requestAnimationFrame(()=>requestAnimationFrame(()=>{$('blk').style.transition='opacity 1.4s';$('blk').style.opacity=0}))}
// ---------- level 2 finale: the glider ----------
const GX=1500;let c3g=null,c3gl=null;
const GLCAP=[[.9,3.8,'Planks, ribbon, bells and a lot of duct tape.'],[4.2,7.4,'There was no way down. So you took off out of the window.']];
function buildC2c(){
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
  fillSleigh(c3gl,-1.7,0xd8202a);
  c3g.add(c3gl);c3g.visible=false}
function startC2c(){
  if(!ig)buildIntro();if(!c3g)buildC2c();
  cut={t:0,k:'c2c',ev:{}};playing=true;
  $('hud').style.display='none';$('lbt').style.display=$('lbb').style.display='block';$('skip').style.display='block';$('cap').style.opacity=0;$('lock').style.display='none';$('mini').style.display='none';
  $('blk').style.transition='opacity .6s';$('blk').style.opacity=1;flash.intensity=.4;bagG.scale.setScalar(.001)}
function updC2c(dt){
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
  ev('card',12.8,()=>{$('blkt').innerHTML='<b>Out the window!</b>TQ is hunting you from the ground and his wife is flying after you. You can only steer, and you cannot stop sinking.'+objCard('Fly the sleigh toward your house and land as close as you can, then run inside before they catch you.')});
  if(T>=13.2)$('blkt').style.opacity=1;
  if(T>20)endC2c()}
function cleanC2c(){cleanC2a();if(c3g)c3g.visible=false;if(pl)pl.scale.setScalar(.95)}
function endC2c(){$('blk').style.transition='none';$('blk').style.opacity=1;cleanC2c();cut=null;gld=true;phase=2;reset();lock();requestAnimationFrame(()=>requestAnimationFrame(()=>{$('blk').style.transition='opacity 1.4s';$('blk').style.opacity=0}))}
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
function h53(str,seed=0){let h1=0xdeadbeef^seed,h2=0x41c6ce57^seed;for(let i=0,ch;i<str.length;i++){ch=str.charCodeAt(i);h1=Math.imul(h1^ch,2654435761);h2=Math.imul(h2^ch,1597334677)}h1=Math.imul(h1^(h1>>>16),2246822507)^Math.imul(h2^(h2>>>13),3266489909);h2=Math.imul(h2^(h2>>>16),2246822507)^Math.imul(h1^(h1>>>13),3266489909);return 4294967296*(2097151&h2)+(h1>>>0)}
const BUNTIME=360;let btime=0,bl=0,bsv=null;
function tfmt(x){x=Math.max(0,Math.ceil(x));return Math.floor(x/60)+':'+String(x%60).padStart(2,'0')}
function skipShow(){const bt=$('blkt');bt.style.pointerEvents=bt.style.opacity==='1'?'auto':'none';const k=$('skip');if(k.style.display!=='none'&&$('blkt').style.opacity==='1'&&$('blkt').innerHTML.indexOf('class="obj"')>0)k.style.display='none'}
let ssv=null;function sledShow(){const on=bun===3&&playing&&!cut&&phase===2&&$('ov').style.display!=='flex';if(on!==ssv){ssv=on;$('sled').style.display=on?'block':'none'}if(on){const f=clamp(gas/15,0,1);$('gasf').style.width=(f*100)+'%';$('gasf').style.background=f<.3?'#ff4d4d':'#4dff6a';$('sledhood').style.display=gas>0?'block':'none';$('gast').textContent=gas>0?'\u26fd SNOWMOBILE':'\u26fd OUT OF GAS!'}}
function btimerShow(){const v=!!bun&&playing&&!cut&&$('ov').style.display!=='flex';if(v!==bsv){bsv=v;$('btimer').style.display=v?'block':'none'}
  if(v){$('btimer').textContent='\u23f1 '+tfmt(btime);$('btimer').classList.toggle('low',btime<=60)}}
function bunStart(){btime=BUNTIME;bunGo(1,true)}
const BK='tq-xmas-7Q3';
const mkCode=sl=>{const n=h53(BK+':'+sl).toString(36).toUpperCase().padStart(10,'0').slice(-8);return n.slice(0,4)+'-'+n.slice(4)};
function tryCode(){const v=$('codein').value.trim().toUpperCase(),sl=Math.floor(Date.now()/36e5);
  if(v===mkCode(sl)||v===mkCode(sl-1)){bundleOK=true;try{localStorage.setItem('wrath.xmas.bundle','1')}catch(e){}$('codem').style.display='none';$('chs').style.display='none';bunStart()}else $('codemsg').textContent='Invalid or expired code.'}
const BUNCARD=['',
 '<b>Christmas Bundle</b>A box arrives on your doorstep, registered as “Anonymous”. Inside: a pile of smelly stockings and a note from TQ: “I will ruin your Christmas.” Take Christmas back from Stinkwood Manor. Mrs. TQ and the dog are on guard. This is a race: you have '+tfmt(BUNTIME)+' for all three levels, and the clock only runs while you play. When it ends, CHRISTMAS IS OVER. Tangled Christmas lights on the floor will slow you down.'+objCard('Collect 5 Christmas items, then reach the green door.'),
 '<b>Stinkwood Factory</b>Stinkwood Factory, where TQ makes his toys. Take them all before Christmas morning. TQ and the dog are on duty. Watch out for sticky gingerbread goo: it slows you down. Elves with laser eyes patrol the factory: their lasers will not hurt you, but touching one tells everyone where you are. TQ Junior prowls the upper floor: he is very fast, but turning into a present right in front of him fools him.'+objCard('Collect 5 toys, then reach the east door downstairs.'),
 '<b>The Town Christmas Tree</b>The town Christmas tree is waiting. Run there and put everything you collected under it while TQ chases you. TQ and the dog are patrolling the streets. Snow drifts will slow you down, and at the tree you must strike the bell while the snow falls over your view. You ride a snowmobile at sprint speed, but its gas runs out after about 15 seconds of riding.'+objCard('Reach the town’s Christmas tree!')];
const BUNMSG=['','Collect 5 Christmas items! Mrs. TQ and the dog are on guard.','Collect 5 toys! TQ and the dog are on duty.','Reach the Christmas tree! You ride a snowmobile, but the gas will run out. TQ and the dog are patrolling.'];
function bunGo(n,card,noAnim){
  if(card&&n===1&&!noAnim){startBa();return}
  bun=n;chap=4;gld=false;menu=false;lvl=1;phase=n===3?2:n===2?3:0;lk=null;cut=null;reset();$('msg').style.opacity=0;
  if(!card){playing=true;say(BUNMSG[n],'#5ef0ff',4);lock();return}
  $('ov').style.display='none';$('hud').style.display='none';$('lbt').style.display=$('lbb').style.display='block';$('skip').style.display='block';
  playing=true;cut={t:0,k:'bb',n};$('blk').style.transition='none';$('blk').style.opacity=1;$('blkt').innerHTML=BUNCARD[n];$('blkt').style.opacity=1}
function updBb(dt){cut.t+=dt;if(cut.t>7)endBb()}
function endBb(){const n=cut.n;cut=null;['skip','lbt','lbb'].forEach(k=>$(k).style.display='none');$('hud').style.display='';$('blkt').style.opacity=0;$('blk').style.transition='opacity 1s';$('blk').style.opacity=0;bunGo(n,false)}
function bunNext(){if(bun<3)bunGo(bun+1,true);else bunDone()}
function bunDone(){bl=btime;startBc()}
function bunFin(){bun=0;cut=null;gld=false;phase=0;reset();playing=false;$('msg').style.opacity=0;$('blk').style.transition='none';$('blk').style.opacity=0;$('blkt').style.opacity=0;chap=4;end(true,'bun')}
$('cbun').onclick=()=>{if(bundleOK)bunStart();else{$('codemsg').textContent='';$('codein').value='';$('codem').style.display='flex';$('codein').focus()}};
$('codeno').onclick=()=>{$('codem').style.display='none'};
$('crst').onclick=()=>{$('resetm').style.display='flex'};$('resetno').onclick=()=>{$('resetm').style.display='none'};
$('resetyes').onclick=()=>{bundleOK=false;try{localStorage.removeItem('wrath.xmas.bundle')}catch(e){}$('resetm').style.display='none';$('crst').style.display='none'};$('codeok').onclick=tryCode;$('codein').addEventListener('keydown',e=>{if(e.key==='Enter')tryCode()});
let bxG=null;
function buildBa(){
  bxG=new THREE.Group();eg.add(bxG);bxG.visible=false;
  const mt=(c,e)=>new THREE.MeshStandardMaterial({color:c,emissive:e||0,roughness:.9}),sprite=(t,w,h)=>{const o=new THREE.Sprite(new THREE.SpriteMaterial({map:label(t[0],t[1]),transparent:true,fog:false}));o.scale.set(w,h,1);return o};
  const box=new THREE.Mesh(new THREE.BoxGeometry(1.1,.7,1.1),mt(0xb98a50));box.position.y=.35;bxG.add(box);
  const lid=new THREE.Group();lid.position.set(0,.7,-.55);bxG.add(lid);
  const lm=new THREE.Mesh(new THREE.BoxGeometry(1.14,.08,1.14),mt(0xc89a5a));lm.position.set(0,.04,.55);lid.add(lm);
  const tp=new THREE.Mesh(new THREE.BoxGeometry(.2,.02,1.12),mt(0xe8dca0));tp.position.set(0,.09,.55);lid.add(tp);
  const ls=sprite(['ANONYMOUS','#ffe14a'],1.4,.5);ls.position.set(0,.4,.6);bxG.add(ls);
  const st=[0xd8202a,0x2aa84a,0xffffff].map((c,i)=>{const g=new THREE.Group(),m=mt(c,0x220000),a=new THREE.Mesh(new THREE.BoxGeometry(.18,.5,.18),m),f=new THREE.Mesh(new THREE.BoxGeometry(.18,.16,.34),m),u=new THREE.Mesh(new THREE.BoxGeometry(.24,.12,.24),mt(0xffffff));
    f.position.set(0,-.22,.1);u.position.y=.26;g.add(a,f,u);g.visible=false;bxG.add(g);return g});
  const pf2=[];for(let i=0;i<8;i++){const p=new THREE.Mesh(new THREE.SphereGeometry(.2,8,8),new THREE.MeshBasicMaterial({color:0x9aff4a,transparent:true,opacity:.5,depthWrite:false}));p.visible=false;bxG.add(p);pf2.push(p)}
  const note=sprite(['I WILL RUIN YOUR CHRISTMAS - TQ','#ff7070'],3.8,1.1);note.visible=false;eg.add(note);
  bxG.userData={box,lid,st,pf:pf2,note}}
const BXCAP=[[.9,3.4,'Christmas Eve. Somebody knocks at your door…'],[3.6,6.2,'A package, registered as “Anonymous”.'],[6.4,9.4,'Inside: a pile of the smelliest stockings you have ever smelled.'],[9.6,12.8,'And a note: “I will ruin your Christmas. — TQ”']];
function startBa(){
  bun=1;chap=4;gld=false;menu=false;lvl=1;phase=0;lk=null;cut=null;reset();$('msg').style.opacity=0;
  if(!ig)buildIntro();if(!eg)buildEnd();if(!bxG)buildBa();
  $('ov').style.display='none';$('hud').style.display='none';$('lbt').style.display=$('lbb').style.display='block';$('skip').style.display='block';$('cap').style.opacity=0;
  playing=true;cut={t:0,k:'ba',ev:{}};$('blk').style.transition='none';$('blk').style.opacity=1;$('blkt').style.opacity=0;flash.intensity=.4;bagG.scale.setScalar(.001)}
function updBa(dt){
  const c=cut;c.t+=dt;const T=c.t,U=bxG.userData,ev=(n,tm,f)=>{if(T>=tm&&!c.ev[n]){c.ev[n]=1;f()}};
  if(!c.a){c.a=1;worldObjs.forEach(o=>o.visible=false);eg.visible=true;bxG.visible=true;eg.add(pl);pl.visible=true;pl.scale.setScalar(.95);pl.rotation.set(0,0,0);pl.position.set(-1.6,0,1.2);
    tq.g.visible=false;tq.lbl.visible=false;tq.icon.visible=false;dog.g.visible=false;dog.ring.visible=dog.edge.visible=false;exitG.visible=false;dsocks.forEach(x=>x.visible=false);
    elamp.intensity=1.1;etl.intensity=0;esun.intensity=0;emoon.visible=true;
    scene.background.setHex(0x2b2140);scene.fog.color.setHex(0x2b2140);scene.fog.density=.02;amb.color.setHex(0x8a7aa8);amb.intensity=.85}
  ev('k1',.9,()=>beep(160,.1,'square',.12));ev('k2',1.3,()=>beep(160,.1,'square',.12));ev('k3',5.0,()=>beep(60,.8,'sawtooth',.06));
  const k=clamp((T-1.6)/1.8,0,1);bxG.position.set(3-1.8*k,Math.abs(Math.sin(k*9))*.15*(1-k),5.4-3.7*k);
  pl.rotation.y=clamp((T-2)/1,0,1)*(Math.PI/2);pl.position.x=-1.6+clamp((T-3.6)/1,0,1)*1;
  U.lid.rotation.x=-clamp((T-4.6)/.8,0,1)*2;
  U.st.forEach((g,i)=>{const ts=clamp((T-5.2-i*.25)/1,0,1);g.visible=T>5.2+i*.25;g.position.set((i-1)*.3,.3+Math.sin(ts*Math.PI*.9)*1.1,(i-1)*.12);g.rotation.z=(i-1)*.5*ts});
  U.pf.forEach((p,i)=>{const f=((T-5-i*.35)%3)/3;p.visible=T>5+i*.35;p.position.set((i%3-1)*.25,.8+f*2,(i%2)*.2-.1);p.scale.setScalar(.6+f*1.4);p.material.opacity=.55*(1-f)});
  U.note.visible=T>9.4;U.note.position.set(1.2,1.4+clamp(T-9.4,0,1)*.6,2.2);
  const k2=clamp(T/12,0,1);cam.position.set(EX-4.5+k2*1.5,2.4-k2*.3,4.8-k2*.4);cam.lookAt(EX+.2,.9,2.4);cam.rotation.z=0;flash.position.copy(cam.position);
  const cn=BXCAP.find(x=>T>=x[0]&&T<x[1]),cap=$('cap');if(cn){if(cap.textContent!==cn[2])cap.textContent=cn[2];cap.style.opacity=1}else cap.style.opacity=0;
  $('blk').style.opacity=T<.8?1-T/.8:T>13?clamp(T-13,0,1):0;
  if(T>14.2)endBa()}
function cleanBa(){if(bxG){bxG.visible=false;bxG.userData.note.visible=false}cleanC3a()}
function endBa(){$('blk').style.transition='none';$('blk').style.opacity=1;cleanBa();cut=null;bunGo(1,true,true)}
const C3BCAP=[[.8,3.6,'You snap out of the memory. You are back on your couch.'],[3.8,6.4,'A creak. Somebody is opening your window…'],[7,10,'TQ sneaks in… and he brought someone.'],[10.2,13.2,'TQ Junior. The fastest in the family. Max speed: 6.'],[13.4,15.4,'TQ: “Time to go back to the manor, kid.”']];
function startC3b(){
  bag=false;bagK=0;bagG.scale.setScalar(.001);$('c').style.filter='';$('msg').style.opacity=0;if(!ig)buildIntro();if(!eg)buildEnd();
  $('hud').style.display='none';$('lbt').style.display=$('lbb').style.display='block';$('skip').style.display='block';$('cap').style.opacity=0;
  cut={t:0,k:'c3b',ev:{}};$('blk').style.transition='none';$('blk').style.opacity=1;$('blkt').style.opacity=0;flash.intensity=.4}
function updC3b(dt){
  const c=cut;c.t+=dt;const T=c.t,W=EX,ev=(n,tm,f)=>{if(T>=tm&&!c.ev[n]){c.ev[n]=1;f()}};
  if(!c.a){c.a=1;worldObjs.forEach(o=>o.visible=false);eg.visible=true;eg.add(pl);pl.visible=true;pl.scale.setScalar(.95);pl.rotation.set(0,0,0);pl.position.set(-3.2,.45,-4.6);
    tq.g.visible=false;tq.lbl.visible=false;tq.icon.visible=false;dog.g.visible=false;dog.ring.visible=dog.edge.visible=false;exitG.visible=false;dsocks.forEach(x=>x.visible=false);
    elamp.intensity=1.1;etl.intensity=0;esun.intensity=0;emoon.visible=true;
    scene.background.setHex(0x2b2140);scene.fog.color.setHex(0x2b2140);scene.fog.density=.02;amb.color.setHex(0x8a7aa8);amb.intensity=.85}
  const arc=k=>k<.5?k*2.2:(1-k)*2.2,k1=clamp((T-4.4)/2.2,0,1),kw=clamp((T-8)/4,0,1),k2=clamp((T-6.8)/.9,0,1),kc=clamp((T-7.7)/2.7,0,1),kk=clamp((T-10.4)/1,0,1),ang=kc*Math.PI*4;
  gd.g.visible=T>4.3;gd.g.scale.setScalar(1);gd.g.position.set(W+.4-2.4*kw,arc(k1),-7.6+2.4*k1+1.4*kw);gd.g.rotation.y=kw>0?-1.04:0;
  const gm=(T>4.4&&T<6.6)||(kw>0&&kw<1);gd.legL.rotation.x=gm?Math.sin(T*7)*.6:0;gd.legR.rotation.x=-gd.legL.rotation.x;
  jr.g.visible=T>6.7;
  if(T<7.7)jr.g.position.set(W-.8,arc(k2)*1.2,-7.6+2.4*k2);
  else if(kk<=0)jr.g.position.set(W-.8+3*Math.sin(ang),0,-2.2-3*Math.cos(ang));
  else jr.g.position.set(W-.8-.6*kk,0,-5.2+1.9*kk);
  jr.g.rotation.y=T<7.7?0:kk<=0?Math.atan2(Math.cos(ang),Math.sin(ang)):0;
  const jm=T>6.7&&T<10.4+1;jr.legL.rotation.x=jm?Math.sin(T*18)*.8:0;jr.legR.rotation.x=-jr.legL.rotation.x;
  ev('c1',3.9,()=>beep(110,.5,'sawtooth',.06));ev('c2',6.6,()=>beep(70,.2,'sine',.12));ev('c3',6.9,()=>beep(900,.15,'square',.06));
  const q=clamp(T/14,0,1);pa.visible=T>3;pa.position.set(W+1.5,0,-10.2);pa.rotation.y=0;cam.position.set(W+3.6-q*1.4,2.3,3.4-q*.9);cam.lookAt(W-1.2,1.6,-4);cam.rotation.z=0;flash.position.copy(cam.position);
  const cn=C3BCAP.find(x=>T>=x[0]&&T<x[1]),cap=$('cap');if(cn){if(cap.textContent!==cn[2])cap.textContent=cn[2];cap.style.opacity=1}else cap.style.opacity=0;
  $('blk').style.opacity=T<.8?1-T/.8:T>14.6?clamp(T-14.6,0,1):0;
  ev('card',16.2,()=>{$('blkt').innerHTML='<b>TQ found you!</b>TQ drags you back to Stinkwood Manor, which now has two floors. TQ himself is waiting outside the front door. He cannot come in, but you cannot get out… unless you look like TQ Junior. Junior is the fastest in the family (up to 6!), but he is easily fooled: turn into a present right in front of him. Mrs. TQ and the dog are on patrol too, and the dog can smell through any disguise. Sock minions with laser eyes roam both floors: their lasers will not hurt you, but touching one tells everyone where you are.'+objCard('Collect 5 pieces of TQ Junior’s clothes across both floors, then walk out the green door disguised as him.')});
  $('blkt').style.opacity=T>=16.6?1:0;
  if(T>25)endC3b()}
function cleanC3b(){gd.g.visible=jr.g.visible=false;cleanC3a()}
function endC3b(){$('blk').style.transition='none';$('blk').style.opacity=1;cleanC3b();cut=null;lvl=4;phase=3;reset();lock();
  requestAnimationFrame(()=>requestAnimationFrame(()=>{$('blk').style.transition='opacity 1.4s';$('blk').style.opacity=0}))}
const RX=2000,RUNL=700,LX=[-3.2,0,3.2],CX=1200;let runG=null,runOG=null;
const C3CCAP=[[.9,3.6,'You step outside wearing TQ Junior’s clothes…'],[3.8,6.2,'TQ: “Good night, Junior.”'],[6.6,9.2,'TQ: “Wait… Junior never walks this quietly. You are NOT Junior!”'],[9.4,12,'The dog can smell you from a mile away. RUN HOME!']];
function startC3c(){
  bag=false;bagK=0;bagG.scale.setScalar(.001);$('c').style.filter='';$('msg').style.opacity=0;if(!ig)buildIntro();
  $('hud').style.display='none';$('lbt').style.display=$('lbb').style.display='block';$('skip').style.display='block';$('cap').style.opacity=0;
  cut={t:0,k:'c3c',ev:{}};$('blk').style.transition='none';$('blk').style.opacity=1;$('blkt').style.opacity=0;flash.intensity=.5}
function hideActors(){pa.visible=false;worldObjs.forEach(o=>o.visible=false);pbooks.forEach(b=>{b.g.visible=false});exitG.visible=false;tq.g.visible=false;tq.lbl.visible=false;tq.icon.visible=false;dog.ring.visible=dog.edge.visible=false;jr.g.visible=false;MN.forEach(m=>{m.g.visible=m.beam.visible=false})}
function updC3c(dt){
  const c=cut;c.t+=dt;const T=c.t,X=IX,ev=(n,tm,f)=>{if(T>=tm&&!c.ev[n]){c.ev[n]=1;f()}};
  if(!c.a){c.a=1;hideActors();ig.visible=true;ig.add(pl);pl.visible=true;pl.scale.setScalar(.95);gd.g.visible=true;dog.g.visible=false;
    scene.background.setHex(0x070b18);scene.fog.color.setHex(0x070b18);scene.fog.density=.012;amb.color.setHex(0x4a5a90);amb.intensity=.75}
  doorP.rotation.y=-clamp((T-.9)/.7,0,1)*1.5;
  const w=clamp((T-1.2)/3.8,0,1),run=clamp((T-8)/4,0,1);
  const cos=T<6.5;jr.g.visible=cos&&T>1.2;pl.visible=!cos&&T>1.2;jr.g.scale.setScalar(.6);
  if(T<8){pl.position.set(0,0,.8+w*5.2);pl.rotation.y=0}else{pl.position.set(-run*18,0,6);pl.rotation.y=-Math.PI/2}
  jr.g.position.set(X+pl.position.x,pl.position.y,pl.position.z);jr.g.rotation.y=pl.rotation.y;
  const pw=(T>1.2&&T<5.2)||T>8,lw=pw?Math.sin(T*(T>8?16:7))*(T>8?.9:.5):0;pl.legs.forEach((l,i)=>{l.rotation.x=i?-lw:lw});jr.legL.rotation.x=lw;jr.legR.rotation.x=-lw;
  let tx=4.2,tz=3.6;
  if(T>=8){const k=clamp((T-8)/4.5,0,1);tx=4.2+(pl.position.x-4.2)*k*.82;tz=3.6+(pl.position.z-3.6)*k*.82}
  gd.g.position.set(X+tx,0,tz);gd.g.rotation.y=T<5.2?-Math.PI/2:Math.atan2(pl.position.x-tx,pl.position.z-tz);
  const gm=T>8;gd.legL.rotation.x=gm?Math.sin(T*14)*.8:0;gd.legR.rotation.x=-gd.legL.rotation.x;
  ev('bang',6.4,()=>{bang();beep(300,.3,'square',.1)});ev('swap',6.5,()=>beep(520,.2,'triangle',.08));
  ev('dog',8.3,()=>{dog.g.visible=true;beep(180,.25,'sawtooth',.1)});
  if(dog.g.visible){const dk=clamp((T-8.3)/4,0,1);dog.g.position.set(X+16-dk*(14+(-pl.position.x*0)+4),Math.abs(Math.sin(T*12))*.25,8-dk*2);dog.g.rotation.y=-Math.PI/2}
  if(T<8)cam.position.set(X+1,2.6,14-clamp(T/8,0,1)*2.2),cam.lookAt(X,2.6,0);else cam.position.set(X+1-run*8,2.6,11.8),cam.lookAt(X+pl.position.x*.6,1.8,5);
  cam.rotation.z=0;flash.position.copy(cam.position);
  pa.visible=T>3&&T<13;pa.position.set(X-13.6,0,11);pa.rotation.y=.6;
  const cn=C3CCAP.find(x=>T>=x[0]&&T<x[1]),cap=$('cap');if(cn){if(cap.textContent!==cn[2])cap.textContent=cn[2];cap.style.opacity=1}else cap.style.opacity=0;
  $('blk').style.opacity=T<.8?1-T/.8:T>12?clamp((T-12)/1.2,0,1):0;
  ev('card',13.4,()=>{$('blkt').innerHTML='<b>TQ found out!</b>The disguise is blown. TQ and the dog are right behind you, and the only way home is the main road… full of cars and buses. If you hit anything, TQ catches you.'+objCard('Run home! Change lanes with A/D or the arrow keys, jump low cars with W or Space (swipe on touch).')});
  $('blkt').style.opacity=T>=13.8?1:0;
  xmasTick(dt);if(T>21)endC3c()}
function cleanC3c(){if(ig){ig.visible=false;ig.add(pl)}if(doorP)doorP.rotation.y=0;gd.g.visible=false;jr.g.visible=false;jr.g.scale.setScalar(.72);dog.g.visible=false;snow.visible=false;cleanC2a()}
function endC3c(){$('blk').style.transition='none';$('blk').style.opacity=1;cleanC3c();cut=null;startC3d();
  requestAnimationFrame(()=>requestAnimationFrame(()=>{$('blk').style.transition='opacity 1.2s';$('blk').style.opacity=0}))}
function buildC3d(){
  runG=new THREE.Group();scene.add(runG);
  const M=(c,e)=>new THREE.MeshLambertMaterial({color:c,emissive:e||0}),B=(w,h,d,m,x,y,z)=>{const o=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),m);o.position.set(x,y,z);runG.add(o);return o};
  const rt=tex(64,(g,w)=>{g.fillStyle='#26262c';g.fillRect(0,0,w,w);g.fillStyle='#d8d8d8';g.fillRect(w*.333-1,6,2,w*.35);g.fillRect(w*.666-1,6,2,w*.35)},[1,(RUNL+60)/6]);
  const rd=new THREE.Mesh(new THREE.PlaneGeometry(9.6,RUNL+60),new THREE.MeshLambertMaterial({map:rt}));rd.rotation.x=-Math.PI/2;rd.position.set(RX,0,-RUNL/2);runG.add(rd);
  [-1,1].forEach(sd=>B(5,.3,RUNL+60,M(0x6a6d75),RX+sd*7.3,.15,-RUNL/2));
  const wt=tex(64,(g,w)=>{g.fillStyle='#161a2a';g.fillRect(0,0,w,w);for(let i=0;i<14;i++){g.fillStyle=Math.random()<.7?'#ffd070':'#3a4a6a';g.fillRect((i%4)*16+3,((i/4)|0)*16+3,9,9)}},[1,1]);
  for(let i=0;i<60;i++)[-1,1].forEach(sd=>{const h=8+Math.random()*16;B(6+Math.random()*4,h,10,new THREE.MeshLambertMaterial({map:wt,color:[0x8a8aa8,0xa88a8a,0x8aa88a,0x9a9ac8][i%4]}),RX+sd*(12+Math.random()*3),h/2,30-i*(RUNL+60)/60)});
  for(let z=10;z>-RUNL;z-=24)[-1,1].forEach(sd=>{B(.2,5,.2,M(0x333333),RX+sd*5.2,2.5,z);const l=new THREE.Mesh(new THREE.SphereGeometry(.35,8,8),new THREE.MeshBasicMaterial({color:i2(z)}));l.position.set(RX+sd*5.2,5.2,z);runG.add(l)});
  function i2(z){return [0xff5050,0x50ff70,0xffe070,0x70a8ff][Math.abs(Math.round(z/24))%4]}
  const hz=-RUNL-14;B(10,6,8,M(0xb8885a),RX,3,hz);const rf=new THREE.Mesh(new THREE.ConeGeometry(8,3.5,4),M(0x7a2a2a));rf.position.set(RX,7.7,hz);rf.rotation.y=Math.PI/4;runG.add(rf);
  B(2,3.2,.2,M(0x2aa84a),RX,1.6,hz+4.1);B(9.6,.06,.6,new THREE.MeshBasicMaterial({color:0xffe14a}),RX,.05,-RUNL);
  const sg=new THREE.Sprite(new THREE.SpriteMaterial({map:label('HOME','#ffd24a'),transparent:true,fog:false}));sg.scale.set(7,2.4,1);sg.position.set(RX,9.5,hz+4);runG.add(sg);runG.visible=false}
function genObs(g){const ob=[];let z=-45,safe=1;
  const M=c=>new THREE.MeshLambertMaterial({color:c,emissive:0x111111}),cc=[0xd8202a,0x2a6ad8,0xe8e8e8,0x2aa84a,0xffc83a,0x8a2ad8];
  while(z>-RUNL+25){safe=clamp(safe+((Math.random()*3|0)-1),0,2);const bus=Math.random()<.4;
    for(let l=0;l<3;l++){if(l===safe||Math.random()<.2)continue;const isBus=bus||Math.random()<.15,m=new THREE.Group(),o={l,z,len:isBus?10:4,w:isBus?2.6:2,top:isBus?3.2:1.4,vz:!isBus&&Math.random()<.3?6:0,m};
      if(isBus){const b=new THREE.Mesh(new THREE.BoxGeometry(2.6,3,10),M(Math.random()<.5?0xffc83a:0xd8202a));b.position.y=1.6;m.add(b);const w=new THREE.Mesh(new THREE.BoxGeometry(2.64,.9,9),M(0x1a2a4a));w.position.y=2.2;m.add(w)}
      else{const b=new THREE.Mesh(new THREE.BoxGeometry(2,.9,4),M(cc[Math.random()*6|0]));b.position.y=.65;m.add(b);const k=new THREE.Mesh(new THREE.BoxGeometry(1.7,.6,2),M(0x20304a));k.position.set(0,1.3,-.2);m.add(k)}
      m.position.set(RX+LX[l],0,z);g.add(m);ob.push(o)}
    z-=bus?26:17+Math.random()*7}
  return ob}
function startC3d(){
  lvl=5;phase=3;bun=0;gld=false;menu=false;lk=null;cut=null;reset();
  if(!runG)buildC3d();runG.visible=true;hideActors();
  if(runOG)runG.remove(runOG);runOG=new THREE.Group();runG.add(runOG);
  runG.add(pl);pl.visible=true;pl.scale.setScalar(.95);gd.g.visible=true;dog.g.visible=true;dog.ring.visible=dog.edge.visible=false;
  scene.background.setHex(0x0b1020);scene.fog.color.setHex(0x0b1020);scene.fog.density=.012;amb.color.setHex(0xa0a8c8);amb.intensity=.95;flash.intensity=.9;
  $('hud').style.display='';$('lbt').style.display=$('lbb').style.display='none';$('skip').style.display='none';$('mini').style.display='none';
  cut={t:0,k:'c3d',tl:1,px:0,yy:0,vy:0,z:0,sp:13,ob:genObs(runOG)};playing=true;
  say('Run home! A/D or ←/→ change lanes, W or Space jumps (swipe on touch). Cars can be jumped, buses cannot!','#5ef0ff',6)}
function cleanC3d(){if(runG)runG.visible=false;if(ig&&pl)ig.add(pl);gd.g.visible=false;dog.g.visible=false;snow.visible=false}
document.addEventListener('keydown',e=>{const c=cut;if(!(c&&c.k==='c3d'&&playing)||paused||e.repeat)return;const k=e.code;
  if(k==='KeyA'||k==='ArrowLeft')c.tl=Math.max(0,c.tl-1);else if(k==='KeyD'||k==='ArrowRight')c.tl=Math.min(2,c.tl+1);else if((k==='KeyW'||k==='ArrowUp'||k==='Space')&&c.yy<=.01)c.vy=11});
let tsx=0,tsy=0;document.addEventListener('touchstart',e=>{tsx=e.touches[0].clientX;tsy=e.touches[0].clientY},{passive:true});
document.addEventListener('touchend',e=>{const c=cut;if(!(c&&c.k==='c3d'&&playing)||paused)return;const t=e.changedTouches[0],dx=t.clientX-tsx,dy=t.clientY-tsy;
  if(Math.abs(dx)>Math.abs(dy)&&Math.abs(dx)>30)c.tl=clamp(c.tl+(dx>0?1:-1),0,2);else if((dy<-30||(Math.abs(dx)<20&&Math.abs(dy)<20))&&c.yy<=.01)c.vy=11},{passive:true});
function updC3d(dt){
  const c=cut;if(!playing||paused)return;
  c.t+=dt;c.sp=Math.min(13+c.t*.12,17);c.z-=c.sp*dt;c.px+=(LX[c.tl]-c.px)*Math.min(1,dt*14);
  c.vy-=24*dt;c.yy=Math.max(0,c.yy+c.vy*dt);if(c.yy===0&&c.vy<0)c.vy=0;
  pl.position.set(RX+c.px,c.yy,c.z);pl.rotation.y=Math.PI;if(pl.legs)pl.legs.forEach((l,i)=>{l.rotation.x=c.yy>0?.5:Math.sin(c.t*15+i*Math.PI)*.8});
  gd.g.position.set(RX+c.px*.7,0,c.z+16+Math.sin(c.t*3)*.4);gd.g.rotation.y=Math.PI;gd.legL.rotation.x=Math.sin(c.t*14)*.8;gd.legR.rotation.x=-gd.legL.rotation.x;
  dog.g.position.set(RX+c.px*.7+2.4,Math.abs(Math.sin(c.t*13))*.3,c.z+6);dog.g.rotation.y=Math.PI;
  cam.position.set(RX+c.px*.6,4.2,c.z+9);cam.lookAt(RX+c.px*.6,1.7,c.z-12);cam.rotation.z=0;flash.position.copy(cam.position);
  for(const o of c.ob){if(o.vz){o.z+=o.vz*dt;o.m.position.z=o.z}
    if(Math.abs(o.z-c.z)<o.len/2+.45&&Math.abs(c.px-LX[o.l])<o.w/2+.4&&c.yy<o.top-.15){end(false,'run');return}}
  const left=Math.max(0,Math.ceil(RUNL+c.z));$('count').textContent='🏠 '+left+' m';$('objt').textContent='OBJECTIVE: Dodge the cars and buses, and get home!';
  xmasTick(dt);
  if(c.z<=-RUNL){cleanC3d();lvl=5;startC3e()}}
const CAPE3=[[.5,3.8,'You made it home. You slammed the door and locked it twice.'],[4,6.8,'TQ and the dog were still out there, sniffing around your window…'],[7.2,10,'After a while, they gave up and walked away.'],[10.4,13,'Everything was quiet. Too quiet.'],[13.6,16.4,'TQ Junior: “See you soon.”'],[19.6,21.8,'TO BE CONTINUED…'],[22,25,'END OF CHAPTER 3']];
function sceneStart(){bag=false;bagK=0;bagG.scale.setScalar(.001);$('c').style.filter='';$('msg').style.opacity=0;if(!ig)buildIntro();if(!eg)buildEnd();
  $('hud').style.display='none';$('lbt').style.display=$('lbb').style.display='block';$('skip').style.display='block';$('cap').style.opacity=0;$('mini').style.display='none';$('lock').style.display='none';
  $('blk').style.transition='none';$('blk').style.opacity=1;$('blkt').style.opacity=0;flash.intensity=.4}
function sceneSetup(night){hideActors();gd.g.visible=false;dog.g.visible=false;eg.visible=true;eg.add(pl);pl.visible=true;pl.scale.setScalar(.95);pl.rotation.set(0,0,0);dsocks.forEach(x=>{x.visible=false});etl.intensity=0;
  if(night){elamp.intensity=1;esun.intensity=0;emoon.visible=true;scene.background.setHex(0x05060d);scene.fog.color.setHex(0x05060d);scene.fog.density=.03;amb.color.setHex(0x3a4470);amb.intensity=.5}
  else{elamp.intensity=0;esun.intensity=1.3;emoon.visible=false;scene.background.setHex(0xf2a860);scene.fog.color.setHex(0xf2a860);scene.fog.density=.018;amb.color.setHex(0xffe0c0);amb.intensity=.95}}
function startC3e(){sceneStart();cut={t:0,k:'c3e',ev:{}}}
function updC3e(dt){
  const c=cut;c.t+=dt;const T=c.t,W=EX,ev=(n,tm,f)=>{if(T>=tm&&!c.ev[n]){c.ev[n]=1;f()}};
  if(!c.a){c.a=1;sceneSetup(true)}
  const wk=clamp(T/4.6,0,1);
  if(T<4.8){pl.position.set(3-6.2*wk,Math.abs(Math.sin(T*12))*.06,5.2-8.6*wk);pl.rotation.y=Math.atan2(-6.2,-8.6);pl.legs.forEach((l,i)=>{l.rotation.x=Math.sin(T*12+i*Math.PI)*.7})}
  else{pl.position.set(-3.2,.45+Math.sin(T*1.6)*.015,-4.6);pl.rotation.set(0,0,0);pl.legs.forEach(l=>{l.rotation.x=0})}
  const out=clamp((T-7.2)/2.8,0,1),see=T>4.6&&T<10.2;
  gd.g.visible=see;gd.g.position.set(W+1.4+out*9,0,-7.8);gd.g.rotation.y=out>0?Math.PI/2:0;gd.legL.rotation.x=out>0&&out<1?Math.sin(T*7)*.6:0;gd.legR.rotation.x=-gd.legL.rotation.x;
  dog.g.visible=see;dog.g.position.set(W-1.4+out*9,Math.abs(Math.sin(T*9))*.1*(out>0),-7.6);dog.g.rotation.y=out>0?Math.PI/2:0;
  jr.g.visible=T>=13;jr.g.scale.setScalar(.8);jr.g.position.set(W-.2,Math.abs(Math.sin(T*3))*.06,-7.6);jr.g.rotation.y=0;
  ev('k',4.4,()=>beep(120,.08,'square',.2));ev('k2',4.7,()=>beep(120,.08,'square',.2));ev('j',13.4,()=>beep(900,.12,'square',.05));
  elamp.intensity=T>=16.3?0:(T>15.2&&T<16&&Math.sin(T*40)>0?.1:1);ev('lo',16.3,()=>beep(45,.7,'sawtooth',.2));
  pa.visible=T>4.6&&T<14;pa.position.set(W+2.6,0,-10.4);pa.rotation.y=0;cam.position.set(W+3.4,2.2,4.4-clamp(T/20,0,1)*1.2);cam.lookAt(W-1,1.7,-5.5);cam.rotation.z=0;flash.position.copy(cam.position);
  $('blk').style.opacity=T<1?1-T:T>=17?clamp((T-17)/.8,0,1):0;
  const cn=CAPE3.find(x=>T>=x[0]&&T<x[1]),cap=$('cap');if(cn){if(cap.textContent!==cn[2])cap.textContent=cn[2];cap.style.opacity=1}else cap.style.opacity=0;
  if(T>26)endC3e()}
function cleanC3e(){if(eg)eg.visible=false;elamp.intensity=0;emoon.visible=false;gd.g.visible=false;dog.g.visible=false;jr.g.visible=false;jr.g.scale.setScalar(.72);if(ig&&pl){ig.add(pl);pl.visible=false}cleanC2a()}
function endC3e(){cleanC3e();cut=null;gld=false;phase=0;reset();playing=false;$('msg').style.opacity=0;$('blk').style.transition='none';$('blk').style.opacity=0;$('blkt').style.opacity=0;end(true,'ch3')}
let beG=null;
const CAPBE=[[.4,3.6,'The town’s Christmas tree glowed brighter than ever.'],[3.8,7,'Every present was back where it belonged.'],[7.4,10.4,'Christmas morning. The best one in years.'],[11.6,14.2,'TQ: “You win this time…”'],[14.4,17.4,'TQ: “But I’ll ruin Christmas next year!”'],[19,21.4,'MERRY CHRISTMAS!'],[21.6,24.8,'END OF THE CHRISTMAS BUNDLE']];
function buildBc(){beG=new THREE.Group();eg.add(beG);const M=(c,e)=>new THREE.MeshStandardMaterial({color:c,emissive:e||0,roughness:.8}),add=(geo,m,x,y,z)=>{const o=new THREE.Mesh(geo,m);o.position.set(x,y,z);beG.add(o);return o};
  const gr=M(0x1c7a32);[[.9,1.1,.9],[.7,1,1.6],[.5,.9,2.25]].forEach(([r,h,y])=>add(new THREE.ConeGeometry(r,h,8),gr,3.8,y,-1.4));add(new THREE.OctahedronGeometry(.22),new THREE.MeshBasicMaterial({color:0xffe14a}),3.8,2.85,-1.4);
  for(let i=0;i<10;i++){const a=i*1.1;add(new THREE.SphereGeometry(.08,6,6),new THREE.MeshBasicMaterial({color:[0xff4040,0xffd24a,0x4060ff,0x40ff80][i%4]}),3.8+Math.cos(a)*.55,.8+i*.18,-1.4+Math.sin(a)*.55)}
  [0xd8202a,0xffd24a,0x2a6ad8,0x2aa84a,0xc83ad8].forEach((c,i)=>add(new THREE.BoxGeometry(.6,.45,.6),M(c),3.0+i*.45,.22,-.4+(i%2)*.5));
  const l=new THREE.PointLight(0xffd070,1.3,10);l.position.set(3.8,2,-.4);beG.add(l);beG.visible=false}
function startBc(){sceneStart();if(!beG)buildBc();cut={t:0,k:'bc',ev:{}}}
function updBc(dt){
  const c=cut;c.t+=dt;const T=c.t,W=EX;
  if(!c.a){c.a=1;sceneSetup(false);beG.visible=true;pl.position.set(-3.2,.45,-4.6)}
  pl.position.y=.45+Math.sin(T*1.6)*.015;
  const rise=clamp((T-9.6)/1.8,0,1),away=clamp((T-14.6)/3.4,0,1),see=T>=9.6&&T<18.4,ease=rise*rise*(3-2*rise);
  gd.g.visible=dog.g.visible=see;gd.g.position.set(W+.8+away*away*10,-3.8+3.8*ease,-7.8);gd.g.rotation.y=away>0?Math.PI/2:0;
  const lw=away>0&&away<1?Math.sin(T*8)*.7:0;gd.legL.rotation.x=lw;gd.legR.rotation.x=-lw;
  dog.g.position.set(W-1.6+away*away*10,-2.6+2.6*ease+(away>0?Math.abs(Math.sin(T*9))*.1:0),-7.6);dog.g.rotation.y=away>0?Math.PI/2:0;
  cam.position.set(W+.6,2.3,5-clamp(T/20,0,1)*1.2);cam.lookAt(W+.3,1.6,-3);cam.rotation.z=0;flash.position.copy(cam.position);
  $('blk').style.opacity=T<1?1-T:T>=18?clamp((T-18)/.8,0,1):0;
  const cn=CAPBE.find(x=>T>=x[0]&&T<x[1]),cap=$('cap');if(cn){if(cap.textContent!==cn[2])cap.textContent=cn[2];cap.style.opacity=1}else cap.style.opacity=0;
  if(T>26)endBc()}
function cleanBc(){if(beG)beG.visible=false;if(eg)eg.visible=false;esun.intensity=0;gd.g.visible=false;dog.g.visible=false;if(ig&&pl){ig.add(pl);pl.visible=false}cleanC2a()}
function endBc(){cleanBc();bunFin()}
const C3CAP=[[.5,3.6,'A quiet evening at home. You sit on the couch, staring at nothing.'],[3.8,6.2,'And then you remember something from five years ago…']];
function startC3a(){
  menu=false;bun=0;chap=3;gld=false;lvl=3;phase=3;if(!ig)buildIntro();if(!eg)buildEnd();
  $('ov').style.display='none';$('hud').style.display='none';$('lbt').style.display=$('lbb').style.display='block';$('skip').style.display='block';$('cap').style.opacity=0;
  playing=true;cut={t:0,k:'c3a',ev:{}};$('blk').style.transition='none';$('blk').style.opacity=1;$('blkt').style.opacity=0;flash.intensity=.4;bagG.scale.setScalar(.001)}
function updC3a(dt){
  const c=cut;c.t+=dt;const T=c.t;
  if(!c.a){c.a=1;worldObjs.forEach(o=>o.visible=false);eg.visible=true;eg.add(pl);pl.visible=true;pl.scale.setScalar(.95);pl.rotation.set(0,0,0);pl.position.set(-3.2,.45,-4.6);
    tq.g.visible=false;tq.lbl.visible=false;tq.icon.visible=false;dog.g.visible=false;dog.ring.visible=dog.edge.visible=false;exitG.visible=false;dsocks.forEach(x=>x.visible=false);
    elamp.intensity=1.1;etl.intensity=0;esun.intensity=0;emoon.visible=true;
    scene.background.setHex(0x2b2140);scene.fog.color.setHex(0x2b2140);scene.fog.density=.02;amb.color.setHex(0x8a7aa8);amb.intensity=.85}
  const k=Math.min(T/6,1),e=k*k*(3-2*k);pa.visible=true;pa.position.set(EX+5.4,0,-5.6);pa.rotation.y=-1.4;cam.position.set(EX+2.6-e*1.6,2.4-e*.3,3.2-e*1.2);cam.lookAt(EX-3.2,1.4,-4.8);cam.rotation.z=0;flash.position.copy(cam.position);
  const cn=C3CAP.find(x=>T>=x[0]&&T<x[1]),cap=$('cap');if(cn){if(cap.textContent!==cn[2])cap.textContent=cn[2];cap.style.opacity=1}else cap.style.opacity=0;
  let bo=1;if(T<.8)bo=1-T/.8;else if(T<6.2)bo=0;else if(T<7.4)bo=(T-6.2)/1.2;$('blk').style.opacity=bo;
  const ev=(n,tm,f)=>{if(T>=tm&&!c.ev[n]){c.ev[n]=1;f()}};
  ev('m',7.6,()=>{$('blkt').innerHTML='<b>5 years ago…</b>Stinkwood Hospital. The night Mrs. TQ gave birth to a very special baby: TQ Junior.'});
  ev('card',14.2,()=>{$('blkt').innerHTML='<b>'+chN(3)+'</b>TQ has stolen every stocking in town and hidden them all in the hospital. His wife is in her room, and the door is locked. TQ and the dog are on patrol.'+objCard('Collect 5 stockings across both floors, then reach the east door downstairs.')});
  $('blkt').style.opacity=(T>=8&&T<13.4)||T>=14.6?1:0;
  if(T>21.5)endC3a()}
function cleanC3a(){if(eg)eg.visible=false;if(elamp)elamp.intensity=0;if(emoon)emoon.visible=false;cleanC2a()}
function endC3a(){
  $('blk').style.transition='none';$('blk').style.opacity=1;cleanC3a();cut=null;reset();lock();
  requestAnimationFrame(()=>requestAnimationFrame(()=>{$('blk').style.transition='opacity 1.4s';$('blk').style.opacity=0}))}
function startC2a(){
  menu=false;bun=0;chap=2;gld=false;lvl=1;phase=3;if(!ig)buildIntro();if(!c2e)buildC2();
  $('ov').style.display='none';$('hud').style.display='none';$('lbt').style.display=$('lbb').style.display='block';$('skip').style.display='block';$('cap').style.opacity=0;
  playing=true;cut={t:0,k:'c2a',ev:{}};$('blk').style.transition='none';$('blk').style.opacity=1;$('blkt').style.opacity=0;flash.intensity=.4;bagG.scale.setScalar(.001)}
function updC2a(dt){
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
  ev('card',20.2,()=>{$('blkt').innerHTML='<b>'+chN(2)+'</b>'+objCard('Collect 5 books across both floors, then reach the east door downstairs.')});
  if(T>=20.6)$('blkt').style.opacity=1;
  if(T>27)endC2a()}
function cleanC2a(){
  if(c2e)c2e.visible=false;if(c2h)c2h.visible=false;
  if(ig&&pl){ig.add(pl);pl.rotation.set(0,0,0);pl.position.set(0,0,0);pl.visible=false}
  tq.g.visible=true;tq.g.rotation.set(0,0,0);tq.lbl.visible=true;tq.armR.rotation.x=-1.35;
  dog.g.visible=false;dog.g.rotation.set(0,0,0);flash.intensity=1.1;
  ['skip','lbt','lbb'].forEach(k=>$(k).style.display='none');$('cap').style.opacity=0;$('hud').style.display='';$('blkt').style.opacity=0}
function endC2a(){
  $('blk').style.transition='none';$('blk').style.opacity=1;
  cleanC2a();cut=null;reset();lock();
  requestAnimationFrame(()=>requestAnimationFrame(()=>{$('blk').style.transition='opacity 1.4s';$('blk').style.opacity=0}))}
function showChapters(){$('oquit').style.display='none';$('crst').style.display=bundleOK?'':'none';$('xm').style.display='';$('ttl').textContent=UI.title;$('sub').textContent=MENU_SUB;$('go').style.display='none';$('tut').style.display='none';$('ctl').style.display='none';$('gfxb').style.display='none';$('chs').style.display='flex';const v=$('ver');if(v)v.style.display=''}
// ---------- ending cinematic ----------
const EX=600;let eg=null,elamp=null,etl=null,esun=null,emoon=null,dsocks=[],hw=[],fin=null;
const XP=[-15,-12,-6,0,6,12,16],TT=[.6,1.4,2.7,4,5.3,6.6,7.6];
const CAPE=[[.4,4.2,'By sunrise, you had returned every stolen stocking.'],[4.4,7.2,'The whole town slept peacefully again.'],[9.6,12.6,PH.home],[17.2,20.2,'TQ: “You missed one…”'],[22.4,24.6,'TO BE CONTINUED…'],[24.8,27.6,'END OF CHAPTER 1']];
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
function startC1d(){
  if(!ig)buildIntro();if(!eg)buildEnd();
  fin={t:0,ev:{},dl:[],hb:11.5,cx:-20};playing=false;unlockMouse();eg.visible=true;eg.add(pl);pl.visible=true;pl.scale.setScalar(.95);
  tq.g.visible=false;tq.lbl.visible=false;tq.icon.visible=false;bagG.scale.setScalar(.001);dog.g.visible=false;exitG.visible=false;
  elamp.intensity=0;etl.intensity=0;esun.intensity=1.3;emoon.visible=false;dsocks.forEach(s=>s.visible=false);hw.forEach(w=>w.material.color.setHex(0x2a2438));
  $('hud').style.display='none';$('lbt').style.display=$('lbb').style.display='block';$('cap').style.opacity=0;$('lock').style.display='none';$('skip').style.display='block';$('mini').style.display='none';
  scene.background.setHex(0xf2a860);scene.fog.color.setHex(0xf2a860);scene.fog.density=.018;amb.color.setHex(0xffe0c0);amb.intensity=.95;flash.intensity=.15;
  $('blk').style.transition='none';$('blk').style.opacity=1}
function cleanC1d(){
  fin=null;if(eg)eg.visible=false;if(c2e)c2e.visible=false;e2Off();if(ig&&pl){ig.add(pl);pl.rotation.set(0,0,0);pl.visible=false}
  tq.g.visible=true;tq.lbl.visible=true;tq.g.rotation.set(0,0,0);flash.intensity=1.1;
  ['skip','lbt','lbb'].forEach(k=>$(k).style.display='none');$('cap').style.opacity=0;$('hud').style.display=''}
function endC1d(){cleanC1d();phase=0;reset();playing=false;$('msg').style.opacity=0;$('blk').style.transition='none';$('blk').style.opacity=0;end(true)}
function updC1d(dt){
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
  if(T>28)endC1d()}
// ---------- chapter 2 ending (same format as chapter 1's) ----------
let e2b=null,e2gl=null;
const CAPE2=[[.4,3.6,'By sunrise, all 5 library books were back where they belong.'],[3.8,7.2,'The school was quiet again.'],[9.6,12.6,PH.home],[12.8,16.8,'Something is out there\u2026'],[17.2,20.2,'TQ: \u201cNice flying.\u201d'],[22.4,24.6,'TO BE CONTINUED\u2026'],[24.8,27.6,'END OF CHAPTER 2']];
function e2Off(){if(e2b)e2b.forEach(b=>{b.visible=false});if(e2gl)e2gl.visible=false;wf.g.visible=false;dog.g.rotation.set(0,0,0);dog.g.visible=false}
function startC2d(){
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
function updC2d(dt){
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
  if(T>28)endC2d()}
function endC2d(){cleanC1d();gld=false;phase=0;reset();playing=false;$('msg').style.opacity=0;$('blk').style.transition='none';$('blk').style.opacity=0;end(true,'ch2');}
