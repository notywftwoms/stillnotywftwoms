// ---------- loop ----------
let nextFrameTime=0,lastLoopTime=0,lastProbeTime=0,fpsSmooth=60,fpsUiTimer=0,frameCount=0;

function updateShaderTimes(timeSec){
  rtUniforms.uTime.value=timeSec;
  scene.traverse(obj=>{
    if(obj.isMesh&&obj.material){
      const mats=Array.isArray(obj.material)?obj.material:[obj.material];
      for(let i=0;i<mats.length;i++){
        if(mats[i].userData&&mats[i].userData.shader&&mats[i].userData.shader.uniforms.uShaderTime){
          mats[i].userData.shader.uniforms.uShaderTime.value=timeSec;
        }
      }
    }
  });
}

const _lblLayer=new THREE.Layers();
_lblLayer.set(1);
const _lblPos=new THREE.Vector3();
const _lblView=new THREE.Vector3();
const _lblScale=new THREE.Vector3();
const _lblCvs=(()=>{
  const c=document.createElement('canvas');
  c.id='lbl2d';
  c.style.cssText='position:absolute;inset:0;width:100%;height:100%;pointer-events:none';
  const hud=$('hud');
  if(hud)hud.insertBefore(c,hud.firstChild);
  return c;
})();
const _lblCtx=_lblCvs?_lblCvs.getContext('2d'):null;

function drawLabels2D(){
  if(!_lblCvs||!_lblCtx)return;
  const dpr=Math.min(devicePixelRatio||1,2);
  const cw=Math.max(1,Math.round(innerWidth*dpr));
  const ch=Math.max(1,Math.round(innerHeight*dpr));
  if(_lblCvs.width!==cw||_lblCvs.height!==ch){_lblCvs.width=cw;_lblCvs.height=ch}
  _lblCtx.setTransform(dpr,0,0,dpr,0,0);
  _lblCtx.clearRect(0,0,innerWidth,innerHeight);
  if(menu)return;

  const tanHalf=Math.tan((cam.fov*Math.PI/180)*0.5);
  scene.updateMatrixWorld();
  cam.updateMatrixWorld();
  cam.matrixWorldInverse.copy(cam.matrixWorld).invert();

  scene.traverse(obj=>{
    if(!obj.isSprite||!obj.layers.test(_lblLayer))return;
    for(let p=obj;p;p=p.parent)if(!p.visible)return;
    const img=obj.material&&obj.material.map&&obj.material.map.image;
    if(!img)return;

    obj.getWorldPosition(_lblPos);
    if(!los(cam.position.x,cam.position.z,_lblPos.x,_lblPos.z))return;

    _lblView.copy(_lblPos).applyMatrix4(cam.matrixWorldInverse);
    const vz=-_lblView.z;
    if(vz<=cam.near||vz>=cam.far)return;

    _lblPos.project(cam);
    if(_lblPos.z<-1||_lblPos.z>1)return;

    obj.getWorldScale(_lblScale);
    const pxPerUnit=innerHeight/(2*vz*tanHalf);
    const w=_lblScale.x*pxPerUnit;
    const h=_lblScale.y*pxPerUnit;
    const sx=(_lblPos.x*0.5+0.5)*innerWidth;
    const sy=(-_lblPos.y*0.5+0.5)*innerHeight;
    if(sx+w*0.5<0||sx-w*0.5>innerWidth||sy+h*0.5<0||sy-h*0.5>innerHeight)return;

    _lblCtx.drawImage(img,sx-w*0.5,sy-h*0.5,w,h);
  });
}

function renderScene(nowMs){
  cam.layers.set(0);
  cam.updateMatrixWorld();
  cam.updateProjectionMatrix();

  // Amortize CubeCamera environment probe updates to avoid alternating-frame GPU spikes
  const probeCadence=menu?Math.max(8,gfx.probeInterval*4):Math.max(4,gfx.probeInterval*3);
  const probeMinMs=menu?400:250;
  if(rtEnabled&&frameCount>0&&(frameCount%probeCadence===0)&&(nowMs-lastProbeTime>=probeMinMs)){
    lastProbeTime=nowMs;
    cubeCam.position.copy(cam.position);
    const wasBag=bagG.visible;
    if(bagK<0.05)bagG.visible=false;
    cubeCam.update(ren,scene);
    bagG.visible=wasBag;
  }
  frameCount++;

  if(rtEnabled){
    rtUniforms.uProj.value.copy(cam.projectionMatrix);
    rtUniforms.uInvProj.value.copy(cam.projectionMatrixInverse);
    rtUniforms.uInvView.value.copy(cam.matrixWorld);
    rtUniforms.uCamPos.value.copy(cam.position);
    rtUniforms.uNear.value=cam.near;
    rtUniforms.uFar.value=cam.far;

    ren.setRenderTarget(sceneRT);
    ren.clear();
    ren.render(scene,cam);

    ren.setRenderTarget(null);
    ren.render(rtScene,rtCam);
  }else{
    ren.setRenderTarget(null);
    ren.render(scene,cam);
  }
  drawLabels2D();
}

function stepSim(dt){
  t+=dt;
  xmasTick(dt);
  if(fin){(fin.ch2?updEnd2:updEnd)(dt);return}
  if(intro){updIntro(dt);return}
  if(cut){updCut(dt);return}
  if(playing){
    if(air)updAir(dt);
    else{
      if(!paused)movePlayer(dt);
      if(phase===3)schoolTick(dt);
      if(phase===3&&lvl===2)camsTick(dt);
      const hostSim=typeof MP==='undefined'||!MP.active||MP.role==='host';
      const d=!hostSim?((phase===3&&tq.fl!==pf)?1e9:Math.hypot(P.x-tq.x,P.z-tq.z)):((phase===2?updTQS:updTQ)(dt));if(!playing)return;
      const d2=!hostSim?((phase>0&&!(phase===3&&dog.fl!==pf))?Math.hypot(P.x-dog.x,P.z-dog.z):1e9):(phase>0?updDog(dt):1e9);if(!playing)return;
      const d3=phase===2&&gld?updWifeG(dt):1e9;if(!playing)return;
      if(phase===2)streetTick(dt,Math.min(d,d3));
      const dw=phase===3&&tq.fl!==pf?1e9:d,dd=phase===3&&dog.fl!==pf?1e9:d2;
      updDetector(Math.min(dw,d3),dt);if(phase>0)updDogPing(dd,dt);updItems(dt);
      if(msgT>0){msgT-=dt;if(msgT<=0)$('msg').style.opacity=0}
    }
  }else{cam.position.set(30+Math.cos(t*.2)*18,9,30+Math.sin(t*.2)*18);cam.lookAt(30,1,30)}
}

function loop(now){
  requestAnimationFrame(loop);

  // Phase-locked frame limiter to prevent vsync drift / 14 FPS ministutters
  if(gfx.fpsLimit>0){
    const minInterval=1000/gfx.fpsLimit;
    const tol=Math.min(4.5,minInterval*0.35);
    if(nextFrameTime===0)nextFrameTime=now;
    if(now<nextFrameTime-tol)return;
    nextFrameTime+=minInterval;
    if(now-nextFrameTime>minInterval)nextFrameTime=now+minInterval;
  }else{
    nextFrameTime=0;
  }

  const rawDelta=lastLoopTime?(now-lastLoopTime)/1000:0.016;
  lastLoopTime=now;

  if(rawDelta>0&&rawDelta<1){
    const instFps=1/rawDelta;
    fpsSmooth=fpsSmooth*0.88+instFps*0.12;
  }
  const gfxOpen=$('gfxm').style.display==='flex';
  const mpOpen=$('mp').style.display==='flex';
  if(gfxOpen||mpOpen||gfx.debugMode){
    fpsUiTimer+=rawDelta;
    if(fpsUiTimer>=0.2){
      fpsUiTimer=0;
      if(gfxOpen){
        const el=$('fps-live');
        if(el)el.textContent=Math.round(fpsSmooth)+' FPS';
      }
      if(mpOpen&&$('mpturnbox')&&$('mpturnbox').open)updateNetUI();
      if(gfx.debugMode)updateDebugUI(now);
    }
  }

  lockHint();
  mpTick(now);
  const frameDt=Math.min(0.25,Math.max(0.0001,rawDelta));
  mpInterpolate(frameDt);
  if(paused&&!(typeof MP!=='undefined'&&MP.active)){renderScene(now);return}

  // Substep physics/AI in <= 1/60s slices so low FPS caps (e.g. 15 FPS) run at full real-time speed without judder
  const subSteps=Math.max(1,Math.ceil(frameDt/(1/60)));
  const subDt=frameDt/subSteps;
  for(let s=0;s<subSteps;s++){
    stepSim(subDt);
  }
  updateShaderTimes(t);
  renderScene(now);
}
_dbgReady=true;syncGfxUI();requestAnimationFrame(loop);showMenu();
