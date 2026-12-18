// ---------- graphics: shadows, real-time floor reflections, post-processing shader, scale ----------
function gfxScale(p){const ph=p===undefined?phase:p,base=ph===3?1:(window.__pr||(window.__pr=Math.min(devicePixelRatio,isTouch?1.5:2)));
  const want=Math.max(.4,base*GFX.scale*gfxDyn);if(Math.abs(ren.getPixelRatio()-want)>.01){ren.setPixelRatio(want);ren.setSize(innerWidth,innerHeight);gfxResize()}}
function gfxResize(){const v=new THREE.Vector2();ren.getDrawingBufferSize(v);gfxFloorU.uRes.value.copy(v);
  if(gfxPostRT)gfxPostRT.setSize(v.x,v.y);if(gfxPost)gfxPost.uniforms.uRes.value.copy(v);
  if(gfxRT){const k=GFX.refl>1?.75:.5;gfxRT.setSize(Math.max(64,v.x*k|0),Math.max(64,v.y*k|0))}}
const gfxOff=new THREE.Vector3(12,42,16),gfxFw=gfxOff.clone().negate().normalize(),gfxRg=new THREE.Vector3().crossVectors(gfxFw,new THREE.Vector3(0,1,0)).normalize(),gfxUp=new THREE.Vector3().crossVectors(gfxRg,gfxFw),gfxV=new THREE.Vector3();
function gfxEnsure(){if(gfxSun)return;
  gfxSun=new THREE.DirectionalLight(0xdfe6ff,.55);const c=gfxSun.shadow.camera;c.left=-30;c.right=30;c.top=30;c.bottom=-30;c.near=1;c.far=110;gfxSun.shadow.bias=-.0008;gfxSun.shadow.normalBias=.05;gfxSun.visible=false;scene.add(gfxSun);scene.add(gfxSun.target);
  gfxSpot=new THREE.SpotLight(0xfff0d8,.75,38,Math.PI/3,.55,1);gfxSpot.shadow.camera.near=.4;gfxSpot.shadow.camera.far=42;gfxSpot.shadow.bias=-.0009;gfxSpot.shadow.normalBias=.04;gfxSpot.visible=false;scene.add(gfxSpot);scene.add(gfxSpot.target);
  gfxRcam=new THREE.PerspectiveCamera(72,1,.1,100);gfxRcam.rotation.order='YXZ'}
function gfxFloorMat(map,lam){
  if(!GFX.refl)return lam?new THREE.MeshLambertMaterial({map}):new THREE.MeshStandardMaterial({map,roughness:.8});
  const m=new THREE.MeshStandardMaterial({map,roughness:.45,metalness:.05});
  m.onBeforeCompile=sh=>{Object.assign(sh.uniforms,gfxFloorU);
    sh.fragmentShader=sh.fragmentShader.replace('void main() {','uniform sampler2D uRefl;uniform vec2 uRes;uniform float uK;\nvoid main() {')
      .replace('#include <dithering_fragment>','#include <dithering_fragment>\n  vec2 ruv=vec2(gl_FragCoord.x/uRes.x,1.0-gl_FragCoord.y/uRes.y);float fr=pow(1.0-clamp(abs(dot(normalize(vViewPosition),normal)),0.0,1.0),2.0);\n  gl_FragColor.rgb=mix(gl_FragColor.rgb,texture2D(uRefl,ruv).rgb,uK*(.3+.7*fr));')};
  m.customProgramCacheKey=()=>'gfxfloor';return m}
function gfxFlags(list){const on=GFX.shadow>0;list.forEach(o=>{o.traverse(m=>{if(m.isMesh){const ceil=m.geometry&&m.geometry.type==='PlaneGeometry'&&m.rotation.x>1.5;m.receiveShadow=on&&!ceil;m.castShadow=on&&!!m.isInstancedMesh}})})}
let blobT=null;
function gfxActors(){const on=GFX.shadow>0;
  if(!blobT)blobT=tex(64,(g,w)=>{const r=g.createRadialGradient(w/2,w/2,2,w/2,w/2,w/2);r.addColorStop(0,'rgba(0,0,0,.65)');r.addColorStop(1,'rgba(0,0,0,0)');g.clearRect(0,0,w,w);g.fillStyle=r;g.fillRect(0,0,w,w)},[1,1]);
  [[tq.g,1.2],[dog.g,.9],[jr.g,.9],[gd.g,1.2],[pa,1],[pl,.8],...MN.map(m=>[m.g,.9])].forEach(([g,r])=>{if(!g)return;
    if(!g.userData.blob){const b=new THREE.Mesh(new THREE.CircleGeometry(r,16),new THREE.MeshBasicMaterial({map:blobT,transparent:true,depthWrite:false,fog:false}));b.rotation.x=-Math.PI/2;b.position.y=.03;b.renderOrder=1;g.add(b);g.userData.blob=b}
    g.userData.blob.visible=GFX.blob&&!on;g.traverse(m=>{if(m.isMesh&&m!==g.userData.blob){m.castShadow=on&&!m.material.transparent}})})}
function gfxWorld(p){gfxScale(p);gfxEnsure();gfxFlags(worldObjs)}
const GFX_POST_FS=`uniform sampler2D tDiffuse;uniform vec2 uRes;uniform float uTime,uVig,uGrain,uGlow,uTone,uExp;varying vec2 vUv;
vec3 aces(vec3 x){return clamp((x*(2.51*x+0.03))/(x*(2.43*x+0.59)+0.14),0.0,1.0);}
void main(){vec2 uv=vUv,c=uv-0.5;float r2=dot(c,c);vec2 ca=c*r2*0.014;
  vec3 col=vec3(texture2D(tDiffuse,uv+ca).r,texture2D(tDiffuse,uv).g,texture2D(tDiffuse,uv-ca).b);
  if(uGlow>0.5){vec3 g=vec3(0.0);vec2 px=1.0/uRes;for(int i=0;i<8;i++){float a=float(i)*0.7854;vec2 d=vec2(cos(a),sin(a));
    g+=max(texture2D(tDiffuse,uv+d*px*6.0).rgb-0.62,0.0)+max(texture2D(tDiffuse,uv+d*px*15.0).rgb-0.62,0.0)*0.8;}col+=g*0.11;}
  col*=uExp;if(uTone>0.5)col=aces(col*0.92);
  col=mix(vec3(dot(col,vec3(0.299,0.587,0.114))),col,1.1);col=(col-0.5)*1.06+0.5;
  col*=1.0-uVig*smoothstep(0.2,0.8,r2*2.6);
  col+=(fract(sin(dot(uv*uRes+uTime,vec2(12.9898,78.233)))*43758.5453)-0.5)*uGrain;
  gl_FragColor=vec4(col,1.0);}`;
function gfxPostEnsure(){if(gfxPost)return;gfxPostScene=new THREE.Scene();gfxPostCam=new THREE.OrthographicCamera(-1,1,1,-1,0,1);
  gfxPost=new THREE.ShaderMaterial({uniforms:{tDiffuse:{value:null},uRes:{value:new THREE.Vector2(1,1)},uTime:{value:0},uVig:{value:.3},uGrain:{value:.03},uGlow:{value:0},uTone:{value:0},uExp:{value:1.08}},
    vertexShader:'varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.0,1.0);}',fragmentShader:GFX_POST_FS,depthTest:false,depthWrite:false});
  gfxPostScene.add(new THREE.Mesh(new THREE.PlaneGeometry(2,2),gfxPost))}
function gfxPostRTMake(){const v=new THREE.Vector2();ren.getDrawingBufferSize(v);if(gfxPostRT)gfxPostRT.dispose();const o={minFilter:THREE.LinearFilter,magFilter:THREE.LinearFilter,format:THREE.RGBAFormat},w2=ren.capabilities.isWebGL2;
  gfxPostRT=w2?new THREE.WebGLMultisampleRenderTarget(v.x,v.y,o):new THREE.WebGLRenderTarget(v.x,v.y,o);if(w2)gfxPostRT.samples=GFX.post>1?4:2}
function gfxApply(){gfxScale();ren.shadowMap.enabled=GFX.shadow>0;ren.shadowMap.type=GFX.shadow>=3?THREE.PCFSoftShadowMap:THREE.PCFShadowMap;
  ren.toneMapping=(GFX.tone&&GFX.post===0)?THREE.ACESFilmicToneMapping:THREE.NoToneMapping;ren.toneMappingExposure=1.15;
  gfxEnsure();const m=[512,512,1024,2048][GFX.shadow];gfxMode=-1;
  [gfxSun,gfxSpot].forEach(l=>{if(l.shadow.mapSize.x!==m){l.shadow.mapSize.set(m,m);if(l.shadow.map){l.shadow.map.dispose();l.shadow.map=null}}});
  if(GFX.refl&&!gfxRT){gfxRT=new THREE.WebGLRenderTarget(256,256,{minFilter:THREE.LinearFilter,magFilter:THREE.LinearFilter,format:THREE.RGBFormat});gfxFloorU.uRefl.value=gfxRT.texture}
  if(GFX.post>0){gfxPostEnsure();gfxPostRTMake()}
  if(gfxFloorMesh&&gfxFloorMesh.userData.map){const o=gfxFloorMesh.material;gfxFloorMesh.material=gfxFloorMat(gfxFloorMesh.userData.map,gfxFloorMesh.userData.lam);if(o.dispose)o.dispose()}
  gfxResize();gfxActors();gfxFlags(worldObjs);snow.geometry.setDrawRange(0,Math.floor(500*GFX.snow));
  scene.traverse(o=>{if(o.material)[].concat(o.material).forEach(x=>{x.needsUpdate=true})});
  $('fps').style.display=GFX.fps?'block':'none';
  try{localStorage.setItem('wrath.gfx',JSON.stringify(GFX))}catch(e){}gfxUI()}
function gfxPreset(n){Object.assign(GFX,GFX_P[n],{preset:n});gfxDyn=1;gfxApply()}
function gfxSet(k,v){GFX[k]=v;GFX.preset='custom';gfxApply()}
function gfxUI(){document.querySelectorAll('#gfxm [data-p]').forEach(b=>{b.classList.toggle('on',b.dataset.p===GFX.preset)});
  $('g_scale').value=Math.round(GFX.scale*100);$('g_scale_v').textContent=Math.round(GFX.scale*100)+'%';
  ['shadow','refl','post','snow','decor','lights'].forEach(k=>{$('g_'+k).value=String(GFX[k])});['blob','tone','dyn','fps'].forEach(k=>{$('g_'+k).checked=!!GFX[k]});
  $('ghint').textContent={ultra:'For phones and very weak devices: lowest resolution, no shadows.',low:'Fast: soft blob shadows under characters.',medium:'Balanced: real-time shadows and a light colour-grading shader.',high:'Best looks: soft shadows, live reflective floors, glow and cinematic shader.',custom:'Your own mix of the advanced settings.'}[GFX.preset]}
function openGfx(){$('gfxm').style.display='flex';gfxUI()}function closeGfx(){$('gfxm').style.display='none'}
document.querySelectorAll('#gfxm [data-p]').forEach(b=>{b.onclick=()=>{if(b.dataset.p==='custom'){GFX.preset='custom';gfxApply();$('gadv').open=true}else gfxPreset(b.dataset.p)}});
$('g_scale').oninput=e=>gfxSet('scale',e.target.value/100);
['shadow','refl','lights','post'].forEach(k=>{$('g_'+k).onchange=e=>gfxSet(k,+e.target.value)});['snow','decor'].forEach(k=>{$('g_'+k).onchange=e=>gfxSet(k,parseFloat(e.target.value))});
['blob','tone','dyn','fps'].forEach(k=>{$('g_'+k).onchange=e=>gfxSet(k,e.target.checked)});
$('gfxb').onclick=openGfx;$('pgfx').onclick=openGfx;$('gclose').onclick=closeGfx;
// ---------- reflection pass (mirror camera under the floor) and the final render ----------
function gfxReflect(){if(!GFX.refl||!gfxRT||!gfxFloorMesh||!gfxFloorMesh.visible||cut||paused)return;if(GFX.refl===1&&(gfxFrame++&1))return;
  const c=gfxRcam;c.fov=cam.fov;c.aspect=cam.aspect;c.near=cam.near;c.far=cam.far;c.updateProjectionMatrix();
  c.position.set(cam.position.x,-cam.position.y,cam.position.z);c.rotation.set(-cam.rotation.x,cam.rotation.y,-cam.rotation.z);
  const au=ren.shadowMap.autoUpdate;ren.shadowMap.autoUpdate=false;gfxFloorMesh.visible=false;
  ren.setRenderTarget(gfxRT);ren.render(scene,c);ren.setRenderTarget(null);gfxFloorMesh.visible=true;ren.shadowMap.autoUpdate=au}
function gfxRender(){gfxReflect();
  if(GFX.post>0&&gfxPostRT&&gfxPost){const u=gfxPost.uniforms;u.uTime.value=t%97;u.uGlow.value=GFX.post>1?1:0;u.uTone.value=GFX.tone?1:0;u.uVig.value=GFX.post>1?.4:.28;u.tDiffuse.value=gfxPostRT.texture;
    ren.setRenderTarget(gfxPostRT);ren.render(scene,cam);ren.setRenderTarget(null);ren.render(gfxPostScene,gfxPostCam)}
  else ren.render(scene,cam)}
// ---------- limbs: arms follow the legs, bodies bob and sway ----------
function limbTick(){
  const sy=(a,v)=>{const y=a.g.position.y;if(y<.02&&y>-.02)a.g.position.y=v};
  if(pl&&pl.arms&&pl.visible){const l=pl.legs,w=Math.sin(t*1.7)*.03;pl.arms[0].rotation.x=-l[0].rotation.x*1.1+w;pl.arms[1].rotation.x=-l[1].rotation.x*1.1-w}
  [jr,gd].forEach(a=>{if(a.g.visible){if(a.armL){a.armL.rotation.x=-a.legL.rotation.x*1.2;a.armR.rotation.x=-a.legR.rotation.x*1.2}sy(a,Math.abs(a.legL.rotation.x)*.1)}});
  if(tq.g.visible){sy(tq,Math.abs(tq.legL.rotation.x)*.12);tq.g.rotation.z=tq.legL.rotation.x*.06}
  if(dog.g.visible&&dog.legs[0]){const w=dog.legs[0].rotation.x;sy(dog,Math.abs(w)*.1);dog.g.rotation.z=w*.05}}
// ---------- graphics tick: shadow lights follow the camera, fps counter, automatic resolution ----------
let gfxN=0,gfxT=0,gfxW=2;
function gfxTick(dt){if(pl&&!pl.userData.blob)gfxActors();
  const on=GFX.shadow>0,out=phase===2,mode=on?(out?2:1):0;
  if(gfxSun&&mode!==gfxMode){gfxMode=mode;gfxSun.visible=gfxSun.castShadow=mode===2;gfxSpot.visible=gfxSpot.castShadow=mode===1}
  if(gfxSun&&mode===2){const ts=60/gfxSun.shadow.mapSize.x,cx=cam.position.x,cz=cam.position.z,a=cx*gfxRg.x+cz*gfxRg.z,b=cx*gfxUp.x+cz*gfxUp.z,da=Math.round(a/ts)*ts-a,db=Math.round(b/ts)*ts-b,x=cx+gfxRg.x*da+gfxUp.x*db,z=cz+gfxRg.z*da+gfxUp.z*db;
    gfxSun.position.set(x+gfxOff.x,gfxOff.y,z+gfxOff.z);gfxSun.target.position.set(x,0,z);gfxSun.target.updateMatrixWorld()}
  else if(gfxSpot&&mode===1){cam.getWorldDirection(gfxV);gfxSpot.position.copy(cam.position);gfxSpot.target.position.copy(cam.position).addScaledVector(gfxV,8);gfxSpot.target.updateMatrixWorld()}
  gfxN++;gfxT+=dt;if(gfxT>=.5){const f=gfxN/gfxT;gfxN=0;gfxT=0;if(GFX.fps)$('fps').textContent=Math.round(f)+' FPS';
    if(GFX.dyn&&!paused&&!document.hidden){if(gfxW>0)gfxW-=.5;else if(f<26&&gfxDyn>.55){gfxDyn=Math.max(.55,gfxDyn-.1);gfxScale();gfxW=2}else if(f>56&&gfxDyn<1){gfxDyn=Math.min(1,gfxDyn+.05);gfxScale();gfxW=2}}}}
