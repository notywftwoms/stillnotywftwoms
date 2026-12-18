// ---------- levels: mansion (0) and prison (1) ----------
function makePrison(){
  const g=Array.from({length:17},()=>Array(21).fill('#'));
  const carve=(c0,r0,c1,r1)=>{for(let r=r0;r<=r1;r++)for(let c=c0;c<=c1;c++)g[r][c]='.'};
  carve(1,1,19,1);carve(1,15,19,15);carve(1,1,1,15);carve(19,1,19,15);carve(1,8,19,8);
  [3,7,11,15].forEach(x=>{carve(x,3,x+2,6);carve(x,10,x+2,13);carve(x+1,2,x+1,2);carve(x+1,14,x+1,14)});
  [[6,4],[10,4],[14,4],[6,11],[10,11],[14,11],[8,7],[12,7],[8,9],[12,9]].forEach(([c,r])=>carve(c,r,c,r));
  return g.map(r=>r.join(''))}
const wallS=tex(128,(g,w)=>{g.fillStyle='#9aa0aa';g.fillRect(0,0,w,w);for(let y=10;y<w-10;y+=28)for(let x=12;x<w-12;x+=36){g.fillStyle=((x*7+y*3)%5<2)?'#ffd98a':'#39414d';g.fillRect(x,y,20,16)}},[1,1]);
const floorS=tex(64,(g,w)=>{g.fillStyle='#2c2f36';g.fillRect(0,0,w,w);g.fillStyle='#24272d';g.fillRect(0,0,w/2,w/2);g.fillRect(w/2,w/2,w/2,w/2)},[1,1]);
function makeStreet(){
  const g=Array.from({length:25},()=>Array(25).fill('.'));
  for(let i=0;i<25;i++){g[0][i]=g[24][i]=g[i][0]=g[i][24]='#'}
  const fill=(c0,r0,c1,r1)=>{for(let r=r0;r<=r1;r++)for(let c=c0;c<=c1;c++)g[r][c]='#'},carve=(c0,r0,c1,r1)=>{for(let r=r0;r<=r1;r++)for(let c=c0;c<=c1;c++)g[r][c]='.'};
  for(let bc=0;bc<3;bc++)for(let br=0;br<3;br++){const x=3+7*bc,y=3+7*br;fill(x,y,x+4,y+4);if((bc+br)%2===0)carve(x+2,y,x+2,y+4);else carve(x,y+2,x+4,y+2)}
  return g.map(r=>r.join(''))}
// ---------- chapter 2: school (two floors) ----------
function makeFloor(kind){
  const W=23,Hh=15,g=Array.from({length:Hh},()=>Array(W).fill('#'));
  const carve=(c0,r0,c1,r1)=>{for(let r=r0;r<=r1;r++)for(let c=c0;c<=c1;c++)g[r][c]='.'};
  carve(1,7,21,7);carve(1,1,1,13);carve(21,1,21,13);
  [3,9,15].forEach(x=>{carve(x,1,x+4,5);carve(x,9,x+4,13);carve(x+2,6,x+2,6);carve(x+2,8,x+2,8);
    if(kind===0){[x+1,x+3].forEach(c=>{g[3][c]='#';g[11][c]='#'})}else{g[3][x+2]='#';g[11][x+2]='#'}});
  [[8,3],[14,3],[8,11],[14,11]].forEach(([c,r])=>carve(c,r,c,r));
  return g.map(r=>r.join(''))}
function makePrison4(){const g=makePrison().map(r=>r.split(''));[[10,4],[10,11]].forEach(([c,r])=>{g[r][c]='#'});g[15][1]='#';return g.map(r=>r.join(''))}
const FL1=[makeFloor(0),makeFloor(1)],ST1=[[1,1,1,2],[21,13,21,12]],FL2=[makePrison4(),makePrison()],ST2=[[3,6,3,5],[17,13,17,12]];
let FL=FL1,STAIRS=ST1,lvl=1,bun=0,slowZ=[],gas=0,bundleOK=(()=>{try{return localStorage.getItem('wrath.xmas.bundle')==='1'}catch(e){return false}})();
const XMAS=true;
const FL4=[M0.map((r,i)=>i===8?r.slice(0,14)+'.':r),M0.slice().reverse()],ST4=[[1,13,1,12],[13,1,13,2]],CL4=[[3,1,0],[11,12,0],[3,2,1],[9,4,1],[12,11,1]];
const FL3=[FL1[0],FL1[1].map((r,i)=>i===8?r.slice(0,17)+'#'+r.slice(18):r)],lblMrs=label('MRS TQ \u2014 LOCKED','#ffb3e6');
const lblUp=label('\u25b2 UP','#ffe14a'),lblDn=label('\u25bc DOWN','#ffe14a'),lblSeal=label('\u25bc SEALED','#ff5470');
const wallC=tex(128,(g,w)=>{g.fillStyle='#d8d9c0';g.fillRect(0,0,w,w);g.fillStyle='#5f8a7a';g.fillRect(0,w*.45,w,w*.55);g.strokeStyle='#3f6256';g.lineWidth=2;for(let x=0;x<w;x+=32){g.strokeRect(x+3,w*.45+6,26,w*.55-12)}g.fillStyle='#e9eadb';g.fillRect(0,w*.4,w,5)},[1,1]);
const floorC=tex(64,(g,w)=>{g.fillStyle='#b9bfae';g.fillRect(0,0,w,w);g.fillStyle='#98a08e';g.fillRect(0,0,w/2,w/2);g.fillRect(w/2,w/2,w/2,w/2)},[1,1]);
const wallH=tex(128,(g,w)=>{g.fillStyle='#eef4f4';g.fillRect(0,0,w,w);g.fillStyle='#6fc0b8';g.fillRect(0,w*.5,w,w*.5);g.fillStyle='#fff';g.fillRect(0,w*.46,w,5);g.fillStyle='#d8202a';g.fillRect(w*.45,w*.12,w*.1,w*.3);g.fillRect(w*.37,w*.2,w*.26,w*.1)},[1,1]);
const floorH=tex(64,(g,w)=>{g.fillStyle='#d4ece8';g.fillRect(0,0,w,w);g.fillStyle='#b4d8d2';g.fillRect(0,0,w/2,w/2);g.fillRect(w/2,w/2,w/2,w/2)},[1,1]);
const wallF=tex(128,(g,w)=>{g.fillStyle='#2b2d31';g.fillRect(0,0,w,w);g.strokeStyle='#17181b';g.lineWidth=3;for(let y=0;y<w;y+=32){g.beginPath();g.moveTo(0,y);g.lineTo(w,y);g.stroke()}g.fillStyle='#43464c';for(let y=8;y<w;y+=32)for(let x=8;x<w;x+=40){g.fillRect(x,y,4,4)}g.fillStyle='#55585e';g.fillRect(0,w*.9,w,w*.04)},[1,1]);
const floorF=tex(64,(g,w)=>{g.fillStyle='#1d1e21';g.fillRect(0,0,w,w);g.fillStyle='#161719';g.fillRect(0,0,w/2,w/2);g.fillRect(w/2,w/2,w/2,w/2)},[1,1]);
const pbooks=[];
(function(){
  const c=document.createElement('canvas');c.width=c.height=64;const g=c.getContext('2d'),gr=g.createRadialGradient(32,32,0,32,32,32);gr.addColorStop(0,'rgba(255,230,120,.9)');gr.addColorStop(1,'rgba(255,230,120,0)');g.fillStyle=gr;g.fillRect(0,0,64,64);
  const gt=new THREE.CanvasTexture(c),cols=[0xc0392b,0x2e86c1,0x27ae60,0x8e44ad,0xe67e22];
  [[5,4,1],[17,2,1],[11,12,1],[11,2,0],[17,12,0]].forEach(([cc,r,fl],i)=>{
    const k=new THREE.Group(),p=ctr(cc,r);k.position.set(p[0],1,p[1]);k.visible=false;
    const cover=new THREE.Mesh(new THREE.BoxGeometry(.55,.14,.4),new THREE.MeshLambertMaterial({color:cols[i],emissive:0x222222})),pages=new THREE.Mesh(new THREE.BoxGeometry(.5,.1,.36),new THREE.MeshLambertMaterial({color:0xf4f0e0,emissive:0x333333}));pages.position.set(.03,0,0);
    const sp=new THREE.Sprite(new THREE.SpriteMaterial({map:gt,blending:THREE.AdditiveBlending,transparent:true,depthWrite:false,fog:false}));sp.scale.set(2.4,2.4,1);
    k.add(cover,pages,sp);scene.add(k);pbooks.push({g:k,got:false,x:p[0],z:p[1],fl})})})();
pbooks.forEach((b,i)=>{const L=c=>new THREE.MeshLambertMaterial({color:c,emissive:0x222222}),m1=L(i%2?0xd8202a:0x2aa84a),sk=new THREE.Group();
  const a=new THREE.Mesh(new THREE.BoxGeometry(.22,.6,.22),m1),f=new THREE.Mesh(new THREE.BoxGeometry(.22,.2,.5),m1),t=new THREE.Mesh(new THREE.BoxGeometry(.3,.14,.3),L(0xffffff));
  a.position.y=.1;f.position.set(0,-.1,.14);t.position.y=.45;sk.add(a,f,t);sk.visible=false;b.g.add(sk);b.sk=sk;
  const ty=new THREE.Group(),tm=L(0xa8693a),sp1=(r,x,y,z)=>{const o=new THREE.Mesh(new THREE.SphereGeometry(r,8,8),tm);o.position.set(x,y,z);ty.add(o)};sp1(.2,0,0,0);sp1(.15,0,.27,0);sp1(.06,-.12,.4,0);sp1(.06,.12,.4,0);ty.visible=false;b.g.add(ty);b.toy=ty;
  const cl=new THREE.Group(),bx=(w,h,d,c,x,y,z)=>{const o=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),L(c));o.position.set(x,y,z);cl.add(o)};
  [()=>{bx(.5,.18,.5,0x2a6ad8,0,0,0);bx(.5,.06,.3,0x1c4a9a,0,-.06,.35)},()=>{bx(.5,.5,.2,0xff8a1f,0,0,0);bx(.2,.4,.18,0xff8a1f,-.35,-.05,0);bx(.2,.4,.18,0xff8a1f,.35,-.05,0)},
   ()=>{bx(.2,.6,.2,0x2a4a8a,-.14,0,0);bx(.2,.6,.2,0x2a4a8a,.14,0,0)},()=>{bx(.22,.15,.4,0xd8202a,-.15,0,.05);bx(.22,.15,.4,0xd8202a,.15,0,.05)},()=>{bx(.4,.5,.2,0x2aa84a,0,0,0);bx(.3,.2,.08,0xffd24a,0,-.1,.14)}][i]();
  cl.visible=false;b.g.add(cl);b.cl=cl;b.o=[b.x,b.z,b.fl,b.g.position.x,b.g.position.z]});
const pparts=[];
(function(){
  const c=document.createElement('canvas');c.width=c.height=64;const g=c.getContext('2d'),gr=g.createRadialGradient(32,32,0,32,32,32);gr.addColorStop(0,'rgba(140,255,200,.9)');gr.addColorStop(1,'rgba(140,255,200,0)');g.fillStyle=gr;g.fillRect(0,0,64,64);
  const gt=new THREE.CanvasTexture(c),LM=m=>new THREE.MeshLambertMaterial({color:m,emissive:0x222222});
  const mk=i=>{const k=new THREE.Group();
    if(i===0){k.add(new THREE.Mesh(new THREE.BoxGeometry(.75,.07,.55),LM(0xf2f2f2)))}
    else if(i===1){[0,1].forEach(j=>{const r=new THREE.Mesh(new THREE.CylinderGeometry(.04,.04,.8,8),LM(0x9aa4b0));r.rotation.z=Math.PI/2;r.rotation.y=j?.8:-.8;k.add(r)})}
    else if(i===2){const t=new THREE.Mesh(new THREE.TorusGeometry(.28,.07,8,16),LM(0xb98a50));t.rotation.x=Math.PI/2;k.add(t)}
    else if(i===3){k.add(new THREE.Mesh(new THREE.CylinderGeometry(.24,.24,.16,14),LM(0xe6c229)))}
    else{[0,1,2].forEach(j=>{const b=new THREE.Mesh(new THREE.BoxGeometry(.7,.05,.14),LM(0x8a5a2a));b.position.set(0,j*.07,(j-1)*.17);k.add(b)})}
    return k};
  [[4,4,1],[13,5,1],[9,12,1],[16,4,0],[5,12,0]].forEach(([cc,r,fl],i)=>{
    const k=mk(i),p=ctr(cc,r);k.position.set(p[0],1,p[1]);k.visible=false;
    const sp=new THREE.Sprite(new THREE.SpriteMaterial({map:gt,blending:THREE.AdditiveBlending,transparent:true,depthWrite:false,fog:false}));sp.scale.set(2.4,2.4,1);k.add(sp);
    scene.add(k);pparts.push({g:k,got:false,x:p[0],z:p[1],fl})})})();
const M1=makePrison(),M2=makeStreet();let worldObjs=[],cams=[];
function xmasDecor(add,p){
  let sd=(p+1)*977+lvl*131+(p===3?pf:0)*17+7;const rnd=()=>(sd=sd*16807%2147483647)/2147483647;
  const L=c=>new THREE.MeshLambertMaterial({color:c}),B=c=>new THREE.MeshBasicMaterial({color:c}),grn=L(0x1c7a32),yel=B(0xffe14a),cols=[0xd8202a,0x2aa84a,0x2a6ad8,0xffc83a,0xc83ad8];
  const mk=(g,geo,m,x,y,z)=>{const o=new THREE.Mesh(geo,m);o.position.set(x,y,z);g.add(o);return o};
  const tree=(x,z)=>{const g=new THREE.Group();mk(g,new THREE.CylinderGeometry(.14,.18,.5,6),L(0x5a3a1a),0,.25,0);
    [[.85,1.1,.9],[.65,1,1.55],[.45,.9,2.15]].forEach(([r,h,y])=>mk(g,new THREE.ConeGeometry(r,h,8),grn,0,y,0));mk(g,new THREE.OctahedronGeometry(.2),yel,0,2.75,0);
    for(let i=0;i<8;i++){const a=i*2.4,r=(.8-i*.08)*.8;mk(g,new THREE.SphereGeometry(.07,6,6),B(cols[i%5]),Math.cos(a)*r,.9+i*.22,Math.sin(a)*r)}g.position.set(x,0,z);add(g)};
  const gift=(x,z)=>{const g=new THREE.Group(),w=.45+rnd()*.4,h=.35+rnd()*.35;mk(g,new THREE.BoxGeometry(w,h,w),L(cols[rnd()*5|0]),0,h/2,0);
    mk(g,new THREE.BoxGeometry(w+.02,h+.02,.08),yel,0,h/2,0);mk(g,new THREE.BoxGeometry(.08,h+.02,w+.02),yel,0,h/2,0);mk(g,new THREE.SphereGeometry(.1,6,6),yel,0,h+.05,0);g.position.set(x,0,z);g.rotation.y=rnd()*6;add(g)};
  const wreath=(x,z,ry)=>{const g=new THREE.Group();mk(g,new THREE.TorusGeometry(.5,.13,6,14),grn,0,0,0);mk(g,new THREE.SphereGeometry(.16,6,6),L(0xd8202a),0,-.5,.1);g.position.set(x,2.3,z);g.rotation.y=ry;add(g)};
  const cd=[];for(let r=1;r<R-1;r++)for(let c=1;c<C-1;c++){if(M[r][c]!=='.')continue;
    const dx=M[r][c+1]==='#'?1:M[r][c-1]==='#'?-1:0,dz=M[r+1][c]==='#'?1:M[r-1][c]==='#'?-1:0;if(dx||dz)cd.push([c,r,dx,dz])}
  for(let i=cd.length-1;i>0;i--){const j=rnd()*(i+1)|0;[cd[i],cd[j]]=[cd[j],cd[i]]}
  cd.forEach(([c,r,dx,dz],i)=>{if(i>cd.length*GFX.decor)return;const q=ctr(c,r),x=q[0]+dx*CS*.3,z=q[1]+dz*CS*.3;
    if(i<9)tree(x,z);else if(i<35){gift(x,z);if(rnd()<.5)gift(x+(dz?.7:0),z+(dx?.7:0))}else if(i<43&&p!==2&&!(dx&&dz))wreath(q[0]+dx*CS*.49,q[1]+dz*CS*.49,dx?Math.PI/2:0)})}
function xmasObst(add,p){
  let sd=(p+1)*733+bun*91+(p===3?pf:0)*13+5;const rnd=()=>(sd=sd*16807%2147483647)/2147483647;
  const L=c=>new THREE.MeshLambertMaterial({color:c}),B=c=>new THREE.MeshBasicMaterial({color:c}),cols=[0xd8202a,0x2aa84a,0x2a6ad8,0xffc83a,0xc83ad8];
  const mk=(g,geo,m,x,y,z)=>{const o=new THREE.Mesh(geo,m);o.position.set(x,y,z);g.add(o);return o};
  const disc=(g,c,op)=>{const d=mk(g,new THREE.CircleGeometry(1.55,20),new THREE.MeshLambertMaterial({color:c,transparent:true,opacity:op}),0,.03,0);d.rotation.x=-Math.PI/2};
  const cd=[];for(let r=1;r<R-1;r++)for(let c=1;c<C-1;c++)if(M[r][c]==='.')cd.push([c,r]);
  for(let i=cd.length-1;i>0;i--){const j=rnd()*(i+1)|0;[cd[i],cd[j]]=[cd[j],cd[i]]}
  cd.slice(0,bun===3?30:bun===2?7:9).forEach(([c,r])=>{const q=ctr(c,r),g=new THREE.Group();g.position.set(q[0],0,q[1]);
    if(bun===1){disc(g,0x1c4a2a,.85);for(let i=0;i<14;i++){const a=rnd()*6.28,d=rnd()*1.3;mk(g,new THREE.SphereGeometry(.1,6,6),B(cols[i%5]),Math.cos(a)*d,.14,Math.sin(a)*d)}
      for(let i=0;i<3;i++){const w=mk(g,new THREE.BoxGeometry(2.4,.04,.05),L(0x103018),0,.08,0);w.rotation.y=i*1.05+rnd()}}
    else if(bun===2){disc(g,0x6b3a1a,.95);for(let i=0;i<5;i++){const a=rnd()*6.28,d=rnd()*1.2;mk(g,new THREE.SphereGeometry(.13,6,6),L(0x9a5a2a),Math.cos(a)*d,.06,Math.sin(a)*d)}}
    else{[[1,0,0,0],[.8,.7,0,.4],[.7,-.5,.5,-.4]].forEach(([r,x,y,z])=>{mk(g,new THREE.SphereGeometry(r,10,8),L(0xf4f8ff),x,0,z).scale.set(1,.4,1)})}
    add(g);slowZ.push({x:q[0],z:q[1],r:1.6})})}
let zin=false,nextJ=0;
function slowF(){if(!bun)return 1;let inz=false;for(const z of slowZ)if(Math.hypot(P.x-z.x,P.z-z.z)<z.r){inz=true;break}
  if(inz){if(!zin){zin=true;say(['','Tangled in Christmas lights! Keep pushing!','Stuck in sticky gingerbread goo!','Wading through a snow drift!'][bun],'#9be7ff',2)}
    if(moving&&t>nextJ){nextJ=t+.28;beep(bun===1?1100+Math.random()*500:bun===2?140:600,.06,bun===2?'sine':'triangle',.05)}return .45}
  zin=false;return 1}
const snow=(()=>{const n=500,a=new Float32Array(n*3);for(let i=0;i<n;i++){a[i*3]=(Math.random()-.5)*50;a[i*3+1]=(Math.random()-.5)*18;a[i*3+2]=(Math.random()-.5)*50}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(a,3));
  const m=new THREE.Points(g,new THREE.PointsMaterial({color:0xffffff,size:.22,transparent:true,opacity:.9,fog:false,depthWrite:false}));m.frustumCulled=false;m.visible=false;scene.add(m);return m})();
function xmasTick(dt){snow.visible=XMAS&&(phase===2||!!(cut&&(cut.k==='c3d'||cut.k==='c3c')));if(!snow.visible)return;snow.position.copy(cam.position);const a=snow.geometry.attributes.position.array;
  for(let i=0;i<a.length;i+=3){a[i+1]-=dt*2.2;a[i]+=Math.sin(a[i+1]+i)*dt*.4;if(a[i+1]<-9)a[i+1]+=18}snow.geometry.attributes.position.needsUpdate=true}
function buildWorld(p){
  worldObjs.forEach(o=>scene.remove(o));worldObjs=[];
  M=p===2?M2:p===3?FL[pf]:p?M1:M0;R=M.length;C=M[0].length;
  const th=p===2?{bg:0x0b1226,fd:.03,w:wallS,f:floorS,c:null,a:0x7088b8,ai:.95,l:0xffd080,y:5,L:[[1,1],[8,8],[15,15],[15,1],[1,15],[22,22]]}:p===3&&lvl!==2?{bg:bun===2?0x08090b:lvl===4?0x120a1a:0x0b0f18,fd:bun===2?.07:lvl===4?.065:.045,w:bun===2?wallF:lvl===4?wallT:lvl===3?wallH:wallC,f:bun===2?floorF:lvl===4?floorT:lvl===3?floorH:floorC,c:bun===2?0x101113:lvl===4?0x1b0f26:lvl===3?0xd8e4e2:0x1c2230,a:bun===2?0x6a6d75:lvl===4?0x8060a0:0x7080a0,ai:.75,l:bun===2?0xc9ced8:lvl===4?0xffa050:0xdfe8ff,L:lvl===4?[[3,2],[10,2],[7,8],[11,12]]:[[4,7],[11,7],[18,7],[1,3],[21,11]]}:p?{bg:0x0a0e14,fd:.075,w:wallP,f:floorP,c:0x15181d,a:0x7090b0,l:0x9ac8ff,L:[[10,1],[10,8],[10,15],[1,8],[19,4],[19,12]]}:{bg:0x120a1a,fd:.065,w:wallT,f:floorT,c:0x1b0f26,a:0x8060a0,l:0xffa050,L:[[3,2],[10,2],[7,8],[11,12]]};
  scene.background.setHex(th.bg);scene.fog.color.setHex(th.bg);scene.fog.density=th.fd;amb.color.setHex(th.a);amb.intensity=th.ai||.6;th.f.repeat.set(C*2,R*2);
  const add=o=>{scene.add(o);worldObjs.push(o);return o};
  const lam=p===3,wm=lam?new THREE.MeshLambertMaterial({map:th.w}):new THREE.MeshStandardMaterial({map:th.w,roughness:.9});
  const wl=[];for(let r=0;r<R;r++)for(let c=0;c<C;c++)if(M[r][c]==='#')wl.push([c,r]);
  const im=add(new THREE.InstancedMesh(wallG,wm,wl.length)),od=new THREE.Object3D(),cl=new THREE.Color();im.frustumCulled=false;
  wl.forEach(([c,r],i)=>{od.position.set((c+.5)*CS,H/2,(r+.5)*CS);od.updateMatrix();im.setMatrixAt(i,od.matrix);
    if(p===2){const hm=c>=10&&c<=14&&r>=10&&r<=14;cl.setHSL(hm?.11:(((c/7|0)*.19+(r/7|0)*.13)%1),hm?.55:.28,hm?.62:.42)}else cl.setRGB(1,1,1);im.setColorAt(i,cl)});
  im.instanceMatrix.needsUpdate=true;im.instanceColor.needsUpdate=true;
  const fl=add(new THREE.Mesh(new THREE.PlaneGeometry(C*CS,R*CS),gfxFloorMat(th.f,lam)));fl.rotation.x=-Math.PI/2;fl.position.set(C*CS/2,0,R*CS/2);gfxFloorMesh=fl;fl.userData={map:th.f,lam};
  if(th.c!==null){const ce=add(new THREE.Mesh(new THREE.PlaneGeometry(C*CS,R*CS),(lam?new THREE.MeshLambertMaterial({color:th.c}):new THREE.MeshStandardMaterial({color:th.c}))));ce.rotation.x=Math.PI/2;ce.position.set(C*CS/2,H,R*CS/2)}
  th.L.slice(0,GFX.lights).forEach(([c,r])=>{const l=add(new THREE.PointLight(th.l,.9,18)),q=ctr(c,r);l.position.set(q[0],th.y||3.4,q[1]);
    const b=add(new THREE.Mesh(new THREE.SphereGeometry(.25,8,8),new THREE.MeshBasicMaterial({color:XMAS?[0xff4040,0x40ff60,0xffd24a,0x60a0ff][(c+r)%4]:th.l})));b.position.copy(l.position)});
  if(p===3)STAIRS.forEach(([c,r])=>{const q=ctr(c,r);
    for(let i=0;i<5;i++){const st=add(new THREE.Mesh(new THREE.BoxGeometry(3.2,.35*(i+1),.55),new THREE.MeshLambertMaterial({color:i%2?0xd8c27a:0xb89a4a})));st.position.set(q[0],.175*(i+1),q[1]-1.1+i*.55)}
    const lb=add(new THREE.Sprite(new THREE.SpriteMaterial({map:pf?lblDn:lblUp,transparent:true,fog:false})));lb.scale.set(3,1.1,1);lb.position.set(q[0],3.6,q[1])});
  if(p===3&&lvl===2&&pf===0){const q=ctr(2,15),sl=add(new THREE.Sprite(new THREE.SpriteMaterial({map:lblSeal,transparent:true,fog:false})));sl.scale.set(3.2,1.2,1);sl.position.set(q[0],3.2,q[1])}
  cams=[];if(XMAS)xmasDecor(add,p);
  slowZ=[];if(bun)xmasObst(add,p);
  if(p===2&&bun===3){const g=new THREE.Group(),G=new THREE.MeshLambertMaterial({color:0x1c7a32});[[2.6,3.2,2.2],[2,3,4.4],[1.4,2.6,6.4]].forEach(([r,h,y])=>{const o=new THREE.Mesh(new THREE.ConeGeometry(r,h,10),G);o.position.y=y;g.add(o)});
    const st=new THREE.Mesh(new THREE.OctahedronGeometry(.6),new THREE.MeshBasicMaterial({color:0xffe14a}));st.position.y=8.4;g.add(st);const pl2=new THREE.PointLight(0xffd070,1.4,30);pl2.position.y=5;g.add(pl2);const tl=new THREE.Sprite(new THREE.SpriteMaterial({map:label('TREE','#ffd24a'),transparent:true,fog:false}));tl.scale.set(5,1.8,1);tl.position.y=10.8;g.add(tl);g.position.set(TREE[0],0,TREE[1]);add(g)}
  if(p===3&&lvl===4&&pf===0){const q=ctr(13,8),og=add(new THREE.Mesh(new THREE.PlaneGeometry(16,22),new THREE.MeshLambertMaterial({color:0xe8eef6})));og.rotation.x=-Math.PI/2;og.position.set(C*CS+8,.02,q[1]);const lt=add(new THREE.PointLight(0xffe2a0,1.3,24));lt.position.set(q[0]+8,4,q[1])}
  if(p===3&&lvl===3&&pf===1){const q=ctr(17,8),z=q[1]-CS/2,d=add(new THREE.Mesh(new THREE.BoxGeometry(2.6,3.4,.14),new THREE.MeshLambertMaterial({color:0xf0f4f4,emissive:0x222a2a})));d.position.set(q[0],1.7,z+.15);
    const k=add(new THREE.Mesh(new THREE.BoxGeometry(.3,.3,.1),new THREE.MeshBasicMaterial({color:0xd8202a})));k.position.set(q[0]+.8,1.6,z+.05);
    const sg=add(new THREE.Sprite(new THREE.SpriteMaterial({map:lblMrs,transparent:true,fog:false})));sg.scale.set(4.2,1.4,1);sg.position.set(q[0],3.9,z+.2)}
  if(p===3&&lvl===2){
    const dm=new THREE.MeshLambertMaterial({color:0x222831}),rm=new THREE.MeshBasicMaterial({color:0xff2030}),bm=new THREE.MeshBasicMaterial({color:0xff3040,transparent:true,opacity:.85,fog:false});
    [3,7,11,15].forEach((x0,i)=>{[0,1].forEach(side=>{
      const east=i%2===0,cx=east?(x0+3)*CS-.5:x0*CS+.5,cz=side?40.5:27.5,a0=side?(east?3*Math.PI/4:Math.PI/4):(east?-3*Math.PI/4:-Math.PI/4);
      const put=(geo,m,y)=>{const o=add(new THREE.Mesh(geo,m));o.position.set(cx,y,cz);return o};
      put(new THREE.BoxGeometry(.6,.35,.6),dm,2.5);put(new THREE.BoxGeometry(.12,1.2,.12),dm,1.85);put(new THREE.SphereGeometry(.13,8,8),rm,1.1);put(new THREE.SphereGeometry(.09,8,8),rm,2.7);
      cams.push({cx,cz,a0,A:.34,ph:i*1.7+side*2.3,beam:add(new THREE.Mesh(new THREE.BoxGeometry(1,.05,.05),bm))})})})}
  gfxWorld(p)}
buildWorld(0);


// ---------- labels / glow ----------
function label(txt,col){const c=document.createElement('canvas');c.width=256;c.height=96;const g=c.getContext('2d');g.font='bold 64px Impact,Arial Black,sans-serif';g.textAlign='center';g.textBaseline='middle';g.shadowColor=col;g.shadowBlur=14;g.fillStyle=col;g.fillText(txt,128,48);return new THREE.CanvasTexture(c)}
const lblN=label('TQ','#d9b3ff'),lblR=label('TQ !!!','#ff4d6d');
function icon(txt,col){const c=document.createElement('canvas');c.width=c.height=128;const g=c.getContext('2d');g.font='bold 120px Impact,Arial Black,sans-serif';g.textAlign='center';g.textBaseline='middle';g.shadowColor=col;g.shadowBlur=16;g.lineWidth=6;g.strokeStyle='#000';g.fillStyle=col;g.strokeText(txt,64,68);g.fillText(txt,64,68);return new THREE.CanvasTexture(c)}
const icoQ=icon('?','#ffe14a'),icoE=icon('!','#ff8a1f');
const glowT=(()=>{const c=document.createElement('canvas');c.width=c.height=64;const g=c.getContext('2d'),gr=g.createRadialGradient(32,32,0,32,32,32);gr.addColorStop(0,'rgba(120,255,255,.9)');gr.addColorStop(1,'rgba(120,255,255,0)');g.fillStyle=gr;g.fillRect(0,0,64,64);return new THREE.CanvasTexture(c)})();

// ---------- TQ ----------
const tq={g:new THREE.Group(),x:0,z:0,state:'patrol',chaseT:0,look:0,last:[0,0],wp:[0,0],pt:0,step:null,walk:0,clouds:[]};
(function(){
  const g=tq.g,mt=(c,e)=>new THREE.MeshStandardMaterial({color:c,emissive:e||0,roughness:.7});
  const add=(geo,mat,x,y,z,p)=>{const o=new THREE.Mesh(geo,mat);o.position.set(x,y,z);(p||g).add(o);return o};
  const suit=(x=>(XM.m.push([x,0xc4161c,0x5a1480]),x))(mt(0xc4161c)),skin=mt(0xe8b48a),dark=mt(0x15101c),red=mt(0xff2040,0xaa0018);
  tq.legL=add(new THREE.BoxGeometry(.35,1,.35),dark,-.25,.5,0);tq.legR=add(new THREE.BoxGeometry(.35,1,.35),dark,.25,.5,0);
  add(new THREE.BoxGeometry(1,1.2,.55),suit,0,1.6,0);
  add(new THREE.BoxGeometry(.18,.7,.05),red,0,1.65,.29);
  add(new THREE.SphereGeometry(.38,16,12),skin,0,2.55,0);
  {const xa=(...q)=>{const o=add(...q);XM.o.push(o);return o};const wh=mt(0xffffff,0x222222),rd=mt(0xc4161c);const hat=xa(new THREE.ConeGeometry(.4,.8,12),rd,0,3.1,-.05);hat.rotation.x=-.25;
   xa(new THREE.CylinderGeometry(.42,.42,.13,16),wh,0,2.78,0);xa(new THREE.SphereGeometry(.11,8,8),wh,0,3.5,-.28);xa(new THREE.SphereGeometry(.3,12,8),wh,0,2.33,.2).scale.set(1,.9,.7);
   xa(new THREE.BoxGeometry(1.02,.14,.57),mt(0x111111),0,1.2,0);xa(new THREE.BoxGeometry(.2,.18,.06),mt(0xffd24a,0x664400),0,1.2,.3);xa(new THREE.BoxGeometry(1.04,.12,.58),wh,0,.98,0)}
  [-1,1].forEach(sd=>{const h=add(new THREE.ConeGeometry(.1,.4,8),dark,sd*.22,3,0);h.rotation.z=-sd*.4;XM.h.push(h)});
  [-1,1].forEach(s=>{add(new THREE.SphereGeometry(.07,8,8),red,s*.15,2.6,.33);
    const b=add(new THREE.BoxGeometry(.24,.05,.05),dark,s*.15,2.74,.36);b.rotation.z=s*.5;
    
    add(new THREE.BoxGeometry(.25,.5,.25),suit,s*-.65,1.6,0)});
  add(new THREE.BoxGeometry(.28,.05,.05),mt(0x700010),0,2.42,.36);
  tq.armR=new THREE.Group();tq.armR.position.set(.65,2.1,0);g.add(tq.armR);
  add(new THREE.BoxGeometry(.25,1,.25),suit,0,-.5,0,tq.armR);
  const sock=new THREE.Group();sock.position.set(0,-1.15,0);tq.armR.add(sock);
  const sm=mt(0xe3dc78);add(new THREE.CylinderGeometry(.14,.16,.55,10),sm,0,0,0,sock);
  add(new THREE.BoxGeometry(.2,.16,.4),sm,0,-.3,.12,sock);
  add(new THREE.CylinderGeometry(.165,.165,.08,10),mt(0xc03030),0,.22,0,sock);
  add(new THREE.SphereGeometry(.07,6,6),mt(0x6a4a10),.1,-.05,.08,sock);add(new THREE.SphereGeometry(.06,6,6),mt(0x4a6a10),-.1,.08,-.08,sock);
  const cm=new THREE.MeshBasicMaterial({color:0x9aff3a,transparent:true,opacity:.26,depthWrite:false});
  for(let i=0;i<7;i++)tq.clouds.push(add(new THREE.SphereGeometry(.25,8,8),cm,0,1.2,.9));
  tq.lbl=new THREE.Sprite(new THREE.SpriteMaterial({map:lblN,transparent:true}));tq.lbl.scale.set(2.6,1,1);tq.lbl.position.y=3.6;g.add(tq.lbl);
  tq.icon=new THREE.Sprite(new THREE.SpriteMaterial({map:icoQ,transparent:true}));tq.icon.scale.set(1.5,1.5,1);tq.icon.position.y=4.7;tq.icon.visible=false;g.add(tq.icon);
  g.scale.setScalar(1.15);scene.add(g);
})();

// ---------- level 2 guard: TQ's wife ----------
const lblWN=label('MRS TQ','#ffb3e6'),lblWR=label('!!!','#ff4d6d');
const tqModel={g:tq.g,legL:tq.legL,legR:tq.legR,armR:tq.armR,clouds:tq.clouds,lbl:tq.lbl,icon:tq.icon};
const wifeModel=(function(){
  const g=new THREE.Group(),mt=(c,e)=>new THREE.MeshStandardMaterial({color:c,emissive:e||0,roughness:.7});
  const add=(geo,m,x,y,z,p)=>{const o=new THREE.Mesh(geo,m);o.position.set(x,y,z);(p||g).add(o);return o};
  const dress=(x=>(XM.m.push([x,0xc4161c,0xb0185a]),x))(mt(0xc4161c)),top=(x=>(XM.m.push([x,0xd8242c,0xd81b78]),x))(mt(0xd8242c)),skin=mt(0xf0c4a0),hair=mt(0x5a1a10),dark=mt(0x15101c),glow=new THREE.MeshBasicMaterial({color:0xff8a00});
  const legL=add(new THREE.BoxGeometry(.3,1,.3),dark,-.2,.5,0),legR=add(new THREE.BoxGeometry(.3,1,.3),dark,.2,.5,0);
  add(new THREE.CylinderGeometry(.4,.75,1.2,14),dress,0,1.2,0);add(new THREE.CylinderGeometry(.4,.4,.9,14),top,0,2.1,0);
  add(new THREE.SphereGeometry(.36,16,12),skin,0,2.85,0);add(new THREE.SphereGeometry(.42,16,12,0,Math.PI*2,0,Math.PI*.62),hair,0,2.95,-.04);add(new THREE.BoxGeometry(.7,1.1,.25),hair,0,2.4,-.34);
  [-1,1].forEach(sd=>{add(new THREE.SphereGeometry(.06,8,8),glow,sd*.14,2.9,.31);const b=add(new THREE.BoxGeometry(.24,.05,.05),dark,sd*.14,3.02,.33);b.rotation.z=sd*.45;add(new THREE.SphereGeometry(.05,6,6),mt(0xffd24a),sd*.38,2.7,0);add(new THREE.BoxGeometry(.2,.7,.2),top,sd*-.52,2.1,0)});
  add(new THREE.BoxGeometry(.26,.06,.05),mt(0xc01040),0,2.72,.33);
  {const xa=(...q)=>{const o=add(...q);XM.o.push(o);return o};const wh=mt(0xffffff,0x222222);const hat=xa(new THREE.ConeGeometry(.4,.8,12),mt(0xc4161c),0,3.5,-.08);hat.rotation.x=-.25;
  xa(new THREE.CylinderGeometry(.42,.42,.13,16),wh,0,3.12,0);xa(new THREE.SphereGeometry(.11,8,8),wh,0,3.9,-.3);xa(new THREE.CylinderGeometry(.78,.78,.12,14),wh,0,.62,0);xa(new THREE.CylinderGeometry(.42,.42,.12,14),mt(0x111111),0,1.75,0)}
  const armR=new THREE.Group();armR.position.set(.52,2.45,0);g.add(armR);
  add(new THREE.BoxGeometry(.2,.8,.2),top,0,-.4,0,armR);add(new THREE.CylinderGeometry(.06,.06,.9,8),mt(0xffe14a,0x886600),0,-.95,.15,armR).rotation.x=Math.PI/2.4;
  const clouds=[],cm=new THREE.MeshBasicMaterial({color:0xff9ad8,transparent:true,opacity:.22,depthWrite:false});
  for(let i=0;i<7;i++)clouds.push(add(new THREE.SphereGeometry(.25,8,8),cm,0,1.2,.9));
  const lbl=new THREE.Sprite(new THREE.SpriteMaterial({map:lblWN,transparent:true}));lbl.scale.set(2.6,1,1);lbl.position.y=3.6;g.add(lbl);
  const icon=new THREE.Sprite(new THREE.SpriteMaterial({map:icoQ,transparent:true}));icon.scale.set(1.5,1.5,1);icon.position.y=4.7;icon.visible=false;g.add(icon);
  armR.rotation.x=-1.35;g.scale.setScalar(1.1);g.visible=false;scene.add(g);
  return {g,legL,legR,armR,clouds,lbl,icon}})();
function useModel(w){const m=w?wifeModel:tqModel,o=w?tqModel:wifeModel;o.g.visible=false;m.g.visible=true;
  tq.g=m.g;tq.legL=m.legL;tq.legR=m.legR;tq.armR=m.armR;tq.clouds=m.clouds;tq.lbl=m.lbl;tq.icon=m.icon;tq.wife=w;
  tq.vis=w?44:22;tq.watch=w?32:16;tq.cmax=w?16:4;tq.csp=w?3.3:4.1;tq.cgain=w?.1:.25}
useModel(false);
// ---------- level 3: hang glider ----------
const GV=7.5,GS=2.2,GA=28;
let air=false,gld=false,alt=0,gturn=0,plInAir=false,wfIn=false,pgl=null,wgl=null;
const wf={g:wifeModel.g,legL:wifeModel.legL,legR:wifeModel.legR,armR:wifeModel.armR,clouds:wifeModel.clouds,x:0,z:0,y:0,yw:0,air:false,pt:0,step:null,walk:0};
function fillSleigh(g,y0,col){const M=(c,e)=>new THREE.MeshStandardMaterial({color:c,emissive:e||0x221111,roughness:.5}),red=M(col),gold=M(0xffd24a,0x553a00);
  const add=(geo,m,x,y,z)=>{const o=new THREE.Mesh(geo,m);o.position.set(x,y0+y,z);g.add(o);return o};
  add(new THREE.BoxGeometry(2.2,.45,3.4),red,0,.15,0);add(new THREE.BoxGeometry(2.3,.14,3.5),gold,0,.42,0);add(new THREE.BoxGeometry(2.2,1.1,.3),red,0,.85,-1.55);
  [-1,1].forEach(sd=>{add(new THREE.BoxGeometry(.12,.12,4.2),gold,sd*.8,-.35,.1);add(new THREE.BoxGeometry(.1,.55,.1),gold,sd*.8,-.1,.9);add(new THREE.BoxGeometry(.1,.55,.1),gold,sd*.8,-.1,-.9);add(new THREE.BoxGeometry(.12,.12,.9),gold,sd*.8,-.1,2.35).rotation.x=-.6});
  add(new THREE.SphereGeometry(.7,10,8),M(0x8a5a2a),0,.9,-1.95);add(new THREE.BoxGeometry(.2,.2,.2),M(0x2aa84a),0,1.55,-1.95)}
function mkGlider(col,h){
  const g=new THREE.Group(),m=new THREE.MeshStandardMaterial({color:col,emissive:0x222222,roughness:.8}),rd=new THREE.MeshStandardMaterial({color:0x9aa4b0});
  fillSleigh(g,-.2,h<3?0xd8202a:0x2aa84a);
  g.visible=false;scene.add(g);return g}
function nearestOpen(x,z){let bd=1e9,bq=[x,z];for(let r=0;r<R;r++)for(let c=0;c<C;c++)if(M[r][c]==='.'){const q=ctr(c,r),dd=Math.hypot(q[0]-x,q[1]-z);if(dd<bd){bd=dd;bq=q}}return bq}
function airOff(){
  air=false;if(pgl)pgl.visible=false;if(wgl)wgl.visible=false;wf.air=false;
  if(plInAir){plInAir=false;if(ig)ig.add(pl);pl.rotation.set(0,0,0);pl.position.set(0,0,0);pl.scale.setScalar(.95);pl.visible=false}
  if(wfIn){wfIn=false;scene.add(wf.g)}
  wf.g.visible=false}
function startAir(){
  if(!ig)buildIntro();
  if(!pgl){pgl=mkGlider(0xf4f4f4,2.2);wgl=mkGlider(0xff9ad8,3.9)}
  air=true;alt=GA;P.x=12;P.z=12;yaw=-Math.PI/2;pitch=0;gturn=0;bag=false;bagK=0;
  pgl.visible=true;wgl.visible=true;pgl.add(pl);plInAir=true;pl.visible=true;pl.scale.setScalar(.7);pl.rotation.set(0,0,0);pl.position.set(0,0,0);
  wf.x=2;wf.z=12;wf.y=GA;wf.yw=-Math.PI/2;wf.air=true;wf.step=null;wf.walk=0;wgl.add(wf.g);wfIn=true;wf.g.visible=true;wf.g.position.set(0,0,0);wf.g.rotation.set(0,0,0);
  wgl.position.set(wf.x,wf.y,wf.z);wgl.rotation.set(0,wf.yw+Math.PI,0);
  tq.x=10;tq.z=10;tq.hold=0;tq.state='chase';tq.step=null;setLbl(lblR);tq.g.visible=true;
  const ds=ctr(2,3);dog.x=ds[0];dog.z=ds[1];dog.state='patrol';dog.step=null;dog.g.visible=true;dog.ring.visible=dog.edge.visible=false;
  stam=100;tired=false;$('count').textContent='ALT '+alt+' m';
  say((typeof isTouch!=='undefined'&&isTouch?'Steer with the joystick.':'Steer with A / D or the arrow keys.')+' You can\u2019t slow down or climb, so plan your landing near home!','#5ef0ff',6)}
function land(){
  air=false;
  if(solid(P.x,P.z)){const q=nearestOpen(P.x,P.z);P.x=q[0];P.z=q[1]}
  alt=0;pgl.visible=false;plInAir=false;ig.add(pl);pl.rotation.set(0,0,0);pl.position.set(0,0,0);pl.scale.setScalar(.95);pl.visible=false;
  stam=100;tired=false;dog.state='patrol';pickDogWp();dog.ring.visible=dog.edge.visible=true;
  $('count').textContent='\ud83c\udfe0 Get home!';say('You landed! RUN home before they catch you!','#ff5470',3.5);beep(180,.3,'sawtooth',.1);bang();refreshObj()}
function landWife(){
  wf.air=false;wgl.visible=false;scene.add(wf.g);wfIn=false;
  if(solid(wf.x,wf.z)){const q=nearestOpen(wf.x,wf.z);wf.x=q[0];wf.z=q[1]}
  wf.g.position.set(wf.x,0,wf.z);wf.g.rotation.set(0,0,0);wf.step=null}
function wifeStep(dt){
  const dx=P.x-wf.x,dz=P.z-wf.z,d=Math.hypot(dx,dz);
  if(wf.air){
    const want=Math.atan2(-dx,-dz);let da=want-wf.yw;da=Math.atan2(Math.sin(da),Math.cos(da));wf.yw+=clamp(da,-dt,dt);
    wf.x=clamp(wf.x-Math.sin(wf.yw)*7*dt,1.5,98.5);wf.z=clamp(wf.z-Math.cos(wf.yw)*7*dt,1.5,98.5);wf.y-=GS*dt;
    wgl.position.set(wf.x,wf.y,wf.z);wgl.rotation.set(0,wf.yw+Math.PI,0);
    if(wf.y<=0||(solid(wf.x,wf.z)&&wf.y<H+.3))landWife();
    else if(air&&d<3&&Math.abs(wf.y-alt)<3){end(false,'wifeair');return d}
    else if(!air&&d<2.5&&wf.y<3){end(false,'wife');return d}
  }else{
    steer(wf,[P.x,P.z],3.4,dt);wf.g.position.set(wf.x,0,wf.z);
    const sw=Math.sin(wf.walk*2.2)*.6;wf.legL.rotation.x=sw;wf.legR.rotation.x=-sw;wf.armR.rotation.x=-1.35+Math.sin(t*5)*.12;
    wf.clouds.forEach((cl,j)=>{const an=t*1.5+j*.9;cl.position.set(.65+Math.cos(an)*.5,1.1+Math.sin(an*1.3)*.4,.9+Math.sin(an)*.5);cl.scale.setScalar(1+.3*Math.sin(t*3+j))});
    if(!air&&d<1.4){end(false,'wife');return d}
  }
  return d}
function updWifeG(dt){return wifeStep(dt)}
function updAir(dt){
  const tin=(keys.ArrowLeft||keys.KeyA||keys.KeyQ?1:0)-(keys.ArrowRight||keys.KeyD||keys.KeyE?1:0)-(typeof tj!=='undefined'?tj.x:0);
  yaw+=tin*1.35*dt;gturn+=(tin-gturn)*Math.min(1,dt*6);
  P.x=clamp(P.x-Math.sin(yaw)*GV*dt,1.5,98.5);P.z=clamp(P.z-Math.cos(yaw)*GV*dt,1.5,98.5);alt-=GS*dt;moving=true;
  const d=updTQS(dt);if(!playing)return;
  steer(dog,[tq.x,tq.z],3.8,dt);dog.g.position.set(dog.x,0,dog.z);
  dog.legs.forEach((l,i)=>{l.rotation.x=Math.sin(dog.walk*2.5+((i===0||i===3)?0:Math.PI))*.7});dog.tail.rotation.y=Math.sin(t*8)*.5;
  const wd=wifeStep(dt);if(!playing)return;
  pgl.position.set(P.x,alt,P.z);pgl.rotation.set(0,yaw+Math.PI,gturn*.45);
  pl.legs.forEach(l=>{l.rotation.x=.3+Math.sin(t*3)*.1});
  cam.position.set(P.x+Math.sin(yaw)*9,alt+4,P.z+Math.cos(yaw)*9);cam.rotation.set(-.3,yaw,0);flash.position.copy(cam.position);
  if(alt<=0||(solid(P.x,P.z)&&alt<H+.3))land();
  else $('count').textContent='ALT '+Math.round(alt)+' m';
  updDetector(Math.min(d,wd),dt);drawMini();
  if(msgT>0){msgT-=dt;if(msgT<=0)$('msg').style.opacity=0}}
// ---------- bag ----------
const bagG=new THREE.Group();
(function(){const M=(c,e)=>new THREE.MeshStandardMaterial({color:c,emissive:e||0,roughness:.5}),red=M(0xd8202a,0x330508),gold=M(0xffd24a,0x6a4a00);
  const bx=(w,h,d,m,y)=>{const o=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),m);o.position.y=y;bagG.add(o);return o};
  bx(1.1,.9,1.1,red,.45);bx(1.2,.22,1.2,red,1.0);bx(.22,1.14,1.24,gold,.57);bx(1.24,1.14,.22,gold,.57);
  [-1,1].forEach(sd=>{const l=new THREE.Mesh(new THREE.SphereGeometry(.24,10,8),gold);l.scale.set(1,.6,.7);l.position.set(sd*.24,1.25,0);l.rotation.z=sd*.5;bagG.add(l)});
  const k=new THREE.Mesh(new THREE.SphereGeometry(.12,8,8),gold);k.position.y=1.24;bagG.add(k);
  bagG.scale.setScalar(.001);scene.add(bagG)})();

// ---------- bottles & exit ----------
const bottles=[];
[[13,1],[5,5],[1,12],[9,11],[13,12]].forEach(([c,r])=>{
  const g=new THREE.Group(),p=ctr(c,r);g.position.set(p[0],1,p[1]);
  const gl=new THREE.MeshStandardMaterial({color:0xd8202a,emissive:0x4a0a10,roughness:.8});
  const body=new THREE.Mesh(new THREE.CylinderGeometry(.17,.19,.6,12),gl),neck=new THREE.Mesh(new THREE.BoxGeometry(.3,.2,.5),gl),cap=new THREE.Mesh(new THREE.CylinderGeometry(.2,.2,.12,12),new THREE.MeshStandardMaterial({color:0xffffff,emissive:0x555555}));
  neck.position.set(0,-.22,.2);cap.position.y=.3;
  const lb=new THREE.Mesh(new THREE.CylinderGeometry(.2,.2,.08,12),new THREE.MeshStandardMaterial({color:0x2aa84a,emissive:0x0a4a1a}));lb.position.y=.1;
  const sp=new THREE.Sprite(new THREE.SpriteMaterial({map:glowT,blending:THREE.AdditiveBlending,transparent:true,depthWrite:false,fog:false}));sp.scale.set(2.4,2.4,1);
  g.add(body,neck,cap,lb,sp);scene.add(g);bottles.push({g,got:false,x:p[0],z:p[1]})});
let exitP=ctr(13,8);const exitG=new THREE.Group();
const doorM=new THREE.Mesh(new THREE.BoxGeometry(.3,3.2,2.4),new THREE.MeshBasicMaterial({color:0x4dff6a}));doorM.position.set(1.8,1.6,0);exitG.add(doorM);
const beam=new THREE.Mesh(new THREE.CylinderGeometry(.7,.7,H,12,1,true),new THREE.MeshBasicMaterial({color:0x4dff6a,transparent:true,opacity:.3,side:THREE.DoubleSide,fog:false}));beam.position.y=H/2;exitG.add(beam);
exitG.position.set(exitP[0],0,exitP[1]);exitG.visible=false;scene.add(exitG);

const SMELL_R=6;
// ---------- prison: the dog and the keys ----------
const dog={g:new THREE.Group(),x:0,z:0,state:'patrol',last:[0,0],wp:[0,0],pt:0,step:null,walk:0,chaseT:0,look:0,legs:[]};
(function(){
  const g=dog.g,mt=c=>new THREE.MeshStandardMaterial({color:c,roughness:.8});
  const add=(geo,m,x,y,z)=>{const o=new THREE.Mesh(geo,m);o.position.set(x,y,z);g.add(o);return o};
  const fur=mt(0x8a5a2b),dk=mt(0x3a2410),blk=mt(0x111111),eye=new THREE.MeshBasicMaterial({color:0xff3030});
  add(new THREE.BoxGeometry(.5,.5,1.1),fur,0,.75,0);add(new THREE.BoxGeometry(.42,.4,.45),fur,0,1.05,.7);
  add(new THREE.BoxGeometry(.24,.2,.3),dk,0,.97,1.02);add(new THREE.BoxGeometry(.08,.07,.07),blk,0,1.03,1.19);
  [-1,1].forEach(s=>{add(new THREE.BoxGeometry(.1,.25,.12),dk,s*.19,1.35,.62);add(new THREE.BoxGeometry(.07,.07,.05),eye,s*.12,1.12,.93);
    [-.4,.4].forEach(z=>dog.legs.push(add(new THREE.BoxGeometry(.13,.6,.13),dk,s*.18,.3,z)))});
  dog.tail=add(new THREE.BoxGeometry(.1,.1,.5),dk,0,1,-.75);dog.tail.rotation.x=.6;
  {const xa=(...q)=>{const o=add(...q);XM.o.push(o);return o};const an=mt(0x6a4a22);[-1,1].forEach(s=>{const a=xa(new THREE.BoxGeometry(.05,.55,.05),an,s*.14,1.55,.6);a.rotation.z=-s*.35;xa(new THREE.BoxGeometry(.04,.3,.04),an,s*.27,1.62,.62).rotation.z=-s*.9;xa(new THREE.BoxGeometry(.04,.26,.04),an,s*.22,1.5,.5).rotation.z=-s*.9});
   xa(new THREE.SphereGeometry(.09,8,8),new THREE.MeshBasicMaterial({color:0xff2030}),0,1.03,1.22);xa(new THREE.BoxGeometry(.56,.07,.72),mt(0xc4161c),0,1.02,0);xa(new THREE.BoxGeometry(.5,.1,.12),mt(0x2aa84a),0,1,.5);xa(new THREE.SphereGeometry(.06,8,8),new THREE.MeshBasicMaterial({color:0xffd24a}),0,.9,.58)}
  const lb=new THREE.Sprite(new THREE.SpriteMaterial({map:label('DOG','#ff9a3a'),transparent:true}));lb.scale.set(1.8,.7,1);lb.position.y=2;g.add(lb);
  const rg=SMELL_R/1.3,ring=new THREE.Mesh(new THREE.CircleGeometry(rg,48),new THREE.MeshBasicMaterial({color:0xff8a1f,transparent:true,opacity:.2,depthWrite:false,side:THREE.DoubleSide,fog:false}));ring.rotation.x=-Math.PI/2;ring.position.y=.06;g.add(ring);
  const edge=new THREE.Mesh(new THREE.RingGeometry(rg-.12,rg,48),new THREE.MeshBasicMaterial({color:0xffb04a,transparent:true,opacity:.75,depthWrite:false,side:THREE.DoubleSide,fog:false}));edge.rotation.x=-Math.PI/2;edge.position.y=.07;g.add(edge);dog.ring=ring;dog.edge=edge;
  g.scale.setScalar(1.3);g.visible=false;scene.add(g)})();
[...pparts,...bottles].forEach(k=>{const gx=new THREE.Group(),L=c=>new THREE.MeshLambertMaterial({color:c,emissive:0x222222}),bx=(w,h,d,c,y)=>{const o=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),L(c));o.position.y=y;gx.add(o)};
  bx(.5,.4,.5,0xd8202a,0);bx(.54,.42,.1,0xffd24a,0);bx(.1,.42,.54,0xffd24a,0);bx(.14,.12,.14,0xffd24a,.26);gx.visible=false;k.g.add(gx);k.gx=gx});
const pkeys=[];
(function(){
  const c=document.createElement('canvas');c.width=c.height=64;const g=c.getContext('2d'),gr=g.createRadialGradient(32,32,0,32,32,32);gr.addColorStop(0,'rgba(255,210,80,.9)');gr.addColorStop(1,'rgba(255,210,80,0)');g.fillStyle=gr;g.fillRect(0,0,64,64);
  const gt=new THREE.CanvasTexture(c),gm=new THREE.MeshStandardMaterial({color:0xffd24a,emissive:0x8a5a00,metalness:.6,roughness:.3});
  const cs=document.createElement('canvas');cs.width=8;cs.height=64;const cg=cs.getContext('2d');for(let i=0;i<8;i++){cg.fillStyle=i%2?'#ffffff':'#d8202a';cg.fillRect(0,i*8,8,8)}
  const ct=new THREE.CanvasTexture(cs);ct.wrapS=ct.wrapT=THREE.RepeatWrapping;const cm=new THREE.MeshStandardMaterial({map:ct,emissive:0x331111,roughness:.4});
  [[4,4],[16,5],[8,12],[12,11],[16,13]].forEach(([cc,r])=>{
    const k=new THREE.Group(),p=ctr(cc,r);k.position.set(p[0],1,p[1]);k.visible=false;
    const ring=new THREE.Mesh(new THREE.TorusGeometry(.17,.06,8,12,Math.PI),cm);ring.position.set(-.17,.35,0);
    const shaft=new THREE.Mesh(new THREE.CylinderGeometry(.06,.06,.7,10),cm),tooth=new THREE.Mesh(new THREE.BoxGeometry(.2,.08,.08),gm);tooth.position.set(.1,-.2,0);tooth.visible=false;
    const sp=new THREE.Sprite(new THREE.SpriteMaterial({map:gt,blending:THREE.AdditiveBlending,transparent:true,depthWrite:false,fog:false}));sp.scale.set(2.4,2.4,1);
    k.add(ring,shaft,tooth,sp);scene.add(k);pkeys.push({g:k,got:false,x:p[0],z:p[1]})})})();
function pickDogWp(){let c,r;do{c=Math.random()*C|0;r=(phase===2||phase===3||bun===1)?Math.random()*R|0:9+(Math.random()*7|0)}while(M[r][c]!=='.');dog.wp=ctr(c,r)}
function steer(o,tg,sp,dt){let p=tg;
  if(!los(o.x,o.z,tg[0],tg[1])){o.pt-=dt;if(o.pt<=0||!o.step){o.pt=.2;const a=cellOf(o.x,o.z),b=cellOf(tg[0],tg[1]);o.step=nextStep(a[0],a[1],b[0],b[1])}p=o.step||tg}
  const vx=p[0]-o.x,vz=p[1]-o.z,l=Math.hypot(vx,vz)||1;o.x+=vx/l*sp*dt;o.z+=vz/l*sp*dt;
  let da=Math.atan2(vx,vz)-o.g.rotation.y;da=Math.atan2(Math.sin(da),Math.cos(da));o.g.rotation.y+=da*Math.min(1,dt*10);o.walk+=dt*sp}
function updDog(dt){
  const d=Math.hypot(P.x-dog.x,P.z-dog.z);
  const smell=dog.state!=='tired'&&d<SMELL_R;
  if(smell){
    if(dog.state!=='chase'){say('The dog sniffed you out! RUN!','#ff8a1f',2.5);beep(200,.25,'square',.12);dog.chaseT=0}
    dog.state='chase'}
  if(dog.state==='chase'){dog.chaseT+=dt;if(dog.chaseT>12){dog.state='tired';dog.rest=4;say('The dog is out of breath!','#9dff4a',2.5)}else if(d>SMELL_R*1.8){dog.state='patrol';pickDogWp()}}
  else if(dog.state==='alerted'){dog.alT-=dt;if(dog.alT<=0||Math.hypot(dog.last[0]-dog.x,dog.last[1]-dog.z)<2){dog.state='patrol';pickDogWp()}}
  else if(dog.state==='tired'){dog.rest-=dt;if(dog.rest<=0){dog.state='patrol';pickDogWp()}}
  let sp=0,tg;
  if(dog.state==='chase'){tg=[P.x,P.z];sp=6.2}
  else if(dog.state==='alerted'){tg=dog.last;sp=5.4}
  else if(dog.state==='tired'){tg=dog.wp;sp=.7}
  else{tg=dog.wp;sp=1.5;if(Math.hypot(tg[0]-dog.x,tg[1]-dog.z)<1.2)pickDogWp()}
  if(sp>0)steer(dog,tg,sp,dt);
  dog.g.position.set(dog.x,0,dog.z);
  const tr=dog.state==='tired';dog.ring.material.opacity=tr?.1:.16+.08*Math.sin(t*(dog.state==='chase'?12:3));dog.ring.material.color.setHex(tr?0x777777:0xff8a1f);dog.edge.material.color.setHex(tr?0x999999:0xffb04a);
  dog.legs.forEach((l,i)=>{l.rotation.x=sp>0?Math.sin(dog.walk*2.5+((i===0||i===3)?0:Math.PI))*.7:0});
  dog.tail.rotation.y=Math.sin(t*(dog.state==='chase'?25:8))*.6;
  if(d<1.3&&!(lk&&lk.done)){end(false,'dog')}
  return d}
function updDogPing(d,dt){const k=clamp((d-2)/18,0,1),near=1-k;nextBeep2-=dt;if(nextBeep2<=0){nextBeep2=.14+Math.pow(k,1.2)*1.3;beep(190+near*260,.06+.05*near,'square',.01+near*.11)}}
