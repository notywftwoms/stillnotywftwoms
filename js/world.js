// ---------- levels: mansion (0) and prison (1) ----------
function makePrison(){
  const g=Array.from({length:17},()=>Array(21).fill('#'));
  const carve=(c0,r0,c1,r1)=>{for(let r=r0;r<=r1;r++)for(let c=c0;c<=c1;c++)g[r][c]='.'};
  carve(1,1,19,1);carve(1,15,19,15);carve(1,1,1,15);carve(19,1,19,15);carve(1,8,19,8);
  [3,7,11,15].forEach(x=>{carve(x,3,x+2,6);carve(x,10,x+2,13);carve(x+1,2,x+1,2);carve(x+1,14,x+1,14)});
  [[6,4],[10,4],[14,4],[6,11],[10,11],[14,11],[8,7],[12,7],[8,9],[12,9]].forEach(([c,r])=>carve(c,r,c,r));
  return g.map(r=>r.join(''))}
const wallS=tex(256,(g,w)=>{g.fillStyle='#8c94a0';g.fillRect(0,0,w,w);g.fillStyle='#6e7684';g.fillRect(0,w-24,w,24);for(let y=14;y<w-24;y+=34)for(let x=14;x<w-14;x+=40){const lit=((x*7+y*3)%5<2);g.fillStyle=lit?'#ffd98a':'#2d3542';g.fillRect(x,y,22,18);g.strokeStyle='#1c2129';g.lineWidth=2;g.strokeRect(x,y,22,18)}},[1,1]);
const floorS=tex(128,(g,w)=>{g.fillStyle='#262a32';g.fillRect(0,0,w,w);g.fillStyle='#1f2229';g.fillRect(0,0,w/2,w/2);g.fillRect(w/2,w/2,w/2,w/2);g.fillStyle='rgba(255,210,110,.09)';g.fillRect(w*.46,0,w*.08,w)},[1,1]);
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
let FL=FL1,STAIRS=ST1,lvl=1;
const lblUp=label('\u25b2 UP','#ffe14a'),lblDn=label('\u25bc DOWN','#ffe14a'),lblSeal=label('\u25bc SEALED','#ff5470');
const wallC=tex(256,(g,w)=>{g.fillStyle='#d8d9c0';g.fillRect(0,0,w,w);g.fillStyle='#5f8a7a';g.fillRect(0,w*.45,w,w*.55);g.strokeStyle='#3f6256';g.lineWidth=3;for(let x=0;x<w;x+=32){g.strokeRect(x+3,w*.45+6,26,w*.55-12)}g.fillStyle='#e9eadb';g.fillRect(0,w*.4,w,8)},[1,1]);
const floorC=tex(128,(g,w)=>{g.fillStyle='#b9bfae';g.fillRect(0,0,w,w);g.fillStyle='#98a08e';g.fillRect(0,0,w/2,w/2);g.fillRect(w/2,w/2,w/2,w/2);g.strokeStyle='rgba(255,255,255,.2)';g.lineWidth=2;g.strokeRect(0,0,w/2,w/2);g.strokeRect(w/2,w/2,w/2,w/2)},[1,1]);

const pbooks=[];
(function(){
  const c=document.createElement('canvas');c.width=c.height=64;const g=c.getContext('2d'),gr=g.createRadialGradient(32,32,0,32,32,32);gr.addColorStop(0,'rgba(255,230,120,.9)');gr.addColorStop(1,'rgba(255,230,120,0)');g.fillStyle=gr;g.fillRect(0,0,64,64);
  const gt=new THREE.CanvasTexture(c),cols=[0xc0392b,0x2e86c1,0x27ae60,0x8e44ad,0xe67e22];
  [[5,4,1],[17,2,1],[11,12,1],[11,2,0],[17,12,0]].forEach(([cc,r,fl],i)=>{
    const k=new THREE.Group(),p=ctr(cc,r);k.position.set(p[0],1,p[1]);k.visible=false;
    const cover=new THREE.Mesh(new THREE.BoxGeometry(.55,.14,.4),enhancePBR(new THREE.MeshStandardMaterial({color:cols[i],emissive:0x222222,roughness:.35}),{bump:.01}));
    const pages=new THREE.Mesh(new THREE.BoxGeometry(.5,.1,.36),new THREE.MeshStandardMaterial({color:0xf4f0e0,emissive:0x333333,roughness:.7}));pages.position.set(.03,0,0);
    cover.castShadow=true;pages.castShadow=true;
    const sp=new THREE.Sprite(new THREE.SpriteMaterial({map:gt,blending:THREE.AdditiveBlending,transparent:true,depthWrite:false,fog:false}));sp.scale.set(2.4,2.4,1);
    k.add(cover,pages,sp);scene.add(k);pbooks.push({g:k,got:false,x:p[0],z:p[1],fl})})})();

const pparts=[];
(function(){
  const c=document.createElement('canvas');c.width=c.height=64;const g=c.getContext('2d'),gr=g.createRadialGradient(32,32,0,32,32,32);gr.addColorStop(0,'rgba(140,255,200,.9)');gr.addColorStop(1,'rgba(140,255,200,0)');g.fillStyle=gr;g.fillRect(0,0,64,64);
  const gt=new THREE.CanvasTexture(c),LM=m=>enhancePBR(new THREE.MeshStandardMaterial({color:m,emissive:0x222222,metalness:.55,roughness:.25}),{bump:.012});
  const mk=i=>{const k=new THREE.Group();
    if(i===0){k.add(new THREE.Mesh(new THREE.BoxGeometry(.75,.07,.55),LM(0xf2f2f2)))}
    else if(i===1){[0,1].forEach(j=>{const r=new THREE.Mesh(new THREE.CylinderGeometry(.04,.04,.8,8),LM(0x9aa4b0));r.rotation.z=Math.PI/2;r.rotation.y=j?.8:-.8;k.add(r)})}
    else if(i===2){const t=new THREE.Mesh(new THREE.TorusGeometry(.28,.07,8,16),LM(0xb98a50));t.rotation.x=Math.PI/2;k.add(t)}
    else if(i===3){k.add(new THREE.Mesh(new THREE.CylinderGeometry(.24,.24,.16,14),LM(0xe6c229)))}
    else{[0,1,2].forEach(j=>{const b=new THREE.Mesh(new THREE.BoxGeometry(.7,.05,.14),LM(0x8a5a2a));b.position.set(0,j*.07,(j-1)*.17);k.add(b)})}
    k.children.forEach(ch=>{ch.castShadow=true});
    return k};
  [[4,4,1],[13,5,1],[9,12,1],[16,4,0],[5,12,0]].forEach(([cc,r,fl],i)=>{
    const k=mk(i),p=ctr(cc,r);k.position.set(p[0],1,p[1]);k.visible=false;
    const sp=new THREE.Sprite(new THREE.SpriteMaterial({map:gt,blending:THREE.AdditiveBlending,transparent:true,depthWrite:false,fog:false}));sp.scale.set(2.4,2.4,1);k.add(sp);
    scene.add(k);pparts.push({g:k,got:false,x:p[0],z:p[1],fl})})})();

const M1=makePrison(),M2=makeStreet();let worldObjs=[],cams=[];
function setShadowTree(o,cast=true,rec=true){
  o.traverse(n=>{if(n.isMesh){n.castShadow=cast;n.receiveShadow=rec}});
  return o;
}

// ---------- True 3D Architectural Christmas Props & Lamps ----------
const _xmasCache=(()=>{
  const L=(c,r=.65)=>enhancePBR(new THREE.MeshStandardMaterial({color:c,roughness:r}),{bump:.008});
  const cols=[0xd8202a,0x2aa84a,0x2a6ad8,0xffc83a,0xc83ad8];
  return {
    grn:L(0x1c7a32,.75),
    pot:L(0x7a1a24,.5),
    trunk:L(0x5a3a1a,.8),
    redBow:L(0xd8202a,.3),
    yel:enhancePBR(new THREE.MeshStandardMaterial({color:0xffe14a,emissive:0xffaa00,emissiveIntensity:.65,metalness:.85,roughness:.22}),{bump:.004}),
    boxMats:cols.map(c=>L(c,.42)),
    orbMats:cols.map(c=>new THREE.MeshStandardMaterial({color:c,emissive:c,emissiveIntensity:.5,metalness:.85,roughness:.18})),
    potG:new THREE.CylinderGeometry(.28,.34,.22,10),
    trunkG:new THREE.CylinderGeometry(.14,.18,.5,8),
    cones:[[new THREE.ConeGeometry(.88,1.15,10),.95],[new THREE.ConeGeometry(.68,1.05,10),1.6],[new THREE.ConeGeometry(.46,.95,10),2.2]],
    starG:new THREE.OctahedronGeometry(.22),
    orbG:new THREE.SphereGeometry(.075,8,8),
    unitBoxG:new THREE.BoxGeometry(1,1,1),
    bowTorusG:new THREE.TorusGeometry(.09,.03,6,10),
    wreathG:new THREE.TorusGeometry(.52,.14,8,16),
    wreathCenterG:new THREE.SphereGeometry(.16,8,8),
    wreathDotG:new THREE.SphereGeometry(.06,6,6)
  };
})();
function xmasDecor(add,p){
  let sd=(p+1)*977+lvl*131+(p===3?pf:0)*17+7;const rnd=()=>(sd=sd*16807%2147483647)/2147483647;
  const X=_xmasCache;
  const mk=(g,geo,m,x,y,z,cs=false)=>{const o=new THREE.Mesh(geo,m);o.position.set(x,y,z);o.castShadow=cs;o.receiveShadow=true;g.add(o);return o};
  const tree=(x,z)=>{const g=new THREE.Group();
    mk(g,X.potG,X.pot,0,.11,0,true);
    mk(g,X.trunkG,X.trunk,0,.35,0);
    X.cones.forEach(([cg,y])=>mk(g,cg,X.grn,0,y,0,true));
    mk(g,X.starG,X.yel,0,2.82,0);
    for(let i=0;i<10;i++){const a=i*2.4,r=(.82-i*.07)*.8;
      mk(g,X.orbG,X.orbMats[i%5],Math.cos(a)*r,.92+i*.19,Math.sin(a)*r,false);}
    g.position.set(x,0,z);add(g)};
  const gift=(x,z)=>{const g=new THREE.Group(),w=.45+rnd()*.4,h=.35+rnd()*.35;
    const b=mk(g,X.unitBoxG,X.boxMats[rnd()*5|0],0,h/2,0,true);b.scale.set(w,h,w);
    const r1=mk(g,X.unitBoxG,X.yel,0,h/2,0,false);r1.scale.set(w+.02,h+.02,.08);
    const r2=mk(g,X.unitBoxG,X.yel,0,h/2,0,false);r2.scale.set(.08,h+.02,w+.02);
    [-1,1].forEach(s=>{const bw=mk(g,X.bowTorusG,X.yel,s*.07,h+.06,0,false);bw.rotation.y=s*.5});
    g.position.set(x,0,z);g.rotation.y=rnd()*6;add(g)};
  const wreath=(x,z,ry)=>{const g=new THREE.Group();
    mk(g,X.wreathG,X.grn,0,0,0,false);
    mk(g,X.wreathCenterG,X.redBow,0,-.52,.12,false);
    for(let i=0;i<6;i++){const a=i*Math.PI/3;mk(g,X.wreathDotG,X.yel,Math.cos(a)*.52,Math.sin(a)*.52,.12,false)}
    g.position.set(x,2.3,z);g.rotation.y=ry;add(g)};
  const cd=[];for(let r=1;r<R-1;r++)for(let c=1;c<C-1;c++){if(M[r][c]!=='.')continue;
    const dx=M[r][c+1]==='#'?1:M[r][c-1]==='#'?-1:0,dz=M[r+1][c]==='#'?1:M[r-1][c]==='#'?-1:0;if(dx||dz)cd.push([c,r,dx,dz])}
  for(let i=cd.length-1;i>0;i--){const j=rnd()*(i+1)|0;[cd[i],cd[j]]=[cd[j],cd[i]]}
  cd.forEach(([c,r,dx,dz],i)=>{const q=ctr(c,r),x=q[0]+dx*CS*.3,z=q[1]+dz*CS*.3;
    if(i<9)tree(x,z);else if(i<35){gift(x,z);if(rnd()<.5)gift(x+(dz?.7:0),z+(dx?.7:0))}else if(i<43&&p!==2&&!(dx&&dz))wreath(q[0]+dx*CS*.49,q[1]+dz*CS*.49,dx?Math.PI/2:0)})}

const snow=(()=>{const n=650,a=new Float32Array(n*3);for(let i=0;i<n;i++){a[i*3]=(Math.random()-.5)*54;a[i*3+1]=(Math.random()-.5)*18;a[i*3+2]=(Math.random()-.5)*54}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(a,3));
  const m=new THREE.Points(g,new THREE.PointsMaterial({color:0xffffff,size:.22,transparent:true,opacity:.9,fog:false,depthWrite:false}));m.frustumCulled=false;m.visible=false;scene.add(m);return m})();
function xmasTick(dt){snow.visible=phase===2;if(!snow.visible)return;snow.position.copy(cam.position);const a=snow.geometry.attributes.position.array;
  for(let i=0;i<a.length;i+=3){a[i+1]-=dt*2.2;a[i]+=Math.sin(a[i+1]+i)*dt*.4;if(a[i+1]<-9)a[i+1]+=18}snow.geometry.attributes.position.needsUpdate=true}

// ---------- True 3D World Builder ----------
const wallG=new THREE.BoxGeometry(CS,H,CS);
const baseG=new THREE.BoxGeometry(CS+0.12,0.36,CS+0.12);
const crownG=new THREE.BoxGeometry(CS+0.14,0.32,CS+0.14);
const pilasterG=new THREE.BoxGeometry(0.44,H-0.04,CS+0.10);

function buildWorld(p){
  worldObjs.forEach(o=>scene.remove(o));worldObjs=[];
  M=p===2?M2:p===3?FL[pf]:p?M1:M0;R=M.length;C=M[0].length;
  const th=p===2?{
    bg:0x0b1226,fd:.028,w:wallS,f:floorS,c:null,a:0x7892c8,ai:.9,l:0xffd080,y:5.2,
    L:[[1,1],[8,8],[15,15],[15,1],[1,15],[22,22]],
    floorRough:0.22,floorMetal:0.15,floorClearcoat:0.85,rtRefl:0.78,
    wallBump:0.022,floorBump:0.015,trimCol:0x2d333d
  }:p===3&&lvl!==2?{
    bg:0x0b0f18,fd:.042,w:wallC,f:floorC,c:0x1c2230,a:0x7080a0,ai:.78,l:0xdfe8ff,
    L:[[4,7],[11,7],[18,7],[1,3],[21,11]],
    floorRough:0.24,floorMetal:0.08,floorClearcoat:0.75,rtRefl:0.68,
    wallBump:0.012,floorBump:0.010,trimCol:0x3f6256
  }:p?{
    bg:0x0a0e14,fd:.068,w:wallP,f:floorP,c:0x15181d,a:0x7090b0,ai:.72,l:0x9ac8ff,
    L:[[10,1],[10,8],[10,15],[1,8],[19,4],[19,12]],
    floorRough:0.28,floorMetal:0.12,floorClearcoat:0.7,rtRefl:0.64,
    wallBump:0.026,floorBump:0.018,trimCol:0x252a32
  }:{
    bg:0x120a1a,fd:.058,w:wallT,f:floorT,c:0x1b0f26,a:0x8a6ab0,ai:.72,l:0xffa858,
    L:[[3,2],[10,2],[7,8],[11,12]],
    floorRough:0.20,floorMetal:0.10,floorClearcoat:0.88,rtRefl:0.74,
    wallBump:0.016,floorBump:0.012,trimCol:0x5a381e
  };

  scene.background.setHex(th.bg);
  scene.fog.color.setHex(th.bg);
  scene.fog.density=th.fd;
  amb.color.setHex(th.a);
  amb.intensity=th.ai;
  rtUniforms.uFogColor.value.setHex(th.bg);
  rtUniforms.uFogDensity.value=th.fd;
  rtUniforms.uFloorReflect.value=th.rtRefl;
  th.f.repeat.set(C*2,R*2);

  const add=o=>{scene.add(o);worldObjs.push(o);return o};

  const wm=enhancePBR(new THREE.MeshStandardMaterial({
    map:th.w,
    roughness:0.62,
    metalness:0.08
  }),{bump:th.wallBump,freq:5.5,rim:th.l,rimPow:0.06});

  const trimMat=enhancePBR(new THREE.MeshStandardMaterial({
    color:th.trimCol,
    roughness:0.36,
    metalness:0.25
  }),{bump:0.01,freq:8.0});

  const wl=[];
  for(let r=0;r<R;r++)for(let c=0;c<C;c++)if(M[r][c]==='#')wl.push([c,r]);

  const im=add(new THREE.InstancedMesh(wallG,wm,wl.length));
  const imBase=add(new THREE.InstancedMesh(baseG,trimMat,wl.length));
  const imCrown=add(new THREE.InstancedMesh(crownG,trimMat,wl.length));
  const imPil=add(new THREE.InstancedMesh(pilasterG,trimMat,wl.length));
  im.frustumCulled=false;
  im.castShadow=true;
  im.receiveShadow=true;
  [imBase,imCrown,imPil].forEach(m=>{
    m.frustumCulled=false;
    m.castShadow=false;
    m.receiveShadow=true;
  });

  const od=new THREE.Object3D(),cl=new THREE.Color();
  wl.forEach(([c,r],i)=>{
    const wx=(c+.5)*CS,wz=(r+.5)*CS;
    od.position.set(wx,H/2,wz);od.updateMatrix();im.setMatrixAt(i,od.matrix);
    od.position.set(wx,0.19,wz);od.updateMatrix();imBase.setMatrixAt(i,od.matrix);
    od.position.set(wx,H-0.17,wz);od.updateMatrix();imCrown.setMatrixAt(i,od.matrix);
    od.position.set(wx,H/2,wz);od.updateMatrix();imPil.setMatrixAt(i,od.matrix);
    if(p===2){
      const hm=c>=10&&c<=14&&r>=10&&r<=14;
      cl.setHSL(hm?.11:(((c/7|0)*.19+(r/7|0)*.13)%1),hm?.55:.28,hm?.62:.42);
    }else cl.setRGB(1,1,1);
    im.setColorAt(i,cl);
  });
  im.instanceMatrix.needsUpdate=true;im.instanceColor.needsUpdate=true;
  imBase.instanceMatrix.needsUpdate=true;imCrown.instanceMatrix.needsUpdate=true;imPil.instanceMatrix.needsUpdate=true;

  const floorMat=enhancePBR(new THREE.MeshPhysicalMaterial({
    map:th.f,
    roughness:Math.max(0.36,th.floorRough+0.14),
    metalness:Math.min(0.08,th.floorMetal),
    clearcoat:Math.min(0.45,th.floorClearcoat*0.55),
    clearcoatRoughness:0.28
  }),{bump:Math.min(0.005,th.floorBump*0.4),freq:6.0,sparkle:0.0,env:0.85});

  const fl=add(new THREE.Mesh(new THREE.PlaneGeometry(C*CS,R*CS,C*2,R*2),floorMat));
  fl.rotation.x=-Math.PI/2;
  fl.position.set(C*CS/2,0,R*CS/2);
  fl.receiveShadow=true;

  if(th.c!==null){
    const ceilMat=enhancePBR(new THREE.MeshStandardMaterial({color:th.c,roughness:0.85}),{bump:0.008,freq:4.0});
    const ce=add(new THREE.Mesh(new THREE.PlaneGeometry(C*CS,R*CS),ceilMat));
    ce.rotation.x=Math.PI/2;
    ce.position.set(C*CS/2,H,R*CS/2);
    ce.receiveShadow=true;
  }

  const fixtureMat=new THREE.MeshStandardMaterial({color:0x1e1824,metalness:0.8,roughness:0.25});
  th.L.forEach(([c,r])=>{
    const l=add(new THREE.PointLight(th.l,1.15,22));
    const q=ctr(c,r);
    const ly=th.y||3.6;
    l.position.set(q[0],ly,q[1]);
    const bCol=[0xff4040,0x40ff60,0xffd24a,0x60a0ff][(c+r)%4];
    const b=add(new THREE.Mesh(new THREE.SphereGeometry(.26,12,12),new THREE.MeshStandardMaterial({color:bCol,emissive:bCol,emissiveIntensity:1.6,roughness:0.1})));
    b.position.copy(l.position);
    if(p===2){
      const post=add(new THREE.Mesh(new THREE.CylinderGeometry(.09,.14,ly,8),fixtureMat));
      post.position.set(q[0],ly/2,q[1]);post.castShadow=true;
      const cap=add(new THREE.Mesh(new THREE.ConeGeometry(.45,.32,8),fixtureMat));
      cap.position.set(q[0],ly+.32,q[1]);
    }else{
      const rod=add(new THREE.Mesh(new THREE.CylinderGeometry(.04,.04,H-ly,6),fixtureMat));
      rod.position.set(q[0],(H+ly)/2,q[1]);
      const shade=add(new THREE.Mesh(new THREE.ConeGeometry(.45,.28,12,1,true),fixtureMat));
      shade.position.set(q[0],ly+.12,q[1]);
    }
  });

  if(p===3)STAIRS.forEach(([c,r])=>{
    const q=ctr(c,r);
    const stairMat=enhancePBR(new THREE.MeshStandardMaterial({color:0xc9b06a,roughness:0.42,metalness:0.12}),{bump:0.01});
    const railMat=new THREE.MeshStandardMaterial({color:0x4a2f18,roughness:0.3,metalness:0.35});
    for(let i=0;i<5;i++){
      const st=add(new THREE.Mesh(new THREE.BoxGeometry(3.2,.35*(i+1),.55),stairMat));
      st.position.set(q[0],.175*(i+1),q[1]-1.1+i*.55);
      st.castShadow=true;st.receiveShadow=true;
    }
    [-1.55,1.55].forEach(sx=>{
      const rail=add(new THREE.Mesh(new THREE.BoxGeometry(.12,.12,3.1),railMat));
      rail.position.set(q[0]+sx,1.65,q[1]);rail.rotation.x=-0.52;rail.castShadow=true;
      [-1.1,1.1].forEach(sz=>{
        const post=add(new THREE.Mesh(new THREE.CylinderGeometry(.06,.06,1.1,8),railMat));
        post.position.set(q[0]+sx,sz<0?.6:1.45,q[1]+sz);post.castShadow=true;
      });
    });
    const lb=add(new THREE.Sprite(new THREE.SpriteMaterial({map:pf?lblDn:lblUp,transparent:true,fog:false})));
    lb.layers.set(1);lb.scale.set(3,1.1,1);lb.position.set(q[0],3.6,q[1]);
  });

  if(p===3&&lvl===2&&pf===0){const q=ctr(2,15),sl=add(new THREE.Sprite(new THREE.SpriteMaterial({map:lblSeal,transparent:true,fog:false})));sl.layers.set(1);sl.scale.set(3.2,1.2,1);sl.position.set(q[0],3.2,q[1])}
  cams=[];xmasDecor(add,p);

  if(p===3&&lvl===2){
    const dm=new THREE.MeshStandardMaterial({color:0x222831,metalness:0.7,roughness:0.3}),rm=new THREE.MeshBasicMaterial({color:0xff2030}),bm=new THREE.MeshBasicMaterial({color:0xff3040,transparent:true,opacity:.88,fog:false});
    [3,7,11,15].forEach((x0,i)=>{[0,1].forEach(side=>{
      const east=i%2===0,cx=east?(x0+3)*CS-.5:x0*CS+.5,cz=side?40.5:27.5,a0=side?(east?3*Math.PI/4:Math.PI/4):(east?-3*Math.PI/4:-Math.PI/4);
      const put=(geo,m,y)=>{const o=add(new THREE.Mesh(geo,m));o.position.set(cx,y,cz);o.castShadow=true;return o};
      put(new THREE.BoxGeometry(.6,.35,.6),dm,2.5);put(new THREE.BoxGeometry(.12,1.2,.12),dm,1.85);put(new THREE.SphereGeometry(.13,8,8),rm,1.1);put(new THREE.SphereGeometry(.09,8,8),rm,2.7);
      cams.push({cx,cz,a0,A:.34,ph:i*1.7+side*2.3,beam:add(new THREE.Mesh(new THREE.BoxGeometry(1,.05,.05),bm))})})})}

  const want=computePixelRatio();
  if(ren.getPixelRatio()!==want){ren.setPixelRatio(want);ren.setSize(innerWidth,innerHeight);rtW=Math.max(1,Math.floor(innerWidth*want));rtH=Math.max(1,Math.floor(innerHeight*want));sceneRT.dispose();sceneRT=makeSceneRT(rtW,rtH);rtUniforms.tColor.value=sceneRT.texture;rtUniforms.tDepth.value=sceneRT.depthTexture;rtUniforms.uRes.value.set(rtW,rtH)}
}
buildWorld(0);

// ---------- labels / glow ----------
function label(txt,col){const c=document.createElement('canvas');c.width=256;c.height=96;const g=c.getContext('2d');g.font='bold 64px Impact,Arial Black,sans-serif';g.textAlign='center';g.textBaseline='middle';g.shadowColor=col;g.shadowBlur=14;g.fillStyle=col;g.fillText(txt,128,48);return new THREE.CanvasTexture(c)}
const lblN=label('TQ','#d9b3ff'),lblR=label('TQ','#ff4d6d');
function icon(txt,col){const c=document.createElement('canvas');c.width=c.height=128;const g=c.getContext('2d');g.font='bold 120px Impact,Arial Black,sans-serif';g.textAlign='center';g.textBaseline='middle';g.shadowColor=col;g.shadowBlur=16;g.lineWidth=6;g.strokeStyle='#000';g.fillStyle=col;g.strokeText(txt,64,68);g.fillText(txt,64,68);return new THREE.CanvasTexture(c)}
const icoQ=icon('?','#ffe14a'),icoE=icon('!','#ff8a1f');
const glowT=(()=>{const c=document.createElement('canvas');c.width=c.height=64;const g=c.getContext('2d'),gr=g.createRadialGradient(32,32,0,32,32,32);gr.addColorStop(0,'rgba(120,255,255,.9)');gr.addColorStop(1,'rgba(120,255,255,0)');g.fillStyle=gr;g.fillRect(0,0,64,64);return new THREE.CanvasTexture(c)})();

// ---------- 1. TQ ----------
const tq={g:new THREE.Group(),x:0,z:0,state:'patrol',chaseT:0,look:0,last:[0,0],wp:[0,0],pt:0,step:null,walk:0,clouds:[]};
(function(){
  const g=tq.g;
  const mt=(c,e,r=.65,m=.05)=>enhancePBR(new THREE.MeshStandardMaterial({color:c,emissive:e||0,roughness:r,metalness:m}),{bump:.012,freq:10});
  const add=(geo,mat,x,y,z,p)=>{const o=new THREE.Mesh(geo,mat);o.position.set(x,y,z);o.castShadow=true;o.receiveShadow=true;(p||g).add(o);return o};
  const suit=mt(0xc4161c,0,.7),skin=mt(0xe8b48a,0,.55),dark=mt(0x15101c,0,.4,.2),red=mt(0xff2040,0xaa0018,.3),wh=mt(0xffffff,0x222222,.8),gold=mt(0xffd24a,0x664400,.2,.85);

  add(new THREE.BoxGeometry(.92,.22,.5),suit,0,1.05,0);

  function makeTQLeg(side){
    const hip=new THREE.Group();
    hip.position.set(side*.25,1.0,0);
    g.add(hip);
    add(new THREE.BoxGeometry(.32,.52,.32),suit,0,-.26,0,hip);
    const knee=new THREE.Group();
    knee.position.set(0,-.52,0);
    hip.add(knee);
    add(new THREE.BoxGeometry(.28,.44,.28),dark,0,-.22,0,knee);
    add(new THREE.BoxGeometry(.32,.1,.32),wh,0,-.34,0,knee);
    add(new THREE.BoxGeometry(.32,.16,.44),dark,0,-.42,.06,knee);
    return {hip,knee};
  }
  const lLeg=makeTQLeg(-1),rLeg=makeTQLeg(1);
  tq.hipL=lLeg.hip;tq.kneeL=lLeg.knee;
  tq.hipR=rLeg.hip;tq.kneeR=rLeg.knee;

  const torso=new THREE.Group();
  torso.position.set(0,1.05,0);
  g.add(torso);
  tq.torso=torso;

  add(new THREE.BoxGeometry(1.0,1.15,.55),suit,0,.58,0,torso);
  add(new THREE.BoxGeometry(.18,.75,.05),wh,0,.62,.29,torso);
  add(new THREE.BoxGeometry(1.02,.14,.57),mt(0x111111,0,.3,.3),0,.16,0,torso);
  add(new THREE.BoxGeometry(.22,.18,.06),gold,0,.16,.3,torso);
  add(new THREE.BoxGeometry(1.04,.12,.58),wh,0,-.02,0,torso);

  const head=new THREE.Group();
  head.position.set(0,1.5,0);
  torso.add(head);
  tq.head=head;
  add(new THREE.SphereGeometry(.38,16,12),skin,0,0,0,head);
  const hat=add(new THREE.ConeGeometry(.4,.8,12),suit,0,.55,-.05,head);hat.rotation.x=-.25;
  add(new THREE.CylinderGeometry(.42,.42,.13,16),wh,0,.23,0,head);
  add(new THREE.SphereGeometry(.11,8,8),wh,0,.95,-.28,head);
  const beard=add(new THREE.SphereGeometry(.3,12,8),wh,0,-.22,.2,head);beard.scale.set(1,.9,.7);
  [-1,1].forEach(s=>{
    add(new THREE.SphereGeometry(.07,8,8),red,s*.15,.05,.33,head);
    const b=add(new THREE.BoxGeometry(.24,.05,.05),dark,s*.15,.19,.36,head);b.rotation.z=s*.5;
  });
  add(new THREE.BoxGeometry(.28,.05,.05),mt(0x700010),0,-.13,.36,head);

  const shoulderL=new THREE.Group();
  shoulderL.position.set(-.64,1.02,0);
  torso.add(shoulderL);
  tq.shoulderL=shoulderL;
  add(new THREE.BoxGeometry(.26,.48,.26),suit,0,-.24,0,shoulderL);
  const elbowL=new THREE.Group();
  elbowL.position.set(0,-.48,0);
  shoulderL.add(elbowL);
  tq.elbowL=elbowL;
  add(new THREE.BoxGeometry(.24,.44,.24),suit,0,-.22,0,elbowL);
  add(new THREE.CylinderGeometry(.15,.15,.1,10),wh,0,-.45,0,elbowL);
  add(new THREE.SphereGeometry(.15,10,8),dark,0,-.56,0,elbowL);

  const shoulderR=new THREE.Group();
  shoulderR.position.set(.64,1.02,0);
  torso.add(shoulderR);
  tq.shoulderR=shoulderR;
  add(new THREE.BoxGeometry(.26,.48,.26),suit,0,-.24,0,shoulderR);
  const elbowR=new THREE.Group();
  elbowR.position.set(0,-.48,0);
  shoulderR.add(elbowR);
  tq.elbowR=elbowR;
  add(new THREE.BoxGeometry(.24,.44,.24),suit,0,-.22,0,elbowR);
  add(new THREE.CylinderGeometry(.15,.15,.1,10),wh,0,-.45,0,elbowR);
  add(new THREE.SphereGeometry(.15,10,8),dark,0,-.56,0,elbowR);

  const sock=new THREE.Group();
  sock.position.set(0,-.66,0);
  elbowR.add(sock);
  tq.sock=sock;
  const sm=mt(0xe3dc78,0x222600,.85);
  add(new THREE.CylinderGeometry(.14,.16,.55,10),sm,0,-.22,0,sock);
  add(new THREE.BoxGeometry(.2,.16,.4),sm,0,-.52,.12,sock);
  add(new THREE.CylinderGeometry(.165,.165,.08,10),mt(0xc03030),0,0,0,sock);
  add(new THREE.SphereGeometry(.07,6,6),mt(0x6a4a10),.1,-.27,.08,sock);
  add(new THREE.SphereGeometry(.06,6,6),mt(0x4a6a10),-.1,-.14,-.08,sock);

  const cm=new THREE.MeshBasicMaterial({color:0x9aff3a,transparent:true,opacity:.26,depthWrite:false});
  for(let i=0;i<7;i++)tq.clouds.push(add(new THREE.SphereGeometry(.25,8,8),cm,0,1.2,.9));
  tq.lbl=new THREE.Sprite(new THREE.SpriteMaterial({map:lblN,transparent:true}));tq.lbl.layers.set(1);tq.lbl.scale.set(2.6,1,1);tq.lbl.position.y=3.6;g.add(tq.lbl);
  tq.icon=new THREE.Sprite(new THREE.SpriteMaterial({map:icoQ,transparent:true}));tq.icon.layers.set(1);tq.icon.scale.set(1.5,1.5,1);tq.icon.position.y=4.7;tq.icon.visible=false;g.add(tq.icon);
  g.scale.setScalar(1.15);scene.add(g);
})();

// ---------- 2. TQ's Wife ----------
const lblWN=label('MRS TQ','#ffb3e6'),lblWR=label('!!!','#ff4d6d');
const tqModel={g:tq.g,hipL:tq.hipL,kneeL:tq.kneeL,hipR:tq.hipR,kneeR:tq.kneeR,shoulderL:tq.shoulderL,elbowL:tq.elbowL,shoulderR:tq.shoulderR,elbowR:tq.elbowR,torso:tq.torso,head:tq.head,clouds:tq.clouds,lbl:tq.lbl,icon:tq.icon};

const wifeModel=(function(){
  const g=new THREE.Group();
  const mt=(c,e,r=.6,m=.05)=>enhancePBR(new THREE.MeshStandardMaterial({color:c,emissive:e||0,roughness:r,metalness:m}),{bump:.012,freq:10});
  const add=(geo,m,x,y,z,p)=>{const o=new THREE.Mesh(geo,m);o.position.set(x,y,z);o.castShadow=true;o.receiveShadow=true;(p||g).add(o);return o};
  const dress=mt(0xc4161c),top=mt(0xd8242c),skin=mt(0xf0c4a0,0,.55),hair=mt(0x5a1a10,0,.7),dark=mt(0x15101c,0,.35,.2),wh=mt(0xffffff,0x222222,.8),glow=new THREE.MeshBasicMaterial({color:0xff8a00});

  function makeWifeLeg(side){
    const hip=new THREE.Group();
    hip.position.set(side*.2,1.0,0);
    g.add(hip);
    add(new THREE.BoxGeometry(.26,.5,.26),dark,0,-.25,0,hip);
    const knee=new THREE.Group();
    knee.position.set(0,-.5,0);
    hip.add(knee);
    add(new THREE.BoxGeometry(.24,.42,.24),dark,0,-.21,0,knee);
    add(new THREE.BoxGeometry(.27,.14,.38),dark,0,-.43,.05,knee);
    return {hip,knee};
  }
  const wL=makeWifeLeg(-1),wR=makeWifeLeg(1);

  const torso=new THREE.Group();
  torso.position.set(0,1.0,0);
  g.add(torso);

  add(new THREE.CylinderGeometry(.4,.75,1.2,14),dress,0,.2,0,torso);
  add(new THREE.CylinderGeometry(.78,.78,.12,14),wh,0,-.38,0,torso);
  add(new THREE.CylinderGeometry(.4,.4,.9,14),top,0,1.1,0,torso);
  add(new THREE.CylinderGeometry(.42,.42,.12,14),mt(0x111111,0,.3,.3),0,.75,0,torso);

  const head=new THREE.Group();
  head.position.set(0,1.85,0);
  torso.add(head);
  add(new THREE.SphereGeometry(.36,16,12),skin,0,0,0,head);
  add(new THREE.SphereGeometry(.42,16,12,0,Math.PI*2,0,Math.PI*.62),hair,0,.1,-.04,head);
  add(new THREE.BoxGeometry(.7,1.1,.25),hair,0,-.45,-.34,head);
  [-1,1].forEach(sd=>{
    add(new THREE.SphereGeometry(.06,8,8),glow,sd*.14,.05,.31,head);
    const b=add(new THREE.BoxGeometry(.24,.05,.05),dark,sd*.14,.17,.33,head);b.rotation.z=sd*.45;
    add(new THREE.SphereGeometry(.05,6,6),mt(0xffd24a,0,.2,.85),sd*.38,-.15,0,head);
  });
  add(new THREE.BoxGeometry(.26,.06,.05),mt(0xc01040),0,-.13,.33,head);
  const hat=add(new THREE.ConeGeometry(.4,.8,12),dress,0,.65,-.08,head);hat.rotation.x=-.25;
  add(new THREE.CylinderGeometry(.42,.42,.13,16),wh,0,.27,0,head);
  add(new THREE.SphereGeometry(.11,8,8),wh,0,1.05,-.3,head);

  const shoulderL=new THREE.Group();
  shoulderL.position.set(-.52,1.42,0);
  torso.add(shoulderL);
  add(new THREE.BoxGeometry(.2,.42,.2),top,0,-.21,0,shoulderL);
  const elbowL=new THREE.Group();
  elbowL.position.set(0,-.42,0);
  shoulderL.add(elbowL);
  add(new THREE.BoxGeometry(.18,.38,.18),skin,0,-.19,0,elbowL);
  add(new THREE.SphereGeometry(.11,8,8),wh,0,-.42,0,elbowL);

  const shoulderR=new THREE.Group();
  shoulderR.position.set(.52,1.42,0);
  torso.add(shoulderR);
  add(new THREE.BoxGeometry(.2,.42,.2),top,0,-.21,0,shoulderR);
  const elbowR=new THREE.Group();
  elbowR.position.set(0,-.42,0);
  shoulderR.add(elbowR);
  add(new THREE.BoxGeometry(.18,.38,.18),skin,0,-.19,0,elbowR);
  add(new THREE.SphereGeometry(.11,8,8),wh,0,-.42,0,elbowR);
  const pin=add(new THREE.CylinderGeometry(.065,.065,.95,10),mt(0xffe14a,0x886600,.2,.85),0,-.46,.22,elbowR);
  pin.rotation.x=Math.PI/2.4;

  const clouds=[],cm=new THREE.MeshBasicMaterial({color:0xff9ad8,transparent:true,opacity:.22,depthWrite:false});
  for(let i=0;i<7;i++)clouds.push(add(new THREE.SphereGeometry(.25,8,8),cm,0,1.2,.9));
  const lbl=new THREE.Sprite(new THREE.SpriteMaterial({map:lblWN,transparent:true}));lbl.layers.set(1);lbl.scale.set(2.6,1,1);lbl.position.y=3.6;g.add(lbl);
  const icon=new THREE.Sprite(new THREE.SpriteMaterial({map:icoQ,transparent:true}));icon.layers.set(1);icon.scale.set(1.5,1.5,1);icon.position.y=4.7;icon.visible=false;g.add(icon);
  shoulderR.rotation.x=-0.95;elbowR.rotation.x=-0.45;
  g.scale.setScalar(1.1);g.visible=false;scene.add(g);
  return {g,hipL:wL.hip,kneeL:wL.knee,hipR:wR.hip,kneeR:wR.knee,shoulderL,elbowL,shoulderR,elbowR,torso,head,clouds,lbl,icon};
})();

// ---------- Unified Hierarchical Biped Animator ----------
function animateBiped(rig,walkPhase,speed,time,isWife,gliding){
  const moveBlend=clamp(speed/2.5,0,1);
  if(gliding){
    rig.hipL.rotation.x=0.32+Math.sin(time*3)*0.08;
    rig.kneeL.rotation.x=-0.45;
    rig.hipR.rotation.x=0.32-Math.sin(time*3)*0.08;
    rig.kneeR.rotation.x=-0.45;
    if(rig.shoulderL){rig.shoulderL.rotation.x=-1.1;rig.shoulderL.rotation.z=-0.35;rig.elbowL.rotation.x=-0.4}
    if(rig.shoulderR){rig.shoulderR.rotation.x=-1.1;rig.shoulderR.rotation.z=0.35;rig.elbowR.rotation.x=-0.4}
    return;
  }
  const s=Math.sin(walkPhase*2.2);
  const c=Math.cos(walkPhase*2.2);
  const swing=s*0.62*moveBlend;
  rig.hipL.rotation.x=swing;
  rig.hipR.rotation.x=-swing;
  rig.kneeL.rotation.x=-Math.max(0,-c)*0.78*moveBlend;
  rig.kneeR.rotation.x=-Math.max(0,c)*0.78*moveBlend;

  if(rig.torso){
    rig.torso.position.y=(isWife?1.0:1.05)+Math.abs(s)*0.055*moveBlend;
    rig.torso.rotation.z=s*0.04*moveBlend;
    rig.torso.rotation.y=-s*0.06*moveBlend;
  }
  if(rig.shoulderL){
    rig.shoulderL.rotation.x=-swing*0.85;
    rig.shoulderL.rotation.z=-0.06;
    if(rig.elbowL)rig.elbowL.rotation.x=-0.18-Math.max(0,s)*0.35*moveBlend;
  }
  if(rig.shoulderR){
    if(isWife){
      rig.shoulderR.rotation.x=-0.95+Math.sin(time*5.5)*0.14;
      if(rig.elbowR)rig.elbowR.rotation.x=-0.45+Math.cos(time*5.5)*0.1;
    }else{
      rig.shoulderR.rotation.x=-0.88+Math.sin(time*5)*0.1;
      if(rig.elbowR)rig.elbowR.rotation.x=-0.48+Math.cos(time*5)*0.08;
      if(tq.sock)tq.sock.rotation.z=Math.sin(time*6)*0.22+s*0.18*moveBlend;
    }
  }
}

function useModel(w){const m=w?wifeModel:tqModel,o=w?tqModel:wifeModel;o.g.visible=false;m.g.visible=true;
  tq.g=m.g;tq.hipL=m.hipL;tq.kneeL=m.kneeL;tq.hipR=m.hipR;tq.kneeR=m.kneeR;
  tq.shoulderL=m.shoulderL;tq.elbowL=m.elbowL;tq.shoulderR=m.shoulderR;tq.elbowR=m.elbowR;
  tq.torso=m.torso;tq.head=m.head;tq.clouds=m.clouds;tq.lbl=m.lbl;tq.icon=m.icon;tq.wife=w;
  tq.vis=w?44:22;tq.watch=w?32:16;tq.cmax=w?16:4;tq.csp=w?3.3:4.1;tq.cgain=w?.1:.25}
useModel(false);

// ---------- level 3: hang glider ----------
const GV=7.5,GS=2.2,GA=28;
let air=false,gld=false,alt=0,gturn=0,plInAir=false,wfIn=false,pgl=null,wgl=null;
const wf={g:wifeModel.g,hipL:wifeModel.hipL,kneeL:wifeModel.kneeL,hipR:wifeModel.hipR,kneeR:wifeModel.kneeR,shoulderL:wifeModel.shoulderL,elbowL:wifeModel.elbowL,shoulderR:wifeModel.shoulderR,elbowR:wifeModel.elbowR,torso:wifeModel.torso,clouds:wifeModel.clouds,x:0,z:0,y:0,yw:0,air:false,pt:0,step:null,walk:0};

function mkGlider(col,h){
  const g=new THREE.Group();
  const m=enhancePBR(new THREE.MeshStandardMaterial({color:col,emissive:0x222222,roughness:.45,metalness:.1}),{bump:.01});
  const rd=new THREE.MeshStandardMaterial({color:0x9aa4b0,metalness:.85,roughness:.2});
  const w=new THREE.Mesh(new THREE.BoxGeometry(7,.1,2.6),m);w.position.y=h;w.castShadow=true;g.add(w);
  const r=new THREE.Mesh(new THREE.CylinderGeometry(.05,.05,7.2,6),rd);r.rotation.z=Math.PI/2;r.position.set(0,h+.05,.5);g.add(r);
  const k=new THREE.Mesh(new THREE.CylinderGeometry(.04,.04,h,6),rd);k.position.set(0,h/2,0);g.add(k);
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
    animateBiped(wf,0,0,t,true,true);
    if(wf.y<=0||(solid(wf.x,wf.z)&&wf.y<H+.3))landWife();
    else if(!paused&&air&&d<3&&Math.abs(wf.y-alt)<3){end(false,'wifeair');return d}
    else if(!paused&&!air&&d<2.5&&wf.y<3){end(false,'wife');return d}
  }else{
    steer(wf,[P.x,P.z],3.4,dt);wf.g.position.set(wf.x,0,wf.z);
    animateBiped(wf,wf.walk,3.4,t,true,false);
    wf.clouds.forEach((cl,j)=>{const an=t*1.5+j*.9;cl.position.set(.65+Math.cos(an)*.5,1.1+Math.sin(an*1.3)*.4,.9+Math.sin(an)*.5);cl.scale.setScalar(1+.3*Math.sin(t*3+j))});
    if(!air&&d<1.4){end(false,'wife');return d}
  }
  return d}
function updWifeG(dt){return wifeStep(dt)}
function updAir(dt){
  const jx=(!paused&&typeof tj!=='undefined')?tj.x:0;
  const tin=(keys.ArrowLeft||keys.KeyA||keys.KeyQ?1:0)-(keys.ArrowRight||keys.KeyD||keys.KeyE?1:0)-jx;
  yaw+=tin*1.35*dt;gturn+=(tin-gturn)*Math.min(1,dt*6);
  P.x=clamp(P.x-Math.sin(yaw)*GV*dt,1.5,98.5);P.z=clamp(P.z-Math.cos(yaw)*GV*dt,1.5,98.5);alt-=GS*dt;moving=true;
  const hostSim=typeof MP==='undefined'||!MP.active||MP.role==='host';
  const d=!hostSim?Math.hypot(P.x-tq.x,P.z-tq.z):updTQS(dt);if(!playing)return;
  if(hostSim){steer(dog,[tq.x,tq.z],3.8,dt);dog.g.position.set(dog.x,0,dog.z);animateDog(dog,3.8,t);}
  const wd=wifeStep(dt);if(!playing)return;
  pgl.position.set(P.x,alt,P.z);pgl.rotation.set(0,yaw+Math.PI,gturn*.45);
  animateBiped(pl,0,0,t,false,true);
  cam.position.set(P.x+Math.sin(yaw)*9,alt+4,P.z+Math.cos(yaw)*9);cam.rotation.set(-.3,yaw,0);flash.position.copy(cam.position);
  if(alt<=0||(solid(P.x,P.z)&&alt<H+.3))land();
  else $('count').textContent='ALT '+Math.round(alt)+' m';
  updDetector(Math.min(d,wd),dt);drawMini();
  if(msgT>0){msgT-=dt;if(msgT<=0)$('msg').style.opacity=0}}

// ---------- bag (Present Disguise) ----------
const bagG=new THREE.Group();
(function(){const M=(c,e,r=.4,m=.1)=>enhancePBR(new THREE.MeshStandardMaterial({color:c,emissive:e||0,roughness:r,metalness:m}),{bump:.01}),red=M(0xd8202a,0x330508,.35,.05),gold=M(0xffd24a,0x6a4a00,.18,.85);
  const bx=(w,h,d,m,y)=>{const o=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),m);o.position.y=y;o.castShadow=true;o.receiveShadow=true;bagG.add(o);return o};
  bx(1.1,.9,1.1,red,.45);bx(1.2,.22,1.2,red,1.0);bx(.22,1.14,1.24,gold,.57);bx(1.24,1.14,.22,gold,.57);
  [-1,1].forEach(sd=>{const l=new THREE.Mesh(new THREE.SphereGeometry(.24,10,8),gold);l.scale.set(1,.6,.7);l.position.set(sd*.24,1.25,0);l.rotation.z=sd*.5;l.castShadow=true;bagG.add(l)});
  const k=new THREE.Mesh(new THREE.SphereGeometry(.12,8,8),gold);k.position.y=1.24;bagG.add(k);
  bagG.scale.setScalar(.001);scene.add(bagG)})();

// ---------- bottles & exit ----------
const bottles=[];
[[13,1],[5,5],[1,12],[9,11],[13,12]].forEach(([c,r])=>{
  const g=new THREE.Group(),p=ctr(c,r);g.position.set(p[0],1,p[1]);
  const gl=enhancePBR(new THREE.MeshPhysicalMaterial({color:0xf2f2ff,emissive:0x5a6a99,roughness:.15,metalness:.1,clearcoat:1}),{bump:.006});
  const body=new THREE.Mesh(new THREE.CylinderGeometry(.17,.19,.6,12),gl),neck=new THREE.Mesh(new THREE.BoxGeometry(.3,.2,.5),gl),cap=new THREE.Mesh(new THREE.CylinderGeometry(.2,.2,.12,12),new THREE.MeshStandardMaterial({color:0xff4d6d,emissive:0x550015}));
  neck.position.set(0,-.22,.2);cap.position.y=.3;body.castShadow=true;
  const lb=new THREE.Mesh(new THREE.CylinderGeometry(.2,.2,.08,12),new THREE.MeshStandardMaterial({color:0x5ef0ff,emissive:0x1a9fbf}));lb.position.y=.1;
  const sp=new THREE.Sprite(new THREE.SpriteMaterial({map:glowT,blending:THREE.AdditiveBlending,transparent:true,depthWrite:false,fog:false}));sp.scale.set(2.4,2.4,1);
  g.add(body,neck,cap,lb,sp);scene.add(g);bottles.push({g,got:false,x:p[0],z:p[1]})});
let exitP=ctr(13,8);const exitG=new THREE.Group();
const doorM=new THREE.Mesh(new THREE.BoxGeometry(.3,3.2,2.4),new THREE.MeshStandardMaterial({color:0x4dff6a,emissive:0x1a9933,emissiveIntensity:.6,roughness:.3}));doorM.position.set(1.8,1.6,0);doorM.castShadow=true;exitG.add(doorM);
const beam=new THREE.Mesh(new THREE.CylinderGeometry(.7,.7,H,12,1,true),new THREE.MeshBasicMaterial({color:0x4dff6a,transparent:true,opacity:.3,side:THREE.DoubleSide,fog:false}));beam.position.y=H/2;exitG.add(beam);
exitG.position.set(exitP[0],0,exitP[1]);exitG.visible=false;scene.add(exitG);

const SMELL_R=6;
// ---------- 4. Blind Dog ----------
const dog={g:new THREE.Group(),x:0,z:0,state:'patrol',last:[0,0],wp:[0,0],pt:0,step:null,walk:0,chaseT:0,look:0,legs:[]};
(function(){
  const g=dog.g,mt=(c,r=.75)=>enhancePBR(new THREE.MeshStandardMaterial({color:c,roughness:r}),{bump:.015,freq:14});
  const add=(geo,m,x,y,z,p)=>{const o=new THREE.Mesh(geo,m);o.position.set(x,y,z);o.castShadow=true;o.receiveShadow=true;(p||g).add(o);return o};
  const fur=mt(0x8a5a2b,.85),dk=mt(0x3a2410,.75),blk=mt(0x111111,.3),eye=new THREE.MeshBasicMaterial({color:0xff3030});

  const body=new THREE.Group();
  body.position.set(0,.75,0);
  g.add(body);
  dog.body=body;

  add(new THREE.BoxGeometry(.5,.5,1.1),fur,0,0,0,body);
  add(new THREE.BoxGeometry(.56,.07,.72),mt(0xc4161c,.5),0,.27,0,body);
  add(new THREE.BoxGeometry(.5,.1,.12),mt(0x2aa84a,.5),0,.25,.5,body);
  add(new THREE.SphereGeometry(.06,8,8),new THREE.MeshStandardMaterial({color:0xffd24a,emissive:0x664400,metalness:.85,roughness:.2}),0,.15,.58,body);

  const head=new THREE.Group();
  head.position.set(0,.3,.7);
  body.add(head);
  dog.head=head;
  add(new THREE.BoxGeometry(.42,.4,.45),fur,0,0,0,head);
  add(new THREE.BoxGeometry(.24,.2,.3),dk,0,-.08,.32,head);
  add(new THREE.SphereGeometry(.09,8,8),new THREE.MeshStandardMaterial({color:0xff2030,emissive:0xff1020,emissiveIntensity:1.2,roughness:.2}),0,-.02,.52,head);
  const an=mt(0x6a4a22,.6);
  [-1,1].forEach(s=>{
    add(new THREE.BoxGeometry(.1,.25,.12),dk,s*.19,.3,-.08,head);
    add(new THREE.BoxGeometry(.07,.07,.05),eye,s*.12,.07,.23,head);
    const a=add(new THREE.BoxGeometry(.05,.55,.05),an,s*.14,.5,-.1,head);a.rotation.z=-s*.35;
    add(new THREE.BoxGeometry(.04,.3,.04),an,s*.27,.57,-.08,head).rotation.z=-s*.9;
    add(new THREE.BoxGeometry(.04,.26,.04),an,s*.22,.45,-.2,head).rotation.z=-s*.9;
  });

  [-1,1].forEach(s=>{
    [-.4,.4].forEach(z=>{
      const topJ=new THREE.Group();
      topJ.position.set(s*.18,.6,z);
      g.add(topJ);
      add(new THREE.BoxGeometry(.14,.32,.14),fur,0,-.16,0,topJ);
      const lowJ=new THREE.Group();
      lowJ.position.set(0,-.32,0);
      topJ.add(lowJ);
      add(new THREE.BoxGeometry(.12,.26,.12),dk,0,-.13,0,lowJ);
      add(new THREE.BoxGeometry(.14,.08,.2),blk,0,-.26,.04,lowJ);
      dog.legs.push({top:topJ,low:lowJ});
    });
  });

  dog.tail=add(new THREE.BoxGeometry(.1,.1,.5),dk,0,.25,-.75,body);dog.tail.rotation.x=.6;
  const lb=new THREE.Sprite(new THREE.SpriteMaterial({map:label('DOG','#ff9a3a'),transparent:true}));lb.layers.set(1);lb.scale.set(1.8,.7,1);lb.position.y=2;g.add(lb);
  const rg=SMELL_R/1.3,ring=new THREE.Mesh(new THREE.CircleGeometry(rg,48),new THREE.MeshBasicMaterial({color:0xff8a1f,transparent:true,opacity:.2,depthWrite:false,side:THREE.DoubleSide,fog:false}));ring.rotation.x=-Math.PI/2;ring.position.y=.06;g.add(ring);
  const edge=new THREE.Mesh(new THREE.RingGeometry(rg-.12,rg,48),new THREE.MeshBasicMaterial({color:0xffb04a,transparent:true,opacity:.75,depthWrite:false,side:THREE.DoubleSide,fog:false}));edge.rotation.x=-Math.PI/2;edge.position.y=.07;g.add(edge);dog.ring=ring;dog.edge=edge;
  g.scale.setScalar(1.3);g.visible=false;scene.add(g)})();

function animateDog(dObj,speed,time){
  const mv=clamp(speed/2.0,0,1);
  dObj.legs.forEach((leg,i)=>{
    const ph=dObj.walk*2.5+((i===0||i===3)?0:Math.PI);
    const sw=Math.sin(ph)*0.68*mv;
    const bend=Math.max(0,-Math.cos(ph))*0.65*mv;
    leg.top.rotation.x=sw;
    leg.low.rotation.x=bend;
  });
  if(dObj.body){
    dObj.body.position.y=0.75+Math.abs(Math.sin(dObj.walk*5))*0.045*mv;
  }
  if(dObj.head){
    dObj.head.rotation.x=Math.sin(time*4)*0.06;
  }
  dObj.tail.rotation.y=Math.sin(time*(dObj.state==='chase'?25:8))*0.6;
}

const pkeys=[];
(function(){
  const c=document.createElement('canvas');c.width=c.height=64;const g=c.getContext('2d'),gr=g.createRadialGradient(32,32,0,32,32,32);gr.addColorStop(0,'rgba(255,210,80,.9)');gr.addColorStop(1,'rgba(255,210,80,0)');g.fillStyle=gr;g.fillRect(0,0,64,64);
  const gt=new THREE.CanvasTexture(c),gm=enhancePBR(new THREE.MeshStandardMaterial({color:0xffd24a,emissive:0x8a5a00,metalness:.88,roughness:.18}),{bump:.008});
  [[4,4],[16,5],[8,12],[12,11],[16,13]].forEach(([cc,r])=>{
    const k=new THREE.Group(),p=ctr(cc,r);k.position.set(p[0],1,p[1]);k.visible=false;
    const ring=new THREE.Mesh(new THREE.TorusGeometry(.2,.06,8,16),gm);ring.position.y=.4;ring.castShadow=true;
    const shaft=new THREE.Mesh(new THREE.BoxGeometry(.08,.6,.08),gm),tooth=new THREE.Mesh(new THREE.BoxGeometry(.2,.08,.08),gm);tooth.position.set(.1,-.2,0);shaft.castShadow=true;
    const sp=new THREE.Sprite(new THREE.SpriteMaterial({map:gt,blending:THREE.AdditiveBlending,transparent:true,depthWrite:false,fog:false}));sp.scale.set(2.4,2.4,1);
    k.add(ring,shaft,tooth,sp);scene.add(k);pkeys.push({g:k,got:false,x:p[0],z:p[1]})})})();

function pickDogWp(){let c,r;do{c=Math.random()*C|0;r=(phase===2||phase===3)?Math.random()*R|0:9+(Math.random()*7|0)}while(M[r][c]!=='.');dog.wp=ctr(c,r)}
function steer(o,tg,sp,dt){let p=tg;
  if(!los(o.x,o.z,tg[0],tg[1])){o.pt-=dt;if(o.pt<=0||!o.step){o.pt=.2;const a=cellOf(o.x,o.z),b=cellOf(tg[0],tg[1]);o.step=nextStep(a[0],a[1],b[0],b[1])}p=o.step||tg}
  const vx=p[0]-o.x,vz=p[1]-o.z,l=Math.hypot(vx,vz)||1;o.x+=vx/l*sp*dt;o.z+=vz/l*sp*dt;
  let da=Math.atan2(vx,vz)-o.g.rotation.y;da=Math.atan2(Math.sin(da),Math.cos(da));o.g.rotation.y+=da*Math.min(1,dt*10);o.walk+=dt*sp}
function updDog(dt){
  const d=Math.hypot(P.x-dog.x,P.z-dog.z);
  let targetD=d,targetX=P.x,targetZ=P.z;
  if(typeof MP!=='undefined'&&MP.active&&MP.role==='host'){
    for(const [cid,p] of MP.players){
      if(p.x===undefined||p.z===undefined)continue;
      if(!mpSameFloor(p,dog.fl))continue;
      const pd=Math.hypot(p.x-dog.x,p.z-dog.z);
      if(!p.paused&&pd<1.3&&!(lk&&lk.done)){mpCatchClient(cid,'dog');}
      if(pd<targetD){targetD=pd;targetX=p.x;targetZ=p.z;}
    }
  }
  const smell=dog.state!=='tired'&&!paused&&targetD<SMELL_R;
  if(smell){
    if(dog.state!=='chase'){say('The dog sniffed you out! RUN!','#ff8a1f',2.5);beep(200,.25,'square',.12);dog.chaseT=0}
    dog.state='chase'}
  if(dog.state==='chase'){dog.chaseT+=dt;if(dog.chaseT>12){dog.state='tired';dog.rest=4;say('The dog is out of breath!','#9dff4a',2.5)}else if(d>SMELL_R*1.8){dog.state='patrol';pickDogWp()}}
  else if(dog.state==='alerted'){dog.alT-=dt;if(dog.alT<=0||Math.hypot(dog.last[0]-dog.x,dog.last[1]-dog.z)<2){dog.state='patrol';pickDogWp()}}
  else if(dog.state==='tired'){dog.rest-=dt;if(dog.rest<=0){dog.state='patrol';pickDogWp()}}
  let sp=0,tg;
  if(dog.state==='chase'){tg=[targetX,targetZ];sp=6.2}
  else if(dog.state==='alerted'){tg=dog.last;sp=5.4}
  else if(dog.state==='tired'){tg=dog.wp;sp=.7}
  else{tg=dog.wp;sp=1.5;if(Math.hypot(tg[0]-dog.x,tg[1]-dog.z)<1.2)pickDogWp()}
  if(sp>0)steer(dog,tg,sp,dt);
  dog.g.position.set(dog.x,0,dog.z);
  const tr=dog.state==='tired';dog.ring.material.opacity=tr?.1:.16+.08*Math.sin(t*(dog.state==='chase'?12:3));dog.ring.material.color.setHex(tr?0x777777:0xff8a1f);dog.edge.material.color.setHex(tr?0x999999:0xffb04a);
  animateDog(dog,sp,t);
  if(!paused&&d<1.3&&!(lk&&lk.done)){end(false,'dog')}
  return d}
function updDogPing(d,dt){const k=clamp((d-2)/18,0,1),near=1-k;nextBeep2-=dt;if(nextBeep2<=0){nextBeep2=.14+Math.pow(k,1.2)*1.3;beep(190+near*260,.06+.05*near,'square',.01+near*.11)}}
