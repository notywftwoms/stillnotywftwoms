const $=id=>document.getElementById(id);
// ---------- shared text: every phrase that repeats lives here once ----------
const UI={play:'PLAY',retry:'Retry',quit:'Quit',back:'Back',resume:'Resume',tutorial:'Tutorial',graphics:'Graphics',controls:'Controls',paused:'Paused',skip:'Skip \u25b6\u25b6',objective:'OBJECTIVE',chapter:'Chapter',endOf:'End of Chapter',title:'You will feel the wrath of my socks'};
const PH={orange:' Stay out of the orange circle, and save some sprint!',bag:w=>' Hide as a present when '+w+' gets close, and stay still!',home:'Home sweet home. Finally, safe.',tbc:'To be continued\u2026',steps:'You hear footsteps\u2026'};
const chN=n=>UI.chapter+' '+n;
const objCard=t=>'<span class="obj">'+UI.objective+': '+t+'</span>';
(function(){const set=(id,t)=>{const e=$(id);if(e)e.textContent=t};
  set('go',UI.play);set('oquit',UI.quit);set('pquit',UI.quit);set('tut',UI.tutorial);set('ptut',UI.tutorial);
  set('gfx',UI.graphics);set('pgfx',UI.graphics);set('ctl',UI.controls);set('pctl',UI.controls);
  set('pres',UI.resume);set('tclose',UI.back);set('gclose',UI.back);set('cback',UI.back);set('skip',UI.skip);set('ph',UI.paused);set('c1',chN(1));set('c2',chN(2));set('ttl',UI.title)})();

// ---------- adaptive controls: detect the device, then pick touch or keyboard & mouse ----------
const mm=q=>{try{return !!(window.matchMedia&&window.matchMedia(q).matches)}catch(e){return false}};
function detectDevice(){
  const nav=typeof navigator!=='undefined'?navigator:{},ua=nav.userAgent||'',mtp=nav.maxTouchPoints||0,scr=typeof screen!=='undefined'?screen:{},why=[];let tS=0,dS=0;
  if(mm('(pointer: coarse)')){tS+=3;why.push('coarse primary pointer')}
  if(mm('(hover: none)')){tS+=2;why.push('no hover')}
  if(mm('(any-pointer: fine)')){dS+=2;why.push('mouse or trackpad present')}
  if(mm('(any-hover: hover)')){dS+=1;why.push('hover-capable input')}
  if(nav.userAgentData&&nav.userAgentData.mobile===true){tS+=3;why.push('client hints: mobile')}
  if(/Android|iPhone|iPad|iPod|Mobile|Silk|Tablet/i.test(ua)){tS+=2;why.push('mobile user agent')}
  if(/Macintosh/.test(ua)&&mtp>1){tS+=3;why.push('iPadOS desktop-class user agent')}
  if(mtp>0){tS+=1;why.push('touch points')}
  if('ontouchstart' in window){tS+=1;why.push('touch events')}
  if(mtp>0&&Math.min(scr.width||9999,scr.height||9999)<=820){tS+=1;why.push('small touch screen')}
  const canTouch=mtp>0||mm('(any-pointer: coarse)')||('ontouchstart' in window),canMouse=mm('(any-pointer: fine)')||mm('(any-hover: hover)');
  return {touch:tS>dS,hybrid:!!(canTouch&&canMouse),tS,dS,why}}
const DEV=detectDevice();
let ctlPref='auto';try{const sv=localStorage.getItem('wrath.controls');if(sv==='auto'||sv==='touch'||sv==='pc')ctlPref=sv}catch(e){}
let isTouch=ctlPref==='touch'?true:ctlPref==='pc'?false:DEV.touch;

// ---------- Graphics Settings State (Persisted) ----------
const GFX_PRESETS={
  low:{raySteps:12,ssaoSamples:4,probeSize:128,probeInterval:4,shadowSize:512,bloom:false,resScale:0.75},
  medium:{raySteps:24,ssaoSamples:8,probeSize:256,probeInterval:2,shadowSize:1024,bloom:true,resScale:1.0},
  max:{raySteps:44,ssaoSamples:16,probeSize:512,probeInterval:1,shadowSize:2048,bloom:true,resScale:1.25}
};
const gfx={
  cfgVer:920,
  rtEnabled:false,
  debugMode:false,
  netCompressed:true,
  preset:'medium',
  pathTracing:false,
  raySteps:24,
  ssaoSamples:8,
  probeSize:256,
  probeInterval:2,
  shadowSize:1024,
  bloom:true,
  resScale:1.0,
  fpsLimit:0
};
let _needMigrateGfx=false;
try{
  const savedGfx=JSON.parse(localStorage.getItem('wrath.graphics')||'null');
  if(savedGfx&&typeof savedGfx==='object'){
    if(savedGfx.cfgVer===920&&typeof savedGfx.rtEnabled==='boolean')gfx.rtEnabled=savedGfx.rtEnabled;
    else{gfx.rtEnabled=false;_needMigrateGfx=true}
    if(typeof savedGfx.debugMode==='boolean')gfx.debugMode=savedGfx.debugMode;
    if(typeof savedGfx.netCompressed==='boolean')gfx.netCompressed=savedGfx.netCompressed;
    else if(savedGfx.netFormat==='json'){gfx.netCompressed=false;_needMigrateGfx=true}
    else if(savedGfx.netFormat==='binary'){gfx.netCompressed=true;_needMigrateGfx=true}
    if(['low','medium','max','custom'].includes(savedGfx.preset))gfx.preset=savedGfx.preset;
    if(typeof savedGfx.pathTracing==='boolean')gfx.pathTracing=savedGfx.pathTracing;
    if(typeof savedGfx.raySteps==='number'&&Number.isFinite(savedGfx.raySteps)&&savedGfx.raySteps>=1)gfx.raySteps=Math.round(savedGfx.raySteps);
    if(typeof savedGfx.ssaoSamples==='number'&&Number.isFinite(savedGfx.ssaoSamples)&&savedGfx.ssaoSamples>=0)gfx.ssaoSamples=Math.round(savedGfx.ssaoSamples);
    if(typeof savedGfx.probeSize==='number'&&Number.isFinite(savedGfx.probeSize)&&savedGfx.probeSize>=1)gfx.probeSize=Math.round(savedGfx.probeSize);
    gfx.probeInterval=gfx.probeSize<=128?4:gfx.probeSize<=256?2:1;
    if(typeof savedGfx.shadowSize==='number'&&Number.isFinite(savedGfx.shadowSize)&&savedGfx.shadowSize>=0)gfx.shadowSize=Math.round(savedGfx.shadowSize);
    if(typeof savedGfx.bloom==='boolean')gfx.bloom=savedGfx.bloom;
    if(typeof savedGfx.resScale==='number'&&Number.isFinite(savedGfx.resScale)&&savedGfx.resScale>0)gfx.resScale=Math.round(savedGfx.resScale*100)/100;
    if(typeof savedGfx.fpsLimit==='number'&&Number.isFinite(savedGfx.fpsLimit)&&savedGfx.fpsLimit>=0)gfx.fpsLimit=Math.round(savedGfx.fpsLimit);
  }
}catch(e){}
function saveGfx(){gfx.cfgVer=920;try{localStorage.setItem('wrath.graphics',JSON.stringify(gfx))}catch(e){}}
if(_needMigrateGfx)saveGfx();

const CS=4,H=6.4;
const M0=[
"###############",
"#.....#.......#",
"#.....#.......#",
"#..##.#..###..#",
"#..#.......#..#",
"#..#..###..#..#",
"#.....#.#.....#",
"###.###.###.###",
"#.............#",
"#..##.....##..#",
"#..#...#...#..#",
"#..#...#...#..#",
"#......#......#",
"#.............#",
"###############"];
let M=M0,R=M.length,C=M[0].length;
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const solid=(x,z)=>{const r=Math.floor(z/CS),c=Math.floor(x/CS);return !M[r]||M[r][c]!=='.'};
const hit=(x,z,r)=>solid(x+r,z+r)||solid(x-r,z+r)||solid(x+r,z-r)||solid(x-r,z-r);
const ctr=(c,r)=>[(c+.5)*CS,(r+.5)*CS];
const cellOf=(x,z)=>[Math.floor(x/CS),Math.floor(z/CS)];
function los(ax,az,bx,bz){const d=Math.hypot(bx-ax,bz-az),n=Math.ceil(d/.8);for(let i=1;i<n;i++){const k=i/n;if(solid(ax+(bx-ax)*k,az+(bz-az)*k))return false}return true}
function nextStep(sc,sr,tc,tr){
  if(sc===tc&&sr===tr)return ctr(tc,tr);
  const seen=new Set([tc+','+tr]),q=[[tc,tr]];
  for(let i=0;i<q.length;i++){const [c,r]=q[i];
    for(const [a,b] of [[1,0],[-1,0],[0,1],[0,-1]]){const nc=c+a,nr=r+b,k=nc+','+nr;
      if(seen.has(k)||!M[nr]||M[nr][nc]!=='.')continue;
      if(nc===sc&&nr===sr)return ctr(c,r);
      seen.add(k);q.push([nc,nr]);}}
  return null;}

// ---------- audio ----------
let ac;function beep(f,d=.15,t='square',v=.05){try{ac=ac||new (window.AudioContext||window.webkitAudioContext)();if(ac.state==='suspended')ac.resume();const o=ac.createOscillator(),g=ac.createGain();o.type=t;o.frequency.value=f;g.gain.setValueAtTime(v,ac.currentTime);g.gain.exponentialRampToValueAtTime(.0001,ac.currentTime+d);o.connect(g);g.connect(ac.destination);o.start();o.stop(ac.currentTime+d)}catch(e){}}

// ---------- WebGL Renderer with Real-Time Shadows & Hybrid Ray-Tracing / Path-Tracing Pipeline ----------
function computePixelRatio(){
  const base=devicePixelRatio||1;
  return Math.max(0.05,base*gfx.resScale);
}
const ren=new THREE.WebGLRenderer({canvas:$('c'),antialias:true,powerPreference:'high-performance'});
const _gl=ren.getContext();
const HW_MAX_TEX=_gl?_gl.getParameter(_gl.MAX_TEXTURE_SIZE):8192;
const HW_MAX_CUBE=_gl?_gl.getParameter(_gl.MAX_CUBE_MAP_TEXTURE_SIZE):4096;
const HW_MAX_RB=_gl?_gl.getParameter(_gl.MAX_RENDERBUFFER_SIZE):8192;
ren.setPixelRatio(computePixelRatio());
ren.setSize(innerWidth,innerHeight);
ren.shadowMap.enabled=gfx.shadowSize>0;
ren.shadowMap.type=THREE.PCFSoftShadowMap;
ren.toneMapping=THREE.ACESFilmicToneMapping;
ren.toneMappingExposure=1.18;
ren.outputEncoding=THREE.sRGBEncoding;

const scene=new THREE.Scene();
scene.background=new THREE.Color(0x120a1a);
scene.fog=new THREE.FogExp2(0x120a1a,.065);
const cam=new THREE.PerspectiveCamera(72,innerWidth/innerHeight,.1,160);
cam.rotation.order='YXZ';

// ---------- Real-Time CubeCamera Environment Probe ----------
let activeProbeSize=gfx.probeSize;
function makeCubeRT(sz){
  const safeSz=Math.max(1,Math.min(Math.round(sz),HW_MAX_CUBE));
  return new THREE.WebGLCubeRenderTarget(safeSz,{
    format:THREE.RGBFormat,
    generateMipmaps:true,
    minFilter:THREE.LinearMipmapLinearFilter,
    encoding:THREE.sRGBEncoding
  });
}
let cubeRT=makeCubeRT(activeProbeSize);
let cubeCam=new THREE.CubeCamera(0.25,110,cubeRT);
scene.add(cubeCam);
scene.environment=cubeRT.texture;
