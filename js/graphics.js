// ---------- Hybrid Screen-Space Ray-Tracing & Stochastic Path-Tracing Shader ----------
let rtEnabled=gfx.rtEnabled;
function makeSceneRT(w,h){
  const sw=Math.max(1,Math.min(Math.round(w),HW_MAX_TEX,HW_MAX_RB));
  const sh=Math.max(1,Math.min(Math.round(h),HW_MAX_TEX,HW_MAX_RB));
  const dt=new THREE.DepthTexture(sw,sh);
  dt.type=THREE.UnsignedIntType;
  dt.format=THREE.DepthFormat;
  return new THREE.WebGLRenderTarget(sw,sh,{
    minFilter:THREE.LinearFilter,
    magFilter:THREE.LinearFilter,
    format:THREE.RGBAFormat,
    encoding:THREE.sRGBEncoding,
    depthBuffer:true,
    depthTexture:dt
  });
}
let rtW=Math.max(1,Math.floor(innerWidth*ren.getPixelRatio()));
let rtH=Math.max(1,Math.floor(innerHeight*ren.getPixelRatio()));
let sceneRT=makeSceneRT(rtW,rtH);

const rtUniforms={
  tColor:{value:sceneRT.texture},
  tDepth:{value:sceneRT.depthTexture},
  tEnv:{value:cubeRT.texture},
  uProj:{value:new THREE.Matrix4()},
  uInvProj:{value:new THREE.Matrix4()},
  uInvView:{value:new THREE.Matrix4()},
  uCamPos:{value:new THREE.Vector3()},
  uRes:{value:new THREE.Vector2(rtW,rtH)},
  uTime:{value:0},
  uNear:{value:cam.near},
  uFar:{value:cam.far},
  uFloorReflect:{value:0.68},
  uFogColor:{value:new THREE.Color(0x120a1a)},
  uFogDensity:{value:0.065},
  uRTEnabled:{value:gfx.rtEnabled?1.0:0.0},
  uRaySteps:{value:gfx.raySteps},
  uSSAOSamples:{value:gfx.ssaoSamples},
  uPathTracing:{value:gfx.pathTracing?1.0:0.0},
  uBloomEnabled:{value:gfx.bloom?1.0:0.0}
};

const rtShaderMat=new THREE.ShaderMaterial({
  uniforms:rtUniforms,
  depthTest:false,
  depthWrite:false,
  vertexShader:`
    varying vec2 vUv;
    void main(){
      vUv=uv;
      gl_Position=vec4(position.xy,0.0,1.0);
    }
  `,
  fragmentShader:`
    precision highp float;
    varying vec2 vUv;
    uniform sampler2D tColor;
    uniform sampler2D tDepth;
    uniform samplerCube tEnv;
    uniform mat4 uProj;
    uniform mat4 uInvProj;
    uniform mat4 uInvView;
    uniform vec3 uCamPos;
    uniform vec2 uRes;
    uniform float uTime;
    uniform float uNear;
    uniform float uFar;
    uniform float uFloorReflect;
    uniform vec3 uFogColor;
    uniform float uFogDensity;
    uniform float uRTEnabled;
    uniform int uRaySteps;
    uniform int uSSAOSamples;
    uniform float uPathTracing;
    uniform float uBloomEnabled;

    vec3 getViewPos(vec2 uv, float d){
      vec4 clip=vec4(uv*2.0-1.0, d*2.0-1.0, 1.0);
      vec4 vp=uInvProj*clip;
      return vp.xyz/max(vp.w, 1e-5);
    }

    vec3 projectToScreen(vec3 vp){
      vec4 cp=uProj*vec4(vp,1.0);
      cp.xyz/=max(cp.w, 1e-5);
      return vec3(cp.xy*0.5+0.5, cp.z*0.5+0.5);
    }

    float hash12(vec2 p){
      vec3 p3=fract(vec3(p.xyx)*0.1031);
      p3+=dot(p3,p3.yzx+33.33);
      return fract((p3.x+p3.y)*p3.z);
    }

    vec2 hash22(vec2 p){
      vec3 p3=fract(vec3(p.xyx)*vec3(0.1031,0.1030,0.0973));
      p3+=dot(p3,p3.yzx+33.33);
      return fract((p3.xx+p3.yz)*p3.zy);
    }

    vec3 fresnelSchlick(float cosTheta, vec3 F0){
      return F0 + (1.0 - F0) * pow(clamp(1.0 - cosTheta, 0.0, 1.0), 5.0);
    }

    // Ray-marched Screen-Space Ambient Occlusion (SSAO)
    float computeSSAO(vec2 uv, vec3 vp, vec3 vn, float depthEdge){
      if(uSSAOSamples <= 0) return 1.0;
      float occ=0.0;
      float jitter=hash12(uv*uRes + fract(uTime)*60.0);
      vec3 t=normalize(abs(vn.y)<0.9 ? cross(vn,vec3(0.0,1.0,0.0)) : cross(vn,vec3(1.0,0.0,0.0)));
      vec3 b=cross(vn,t);
      float viewDist=abs(vp.z);
      float minBias=0.04 + 0.009 * viewDist;
      float maxBias=0.95 + 0.022 * viewDist;
      const int MAX_SSAO=512;
      for(int i=0;i<MAX_SSAO;i++){
        if(i >= uSSAOSamples) break;
        float fi=float(i);
        float ang=fi*2.39996 + jitter*6.2831;
        float rad=0.18 + 0.55*(fi+jitter)/float(uSSAOSamples);
        vec3 dir=normalize(t*cos(ang)*0.65 + b*sin(ang)*0.65 + vn*(0.35 + 0.55*(fi/float(uSSAOSamples))));
        vec3 sp=vp + dir*rad;
        vec3 suv=projectToScreen(sp);
        if(suv.x>0.002 && suv.x<0.998 && suv.y>0.002 && suv.y<0.998){
          float sd=texture2D(tDepth, suv.xy).r;
          if(sd<0.9995){
            vec3 svp=getViewPos(suv.xy, sd);
            float dz=svp.z - sp.z;
            float rangeCheck=smoothstep(0.0, 1.0, 0.85 / max(abs(vp.z - svp.z), 0.06));
            float wIn=smoothstep(minBias, minBias * 2.2, dz);
            float wOut=1.0 - smoothstep(maxBias * 0.65, maxBias, dz);
            occ += rangeCheck * wIn * wOut;
          }
        }
      }
      float ao=clamp(1.0 - (occ / float(uSSAOSamples)) * 0.68, 0.32, 1.0);
      return mix(1.0, ao, 1.0 - depthEdge * 0.85);
    }

    // True 3D Screen-Space Ray Marching + Binary Refinement
    vec4 traceReflectionRay(vec3 origVS, vec3 reflDirVS, vec3 worldPos, vec3 worldN, float roughness){
      float jitter=hash12(vUv*uRes + fract(uTime*1.37)*100.0);
      float maxDist=18.0;
      int steps=max(uRaySteps, 1);
      float stepLen=maxDist / float(steps);
      vec3 rayPos=origVS + reflDirVS*(0.10 + jitter*0.14);
      vec3 hitUV=vec3(-1.0);
      bool hit=false;
      float prevDiff=-1.0;

      const int MAX_STEPS=2048;
      for(int i=0;i<MAX_STEPS;i++){
        if(i >= steps) break;
        rayPos += reflDirVS * stepLen;
        vec3 sp=projectToScreen(rayPos);
        if(sp.x<0.001 || sp.x>0.999 || sp.y<0.001 || sp.y>0.999 || sp.z<0.0 || sp.z>1.0) break;
        float sceneD=texture2D(tDepth, sp.xy).r;
        if(sceneD<0.9995){
          vec3 sceneVP=getViewPos(sp.xy, sceneD);
          float depthDiff=sceneVP.z - rayPos.z;
          float thickness=max(0.32, stepLen * 1.35);
          if(depthDiff > 0.025 && depthDiff < thickness && prevDiff <= 0.06){
            vec3 lo=rayPos - reflDirVS * stepLen;
            vec3 hi=rayPos;
            for(int j=0;j<5;j++){
              vec3 mid=0.5*(lo+hi);
              vec3 msp=projectToScreen(mid);
              float md=texture2D(tDepth, msp.xy).r;
              vec3 mvp=getViewPos(msp.xy, md);
              if(mvp.z - mid.z > 0.0) hi=mid;
              else lo=mid;
            }
            hitUV=projectToScreen(0.5*(lo+hi));
            hit=true;
            break;
          }
          prevDiff=depthDiff;
        }else{
          prevDiff=-1.0;
        }
        stepLen *= 1.035;
      }

      vec3 worldV=normalize(worldPos - uCamPos);
      vec3 worldR=reflect(worldV, worldN);
      vec3 envCol=textureCube(tEnv, worldR).rgb;

      if(hit){
        vec2 texel=1.0 / uRes;
        float spread=roughness * 4.5;
        vec3 ssrCol=texture2D(tColor, hitUV.xy).rgb * 0.4;
        ssrCol += texture2D(tColor, clamp(hitUV.xy + vec2(spread, spread)*texel, 0.002, 0.998)).rgb * 0.15;
        ssrCol += texture2D(tColor, clamp(hitUV.xy + vec2(-spread, spread)*texel, 0.002, 0.998)).rgb * 0.15;
        ssrCol += texture2D(tColor, clamp(hitUV.xy + vec2(spread, -spread)*texel, 0.002, 0.998)).rgb * 0.15;
        ssrCol += texture2D(tColor, clamp(hitUV.xy + vec2(-spread, -spread)*texel, 0.002, 0.998)).rgb * 0.15;

        vec2 edge=smoothstep(vec2(0.0), vec2(0.08), hitUV.xy) * (1.0 - smoothstep(vec2(0.92), vec2(1.0), hitUV.xy));
        float edgeFade=edge.x * edge.y;
        float distFade=1.0 - smoothstep(6.0, maxDist, length(rayPos - origVS));
        float blend=clamp(edgeFade * distFade, 0.0, 1.0);
        return vec4(mix(envCol, ssrCol, blend), 1.0);
      }
      return vec4(envCol, 0.65);
    }

    // Stochastic Multi-Bounce Cosine-Weighted Path Traced Global Illumination
    vec3 tracePathGI(vec2 uv, vec3 vp, vec3 vn, vec3 wn){
      vec3 t=normalize(abs(vn.y)<0.9 ? cross(vn,vec3(0.0,1.0,0.0)) : cross(vn,vec3(1.0,0.0,0.0)));
      vec3 b=cross(vn,t);
      vec3 accumGI=vec3(0.0);
      const int GI_RAYS=4;
      for(int r=0;r<GI_RAYS;r++){
        vec2 rnd=hash22(uv*uRes + vec2(float(r)*19.31, fract(uTime*1.73)*113.0));
        float phi=6.2831853 * rnd.x;
        float cosTheta=sqrt(1.0 - rnd.y);
        float sinTheta=sqrt(rnd.y);
        vec3 dirVS=normalize(t*(cos(phi)*sinTheta) + b*(sin(phi)*sinTheta) + vn*cosTheta);
        vec3 rayP=vp + dirVS*0.14;
        float stepL=0.45;
        bool hitGI=false;
        vec3 bounceRadiance=vec3(0.0);

        for(int s=0;s<10;s++){
          rayP += dirVS * stepL;
          vec3 sp=projectToScreen(rayP);
          if(sp.x<0.002 || sp.x>0.998 || sp.y<0.002 || sp.y>0.998 || sp.z<0.0 || sp.z>1.0) break;
          float sd=texture2D(tDepth, sp.xy).r;
          if(sd<0.9995){
            vec3 svp=getViewPos(sp.xy, sd);
            float dz=svp.z - rayP.z;
            if(dz > 0.02 && dz < 1.15){
              vec3 hitCol=texture2D(tColor, sp.xy).rgb;
              // Secondary bounce contribution from environment irradiance
              vec3 worldDir=normalize((uInvView * vec4(dirVS, 0.0)).xyz);
              vec3 secondBounce=textureCube(tEnv, worldDir).rgb * 0.38;
              float falloff=1.0 / (1.0 + 0.14 * dot(svp - vp, svp - vp));
              bounceRadiance=(hitCol + secondBounce * hitCol) * falloff;
              hitGI=true;
              break;
            }
          }
          stepL *= 1.16;
        }
        if(!hitGI){
          vec3 worldDir=normalize((uInvView * vec4(dirVS, 0.0)).xyz);
          bounceRadiance=textureCube(tEnv, worldDir).rgb * 0.45;
        }
        accumGI += bounceRadiance;
      }
      return accumGI / float(GI_RAYS);
    }

    void main(){
      vec4 baseSample=texture2D(tColor, vUv);
      vec3 col=baseSample.rgb;
      if(uRTEnabled < 0.5){
        gl_FragColor=vec4(col, 1.0);
        return;
      }

      float depth=texture2D(tDepth, vUv).r;
      vec2 texel=1.0 / uRes;

      vec3 bloom=vec3(0.0);
      if(uBloomEnabled > 0.5){
        vec2 bOff[9];
        bOff[0]=vec2(0.0,0.0);
        bOff[1]=vec2(1.0,0.0); bOff[2]=vec2(-1.0,0.0);
        bOff[3]=vec2(0.0,1.0); bOff[4]=vec2(0.0,-1.0);
        bOff[5]=vec2(1.0,1.0); bOff[6]=vec2(-1.0,1.0);
        bOff[7]=vec2(1.0,-1.0); bOff[8]=vec2(-1.0,-1.0);
        float bW[9];
        bW[0]=0.25;
        bW[1]=0.125; bW[2]=0.125; bW[3]=0.125; bW[4]=0.125;
        bW[5]=0.0625; bW[6]=0.0625; bW[7]=0.0625; bW[8]=0.0625;
        for(int i=0;i<9;i++){
          vec3 sc=texture2D(tColor, clamp(vUv + bOff[i] * texel * 1.5, 0.001, 0.999)).rgb;
          float lum=dot(sc, vec3(0.2126, 0.7152, 0.0722));
          float knee=smoothstep(1.02, 1.35, lum);
          bloom += min(max(sc - 0.96, vec3(0.0)), vec3(0.45)) * knee * bW[i];
        }
      }

      if(depth < 0.9995){
        vec3 vp=getViewPos(vUv, depth);
        float dR=texture2D(tDepth, clamp(vUv + vec2(texel.x, 0.0), 0.001, 0.999)).r;
        float dL=texture2D(tDepth, clamp(vUv - vec2(texel.x, 0.0), 0.001, 0.999)).r;
        float dU=texture2D(tDepth, clamp(vUv + vec2(0.0, texel.y), 0.001, 0.999)).r;
        float dD=texture2D(tDepth, clamp(vUv - vec2(0.0, texel.y), 0.001, 0.999)).r;
        bool skyNeighbor=(dR >= 0.9995 || dL >= 0.9995 || dU >= 0.9995 || dD >= 0.9995);

        vec3 vpR=getViewPos(vUv + vec2(texel.x, 0.0), min(dR, 0.9994));
        vec3 vpL=getViewPos(vUv - vec2(texel.x, 0.0), min(dL, 0.9994));
        vec3 vpU=getViewPos(vUv + vec2(0.0, texel.y), min(dU, 0.9994));
        vec3 vpD=getViewPos(vUv - vec2(0.0, texel.y), min(dD, 0.9994));

        vec3 dx=(abs(vpR.z - vp.z) < abs(vp.z - vpL.z)) ? (vpR - vp) : (vp - vpL);
        vec3 dy=(abs(vpU.z - vp.z) < abs(vp.z - vpD.z)) ? (vpU - vp) : (vp - vpD);
        vec3 nCross=cross(dx, dy);
        float nLen=length(nCross);
        vec3 vn=nLen > 1e-6 ? (nCross / nLen) : vec3(0.0, 0.0, 1.0);
        if(dot(vn, -vp) < 0.0) vn = -vn;

        vec4 wp4=uInvView * vec4(vp, 1.0);
        vec3 wp=wp4.xyz;
        vec3 wnRaw=(uInvView * vec4(vn, 0.0)).xyz;
        float wnLen=length(wnRaw);
        vec3 wn=wnLen > 1e-6 ? (wnRaw / wnLen) : vec3(0.0, 1.0, 0.0);

        float depthEdge=skyNeighbor ? 1.0 : smoothstep(0.12, 0.34, max(abs(dx.z), abs(dy.z)));
        float ao=computeSSAO(vUv, vp, vn, depthEdge);
        col *= ao;

        // Multi-bounce Path-Traced Global Illumination
        if(uPathTracing > 0.5 && !skyNeighbor){
          vec3 gi=min(tracePathGI(vUv, vp, vn, wn), vec3(0.85));
          float distAttenGI=exp(-uFogDensity * uFogDensity * vp.z * vp.z * 0.75);
          col += gi * (0.24 + 0.18 * col) * distAttenGI;
        }
        float isFloor=smoothstep(0.65, 0.95, wn.y) * (1.0 - smoothstep(0.18, 0.55, abs(wp.y)));
        float isWall=1.0 - abs(wn.y);
        float tileNoise=sin(wp.x*1.57)*cos(wp.z*1.57)*0.5 + 0.5;
        float reflMask=clamp((isFloor * uFloorReflect * (0.75 + 0.25*tileNoise) + isWall * 0.10) * (1.0 - depthEdge), 0.0, 0.72);
        float roughness=mix(0.38, 0.22, isFloor);

        if(reflMask > 0.03){
          vec3 viewDirVS=normalize(-vp);
          vec3 reflDirVS=reflect(-viewDirVS, vn);
          vec4 traced=traceReflectionRay(vp, reflDirVS, wp, wn, roughness);
          vec3 safeRefl=min(traced.rgb, vec3(0.95));
          float NdotV=clamp(dot(vn, viewDirVS), 0.0, 1.0);
          vec3 F=fresnelSchlick(NdotV, vec3(0.045));
          float distAtten=exp(-uFogDensity * uFogDensity * vp.z * vp.z * 0.85);
          float reflStrength=clamp((F.r * 1.9 + 0.12) * reflMask * distAtten, 0.0, 0.48);
          col=mix(col, safeRefl, reflStrength);
        }
      }

      col += bloom * 0.45;
      gl_FragColor=vec4(col, 1.0);
    }
  `
});

const rtScene=new THREE.Scene();
const rtCam=new THREE.OrthographicCamera(-1,1,1,-1,0,1);
rtScene.add(new THREE.Mesh(new THREE.PlaneGeometry(2,2),rtShaderMat));

function rebuildCubeProbe(sz){
  if(activeProbeSize===sz)return;
  activeProbeSize=sz;
  const oldRT=cubeRT;
  scene.remove(cubeCam);
  cubeRT=makeCubeRT(sz);
  cubeCam=new THREE.CubeCamera(0.25,110,cubeRT);
  scene.add(cubeCam);
  scene.environment=cubeRT.texture;
  rtUniforms.tEnv.value=cubeRT.texture;
  scene.traverse(obj=>{
    if(obj.isMesh&&obj.material){
      const mats=Array.isArray(obj.material)?obj.material:[obj.material];
      for(let i=0;i<mats.length;i++){
        if(mats[i].envMap){mats[i].envMap=cubeRT.texture;mats[i].needsUpdate=true}
      }
    }
  });
  oldRT.dispose();
}

function applyShadowQuality(sz){
  const en=sz>0;
  const wasEn=ren.shadowMap.enabled;
  ren.shadowMap.enabled=en;
  if(en!==wasEn)ren.shadowMap.needsUpdate=true;
  scene.traverse(obj=>{
    if(obj.isLight&&obj.shadow){
      const allow=!!(obj.isSpotLight||obj.userData.allowShadow);
      obj.castShadow=en&&allow;
      if(en&&allow){
        const rawLsz=obj.isSpotLight?sz:Math.max(1,Math.round(sz/2));
        const lsz=Math.max(1,Math.min(rawLsz,HW_MAX_TEX,HW_MAX_RB));
        if(obj.shadow.mapSize.x!==lsz){
          obj.shadow.mapSize.set(lsz,lsz);
          if(obj.shadow.map){obj.shadow.map.dispose();obj.shadow.map=null}
        }
      }
    }
  });
}

function resizeAll(){
  const pr=computePixelRatio();
  ren.setPixelRatio(pr);
  ren.setSize(innerWidth,innerHeight);
  cam.aspect=innerWidth/innerHeight;
  cam.updateProjectionMatrix();
  rtW=Math.max(1,Math.floor(innerWidth*pr));
  rtH=Math.max(1,Math.floor(innerHeight*pr));
  sceneRT.dispose();
  sceneRT=makeSceneRT(rtW,rtH);
  rtUniforms.tColor.value=sceneRT.texture;
  rtUniforms.tDepth.value=sceneRT.depthTexture;
  rtUniforms.uRes.value.set(rtW,rtH);
}
addEventListener('resize',resizeAll);

// ---------- Graphics Settings UI Sync & Handlers ----------
function detectGfxPreset(){
  for(const [k,p] of Object.entries(GFX_PRESETS)){
    if(gfx.raySteps===p.raySteps&&gfx.ssaoSamples===p.ssaoSamples&&gfx.probeSize===p.probeSize&&gfx.shadowSize===p.shadowSize&&gfx.bloom===p.bloom&&Math.abs(gfx.resScale-p.resScale)<1e-4)return k;
  }
  return 'custom';
}

function syncSelectAndNum(selId,numId,val){
  const sel=$(selId),num=$(numId);
  if(sel){
    const hasOpt=Array.from(sel.options).some(o=>o.value!=='custom'&&Math.abs(Number(o.value)-val)<1e-4);
    sel.value=hasOpt?String(Array.from(sel.options).find(o=>o.value!=='custom'&&Math.abs(Number(o.value)-val)<1e-4).value):'custom';
  }
  if(num&&document.activeElement!==num){
    num.value=String(val);
  }
}

let _dbgReady=false;
function toggleDebug(){
  gfx.debugMode=!gfx.debugMode;
  saveGfx();
  syncGfxUI();
  if(_dbgReady)updateDebugUI(performance.now());
  say(gfx.debugMode?'Debug Mode: ON':'Debug Mode: OFF','#5ef0ff',1.8);
}

function setNetCompressed(on,fromUser){
  const prev=gfx.netCompressed;
  gfx.netCompressed=!!on;
  saveGfx();
  syncGfxUI();
  if(fromUser&&!gfx.netCompressed){
    const warnEl=$('net-format-warn');
    if(warnEl){warnEl.classList.remove('net-warn-pulse');void warnEl.offsetWidth;warnEl.classList.add('net-warn-pulse');}
    say('⚠ Warning: Compact Packet Format OFF — using larger JSON packets!','#ff8a1f',4);
  }else if(fromUser&&gfx.netCompressed&&!prev){
    say('Compact Packet Format: ON (binary packets)','#9dff4a',2);
  }
}

function updateNetUI(){
  if(!_dbgReady)return;
  const r=mpGetRates();
  const s=MP.stats;
  const pingEl=$('net-stat-ping'),upEl=$('net-stat-up'),dnEl=$('net-stat-down');
  const saveEl=$('net-stat-save'),pktEl=$('net-stat-pkt'),fmtEl=$('net-stat-fmt');
  if(pingEl)pingEl.textContent=MP.active?(MP.pingMs!=null?Math.round(MP.pingMs)+' ms':'…'):'--';
  if(upEl)upEl.textContent=r.upKB.toFixed(2)+' KB/s';
  if(dnEl)dnEl.textContent=r.downKB.toFixed(2)+' KB/s';
  if(saveEl){
    if(s.txJsonEquiv>0){
      const pct=(1-s.txBytes/s.txJsonEquiv)*100;
      saveEl.textContent=(pct>=0?pct.toFixed(1)+'%':'+'+(-pct).toFixed(1)+'%');
    }else saveEl.textContent='--';
  }
  if(pktEl)pktEl.textContent=s.lastTxBytes>0?(s.lastTxBytes+' B / '+s.lastTxJson+' B'):'--';
  if(fmtEl)fmtEl.textContent=s.txPackets>0?s.lastTxFormat.toUpperCase():(gfx.netCompressed?'BIN':'JSON');
}

function updateDebugUI(now){
  const dbg=$('dbg');
  if(!dbg)return;
  if(!gfx.debugMode){dbg.style.display='none';return}
  dbg.style.display='block';
  if(!_dbgReady)return;
  const miniOn=$('mini')&&$('mini').style.display==='block';
  const skipOn=$('skip')&&$('skip').style.display==='block';
  dbg.classList.toggle('below-mini',!!miniOn);
  dbg.classList.toggle('below-skip',!miniOn&&!!skipOn);

  const inWorld=playing&&!intro&&!cut&&!fin;
  const px=inWorld?P.x:cam.position.x;
  const py=inWorld?(air?alt:0):cam.position.y;
  const pz=inWorld?P.z:cam.position.z;
  const flTag=(inWorld&&phase===3)?' ('+(pf?(lvl===2?'5F':'2F'):(lvl===2?'4F':'1F'))+')':'';
  const r=mpGetRates(now);
  const pingTxt=MP.active?(MP.pingMs!=null?Math.round(MP.pingMs)+' ms':'measuring'):'--';
  const s=MP.stats;
  const pctTxt=s.txJsonEquiv>0?' ('+Math.round((1-s.txBytes/s.txJsonEquiv)*100)+'% saved)':'';
  const fmtTxt=(gfx.netCompressed?'BIN':'JSON ⚠')+pctTxt;

  dbg.innerHTML=
    '<div class="dbg-hd">DEBUG</div>'+
    '<div class="dbg-row"><span class="dbg-k">FPS</span><span class="dbg-v">'+Math.round(fpsSmooth)+'</span></div>'+
    '<div class="dbg-row"><span class="dbg-k">POS</span><span class="dbg-v">'+px.toFixed(1)+', '+py.toFixed(1)+', '+pz.toFixed(1)+flTag+'</span></div>'+
    '<div class="dbg-row"><span class="dbg-k">PING</span><span class="dbg-v">'+pingTxt+'</span></div>'+
    '<div class="dbg-row"><span class="dbg-k">UP</span><span class="dbg-v">'+r.upKB.toFixed(2)+' KB/s</span></div>'+
    '<div class="dbg-row"><span class="dbg-k">DOWN</span><span class="dbg-v">'+r.downKB.toFixed(2)+' KB/s</span></div>'+
    '<div class="dbg-row"><span class="dbg-k">NET</span><span class="dbg-v'+(gfx.netCompressed?'':' warn')+'">'+fmtTxt+'</span></div>';
}

function syncGfxUI(){
  const rtBtn=$('rt-toggle');
  if(rtBtn){rtBtn.textContent=gfx.rtEnabled?'ON':'OFF';rtBtn.classList.toggle('on',gfx.rtEnabled)}
  const dbgBtn=$('dbg-toggle');
  if(dbgBtn){dbgBtn.textContent=gfx.debugMode?'ON':'OFF';dbgBtn.classList.toggle('on',gfx.debugMode)}
  const dbgEl=$('dbg');
  if(dbgEl)dbgEl.style.display=gfx.debugMode?'block':'none';
  const nfBtn=$('net-format-toggle');
  if(nfBtn){
    nfBtn.textContent=gfx.netCompressed?'ON':'OFF';
    nfBtn.classList.toggle('on',gfx.netCompressed);
    nfBtn.classList.toggle('warn-off',!gfx.netCompressed);
  }
  const warnEl=$('net-format-warn');
  if(warnEl)warnEl.style.display=gfx.netCompressed?'none':'flex';
  if(_dbgReady){updateNetUI();updateDebugUI(performance.now())}

  const ptBtn=$('pt-toggle');
  if(ptBtn){ptBtn.textContent=gfx.pathTracing?'ON':'OFF';ptBtn.classList.toggle('on',gfx.pathTracing)}
  const ptRow=$('pt-row');
  if(ptRow)ptRow.classList.toggle('gfx-dim',!gfx.rtEnabled);

  ['low','medium','max'].forEach(k=>{
    const b=$('gp-'+k);
    if(b)b.classList.toggle('active',gfx.preset===k);
    const ab=$('adv-gp-'+k);
    if(ab)ab.classList.toggle('active',gfx.preset===k);
  });
  const note=$('gfx-preset-note');
  if(note){
    if(!gfx.rtEnabled)note.textContent='Ray Tracing is currently OFF — turn it ON above to use tracing presets.';
    else if(gfx.preset==='custom')note.textContent='Custom configuration active (modified in Advanced Settings).';
    else note.textContent=gfx.pathTracing?'Preset active + Path Tracing ON.':'';
  }

  syncSelectAndNum('adv-steps','adv-steps-num',gfx.raySteps);
  syncSelectAndNum('adv-ssao','adv-ssao-num',gfx.ssaoSamples);
  syncSelectAndNum('adv-probe','adv-probe-num',gfx.probeSize);
  syncSelectAndNum('adv-shadow','adv-shadow-num',gfx.shadowSize);
  const blBtn=$('adv-bloom');
  if(blBtn){blBtn.textContent=gfx.bloom?'ON':'OFF';blBtn.classList.toggle('on',gfx.bloom)}
  syncSelectAndNum('adv-scale','adv-scale-num',gfx.resScale);

  const fpsIn=$('fps-limit');
  if(fpsIn&&document.activeElement!==fpsIn){
    fpsIn.value=gfx.fpsLimit>0?String(gfx.fpsLimit):'';
  }
}

function applyGfxSettings(needResize=false){
  rtEnabled=gfx.rtEnabled;
  rtUniforms.uRTEnabled.value=gfx.rtEnabled?1.0:0.0;
  rtUniforms.uRaySteps.value=gfx.raySteps;
  rtUniforms.uSSAOSamples.value=gfx.ssaoSamples;
  rtUniforms.uPathTracing.value=(gfx.rtEnabled&&gfx.pathTracing)?1.0:0.0;
  rtUniforms.uBloomEnabled.value=gfx.bloom?1.0:0.0;
  gfx.probeInterval=gfx.probeSize<=128?4:gfx.probeSize<=256?2:1;
  rebuildCubeProbe(gfx.probeSize);
  applyShadowQuality(gfx.shadowSize);
  if(needResize)resizeAll();
  saveGfx();
  syncGfxUI();
}

function setGfxPreset(name){
  const p=GFX_PRESETS[name];
  if(!p)return;
  const oldScale=gfx.resScale;
  gfx.preset=name;
  gfx.raySteps=p.raySteps;
  gfx.ssaoSamples=p.ssaoSamples;
  gfx.probeSize=p.probeSize;
  gfx.probeInterval=p.probeInterval;
  gfx.shadowSize=p.shadowSize;
  gfx.bloom=p.bloom;
  gfx.resScale=p.resScale;
  applyGfxSettings(oldScale!==gfx.resScale);
}

function toggleRT(){
  gfx.rtEnabled=!gfx.rtEnabled;
  applyGfxSettings(false);
  say(gfx.rtEnabled?'Ray Tracing: ON':'Ray Tracing: OFF','#ffd24a',2);
}

function setGfxTab(tab){
  const isAdv=tab==='adv',isPre=!isAdv;
  $('gtab-presets').classList.toggle('active',isPre);
  $('gtab-adv').classList.toggle('active',isAdv);
  $('gpanel-presets').style.display=isPre?'block':'none';
  $('gpanel-adv').style.display=isAdv?'block':'none';
}

function openGfx(){syncGfxUI();$('gfxm').style.display='flex'}
function closeGfx(){$('gfxm').style.display='none'}

$('gfx').onclick=openGfx;
$('pgfx').onclick=openGfx;
$('gclose').onclick=closeGfx;
$('rt-toggle').onclick=()=>{gfx.rtEnabled=!gfx.rtEnabled;applyGfxSettings(false)};
$('gtab-presets').onclick=()=>setGfxTab('presets');
$('gtab-adv').onclick=()=>setGfxTab('adv');
$('dbg-toggle').onclick=toggleDebug;
$('net-format-toggle').onclick=()=>setNetCompressed(!gfx.netCompressed,true);
$('net-warn-enable').onclick=()=>setNetCompressed(true,true);
$('net-reset-stats').onclick=()=>{
  if(_dbgReady){
    MP.stats={txPackets:0,rxPackets:0,txBytes:0,rxBytes:0,txJsonEquiv:0,lastTxBytes:0,lastTxJson:0,lastTxFormat:gfx.netCompressed?'bin':'json'};
    MP.txLog.length=0;
    MP.rxLog.length=0;
    updateNetUI();
    updateDebugUI(performance.now());
  }
};
$('gp-low').onclick=()=>setGfxPreset('low');
$('gp-medium').onclick=()=>setGfxPreset('medium');
$('gp-max').onclick=()=>setGfxPreset('max');
$('adv-gp-low').onclick=()=>setGfxPreset('low');
$('adv-gp-medium').onclick=()=>setGfxPreset('medium');
$('adv-gp-max').onclick=()=>setGfxPreset('max');

$('pt-toggle').onclick=()=>{
  gfx.pathTracing=!gfx.pathTracing;
  if(gfx.pathTracing&&!gfx.rtEnabled)gfx.rtEnabled=true;
  applyGfxSettings(false);
};
$('adv-bloom').onclick=()=>{gfx.bloom=!gfx.bloom;gfx.preset=detectGfxPreset();applyGfxSettings(false)};

function bindAdvPair(selId,numId,key,min,max,isFloat,needResize=false){
  const sel=$(selId),num=$(numId);
  const applyVal=(raw,commit)=>{
    const n=isFloat?parseFloat(raw):Math.round(Number(raw));
    if(!Number.isFinite(n))return;
    const v=isFloat?Math.round(clamp(n,min,max)*100)/100:clamp(n,min,max);
    const changed=v!==gfx[key];
    gfx[key]=v;
    gfx.preset=detectGfxPreset();
    if(commit&&num)num.value=String(v);
    applyGfxSettings(needResize&&changed);
  };
  sel.onchange=e=>{
    if(e.target.value==='custom'){if(num){num.focus();num.select()}return}
    applyVal(e.target.value,true);
  };
  num.addEventListener('input',()=>applyVal(num.value,false));
  num.addEventListener('change',()=>applyVal(num.value,true));
  num.addEventListener('keydown',e=>{
    e.stopPropagation();
    if(e.code==='Enter'){applyVal(num.value,true);num.blur()}
    if(e.code==='Escape'){e.preventDefault();applyVal(num.value,true);closeGfx()}
  });
}

bindAdvPair('adv-steps','adv-steps-num','raySteps',1,Infinity,false,false);
bindAdvPair('adv-ssao','adv-ssao-num','ssaoSamples',0,Infinity,false,false);
bindAdvPair('adv-probe','adv-probe-num','probeSize',1,Infinity,false,false);
bindAdvPair('adv-shadow','adv-shadow-num','shadowSize',0,Infinity,false,false);
bindAdvPair('adv-scale','adv-scale-num','resScale',0.05,Infinity,true,true);

function commitFpsLimit(){
  const raw=$('fps-limit').value.trim();
  if(raw===''){gfx.fpsLimit=0}
  else{
    const n=Math.floor(Number(raw));
    gfx.fpsLimit=(!Number.isFinite(n)||n<=0)?0:Math.max(1,n);
  }
  nextFrameTime=0;
  saveGfx();
  syncGfxUI();
}
$('fps-limit').addEventListener('change',commitFpsLimit);
$('fps-limit').addEventListener('input',()=>{
  const raw=$('fps-limit').value.trim();
  if(raw===''){gfx.fpsLimit=0;saveGfx();return}
  const n=Math.floor(Number(raw));
  if(Number.isFinite(n)&&n>=0){gfx.fpsLimit=n;nextFrameTime=0;saveGfx()}
});
$('fps-limit').addEventListener('keydown',e=>{
  e.stopPropagation();
  if(e.code==='Enter'){commitFpsLimit();$('fps-limit').blur()}
  if(e.code==='Escape'){e.preventDefault();commitFpsLimit();closeGfx()}
});
syncGfxUI();

// ---------- Custom GLSL Surface Shader Injection (Procedural Bump, Micro-Sparkle & Rim) ----------
function enhancePBR(mat,opts={}){
  const bumpScale=opts.bump||0.018;
  const freq=opts.freq||6.0;
  const sparkle=opts.sparkle||0.0;
  const rimCol=new THREE.Color(opts.rim||0x6688cc);
  const rimPow=opts.rimPow||0.0;
  mat.envMap=cubeRT.texture;
  mat.envMapIntensity=opts.env!=null?opts.env:1.15;
  mat.customProgramCacheKey=()=>'enhanced-pbr-v1';
  mat.onBeforeCompile=shader=>{
    shader.uniforms.uShaderTime={value:0};
    shader.uniforms.uBumpScale={value:bumpScale};
    shader.uniforms.uBumpFreq={value:freq};
    shader.uniforms.uSparkle={value:sparkle};
    shader.uniforms.uRimColor={value:rimCol};
    shader.uniforms.uRimPow={value:rimPow};
    mat.userData.shader=shader;

    shader.vertexShader=shader.vertexShader
      .replace('#include <common>',`
        #include <common>
        varying vec3 vCustomWorldPos;
      `)
      .replace('#include <worldpos_vertex>',`
        #include <worldpos_vertex>
        vec4 cwp = vec4( transformed, 1.0 );
        #ifdef USE_INSTANCING
          cwp = instanceMatrix * cwp;
        #endif
        cwp = modelMatrix * cwp;
        vCustomWorldPos = cwp.xyz;
      `);

    shader.fragmentShader=shader.fragmentShader
      .replace('#include <common>',`
        #include <common>
        varying vec3 vCustomWorldPos;
        uniform float uShaderTime;
        uniform float uBumpScale;
        uniform float uBumpFreq;
        uniform float uSparkle;
        uniform vec3 uRimColor;
        uniform float uRimPow;
        float procHeight(vec3 p){
          float g1 = sin(p.x * uBumpFreq) * cos(p.z * uBumpFreq);
          float g2 = sin((p.x + p.y) * uBumpFreq * 2.13) * sin((p.z - p.y) * uBumpFreq * 1.97);
          return g1 * 0.65 + g2 * 0.35;
        }
      `)
      .replace('#include <normal_fragment_maps>',`
        #include <normal_fragment_maps>
        if(uBumpScale > 0.0001){
          float bumpFade = 1.0 / (1.0 + 0.018 * dot(vViewPosition, vViewPosition));
          float effBump = uBumpScale * bumpFade;
          if(effBump > 0.0002){
            float e = 0.035;
            float h0 = procHeight(vCustomWorldPos);
            vec3 grad = clamp(vec3(
              procHeight(vCustomWorldPos + vec3(e,0.0,0.0)) - h0,
              procHeight(vCustomWorldPos + vec3(0.0,e,0.0)) - h0,
              procHeight(vCustomWorldPos + vec3(0.0,0.0,e)) - h0
            ) / e, vec3(-1.5), vec3(1.5));
            vec3 viewGrad = (viewMatrix * vec4(grad, 0.0)).xyz;
            normal = normalize(normal - viewGrad * effBump);
          }
        }
      `)
      .replace('#include <dithering_fragment>',`
        if(uSparkle > 0.001){
          vec3 spCell = floor(vCustomWorldPos * 26.0);
          float spH = fract(sin(dot(spCell, vec3(12.9898,78.233,37.719))) * 43758.5453);
          float twinkle = pow(max(0.0, sin(uShaderTime * 4.5 + spH * 62.83)), 16.0);
          gl_FragColor.rgb += vec3(0.95, 0.98, 1.0) * twinkle * uSparkle * step(0.84, spH);
        }
        if(uRimPow > 0.001){
          float fres = pow(1.0 - clamp(abs(normal.z), 0.0, 1.0), 3.2);
          gl_FragColor.rgb += uRimColor * fres * uRimPow;
        }
        #include <dithering_fragment>
      `);
  };
  return mat;
}

// ---------- High-Resolution Procedural PBR Textures ----------
function tex(w,draw,rep){const c=document.createElement('canvas');c.width=c.height=w;draw(c.getContext('2d'),w);const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(rep[0],rep[1]);t.encoding=THREE.sRGBEncoding;t.anisotropy=4;return t}
const wallT=tex(256,(g,w)=>{g.fillStyle='#3b1f4f';g.fillRect(0,0,w,w);g.fillStyle='#2f1740';for(let x=0;x<w;x+=32)g.fillRect(x,0,14,w);g.strokeStyle='#c9a24a';g.lineWidth=3;g.beginPath();g.moveTo(w/2,16);g.lineTo(w-16,w/2);g.lineTo(w/2,w-28);g.lineTo(16,w/2);g.closePath();g.stroke();g.strokeStyle='#7a5b20';g.lineWidth=1.5;g.strokeRect(10,10,w-20,w-32);g.fillStyle='#24122f';g.fillRect(0,w-20,w,20)},[1,1]);
const floorT=tex(128,(g,w)=>{g.fillStyle='#3d1e30';g.fillRect(0,0,w,w);g.fillStyle='#1b0c16';g.fillRect(0,0,w/2,w/2);g.fillRect(w/2,w/2,w/2,w/2);g.strokeStyle='rgba(255,220,170,.16)';g.lineWidth=2;g.strokeRect(1,1,w/2-2,w/2-2);g.strokeRect(w/2+1,w/2+1,w/2-2,w/2-2)},[C*2,R*2]);
const wallP=tex(256,(g,w)=>{g.fillStyle='#4a525c';g.fillRect(0,0,w,w);g.strokeStyle='#262c34';g.lineWidth=4;for(let y=0;y<w;y+=32){g.beginPath();g.moveTo(0,y);g.lineTo(w,y);g.stroke();for(let x=(y/32%2)*32;x<w;x+=64){g.beginPath();g.moveTo(x,y);g.lineTo(x,y+32);g.stroke()}}},[1,1]);
const floorP=tex(128,(g,w)=>{g.fillStyle='#3a3f46';g.fillRect(0,0,w,w);g.fillStyle='#2b2f36';g.fillRect(0,0,w/2,w/2);g.fillRect(w/2,w/2,w/2,w/2);g.fillStyle='rgba(120,170,220,.08)';g.beginPath();g.arc(w*.35,w*.4,w*.22,0,7);g.fill()},[1,1]);

const amb=new THREE.HemisphereLight(0x9882c8,0x2a1a18,0.68);
scene.add(amb);

const flash=new THREE.SpotLight(0xfff2d8,1.55,36,Math.PI/3.4,0.55,1.2);
flash.castShadow=gfx.shadowSize>0;
const initSpotSz=Math.max(1,Math.min(gfx.shadowSize||1024,HW_MAX_TEX,HW_MAX_RB));
flash.shadow.mapSize.set(initSpotSz,initSpotSz);
flash.shadow.camera.near=0.35;
flash.shadow.camera.far=36;
flash.shadow.bias=-0.00015;
flash.shadow.normalBias=0.04;
flash.shadow.radius=2.0;
flash.target.position.set(0,0,-1);
scene.add(flash);
scene.add(flash.target);
