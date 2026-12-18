const $=id=>document.getElementById(id);
// ---------- shared text: every phrase that repeats lives here once ----------
const XM={o:[],h:[],m:[]};
document.getElementById('splash').onclick=function(){this.style.display='none'};
const UI={graphics:'Graphics',play:'PLAY',retry:'Retry',quit:'Quit',back:'Back',resume:'Resume',tutorial:'Tutorial',controls:'Controls',paused:'Paused',skip:'Skip \u25b6\u25b6',objective:'OBJECTIVE',chapter:'Chapter',endOf:'End of Chapter',title:'You will feel the wrath of my socks'};
const PH={orange:' Stay out of the orange circle, and save some sprint!',bag:w=>' Hide as a present when '+w+' gets close, and stay still!',home:'Home sweet home. Finally, safe.',tbc:'To be continued\u2026',steps:'You hear footsteps\u2026'};
const chN=n=>UI.chapter+' '+n;
const objCard=t=>'<span class="obj">'+UI.objective+': '+t+'</span>';
(function(){const set=(id,t)=>{const e=$(id);if(e)e.textContent=t};
  set('go',UI.play);set('oquit',UI.quit);set('pquit',UI.quit);set('tut',UI.tutorial);set('ptut',UI.tutorial);set('ctl',UI.controls);set('pctl',UI.controls);
  set('pres',UI.resume);set('gfxb',UI.graphics);set('pgfx',UI.graphics);set('gclose',UI.back);set('tclose',UI.back);set('cback',UI.back);set('skip',UI.skip);set('ph',UI.paused);set('c1',chN(1));set('c2',chN(2));set('c3',chN(3));set('ttl',UI.title)})();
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

// ---------- scene ----------
const ren=new THREE.WebGLRenderer({canvas:$('c'),antialias:true});
ren.setPixelRatio(Math.min(devicePixelRatio,isTouch?1.5:2));ren.setSize(innerWidth,innerHeight);
// ---------- graphics: presets + saved settings ----------
const GFX_P={ultra:{scale:.6,shadow:0,blob:false,refl:0,post:0,tone:false,snow:.25,decor:.4,lights:3},low:{scale:.8,shadow:0,blob:true,refl:0,post:0,tone:false,snow:.6,decor:.7,lights:4},
  medium:{scale:1,shadow:2,blob:false,refl:0,post:1,tone:false,snow:1,decor:1,lights:5},high:{scale:1,shadow:3,blob:false,refl:1,post:2,tone:true,snow:1,decor:1,lights:8}};
function loadGfx(){let o={};try{o=JSON.parse(localStorage.getItem('wrath.gfx')||'{}')}catch(e){}
  const pre=o.preset==='custom'||GFX_P[o.preset]?o.preset:(isTouch?'low':'medium'),g=Object.assign({dyn:true,fps:false},GFX_P[pre==='custom'?'medium':pre],pre==='custom'?o:{});g.preset=pre;return g}
const GFX=loadGfx();let gfxSun=null,gfxSpot=null,gfxRT=null,gfxRcam=null,gfxFloorMesh=null,gfxPost=null,gfxPostRT=null,gfxPostScene=null,gfxPostCam=null,gfxDyn=1,gfxFrame=0,gfxMode=-1;
const gfxFloorU={uRefl:{value:null},uRes:{value:new THREE.Vector2(1,1)},uK:{value:.55}};
const scene=new THREE.Scene();scene.background=new THREE.Color(0x120a1a);scene.fog=new THREE.FogExp2(0x120a1a,.065);
const cam=new THREE.PerspectiveCamera(72,innerWidth/innerHeight,.1,100);cam.rotation.order='YXZ';
addEventListener('resize',()=>{ren.setSize(innerWidth,innerHeight);cam.aspect=innerWidth/innerHeight;cam.updateProjectionMatrix();gfxResize()});

function tex(w,draw,rep){const c=document.createElement('canvas');c.width=c.height=w;draw(c.getContext('2d'),w);const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(rep[0],rep[1]);return t}
const wallT=tex(128,(g,w)=>{g.fillStyle='#3b1f4f';g.fillRect(0,0,w,w);g.strokeStyle='#c9a24a';g.lineWidth=2;g.beginPath();g.moveTo(w/2,10);g.lineTo(w-10,w/2);g.lineTo(w/2,w-20);g.lineTo(10,w/2);g.closePath();g.stroke();g.fillStyle='#24122f';g.fillRect(0,w-14,w,14)},[1,1]);
const floorT=tex(64,(g,w)=>{g.fillStyle='#34192a';g.fillRect(0,0,w,w);g.fillStyle='#160a12';g.fillRect(0,0,w/2,w/2);g.fillRect(w/2,w/2,w/2,w/2)},[C*2,R*2]);
const wallG=new THREE.BoxGeometry(CS,H,CS);
const wallP=tex(128,(g,w)=>{g.fillStyle='#4a525c';g.fillRect(0,0,w,w);g.strokeStyle='#2a3038';g.lineWidth=3;for(let y=0;y<w;y+=32){g.beginPath();g.moveTo(0,y);g.lineTo(w,y);g.stroke();for(let x=(y/32%2)*32;x<w;x+=64){g.beginPath();g.moveTo(x,y);g.lineTo(x,y+32);g.stroke()}}},[1,1]);
const floorP=tex(64,(g,w)=>{g.fillStyle='#3a3f46';g.fillRect(0,0,w,w);g.fillStyle='#2e3238';g.fillRect(0,0,w/2,w/2);g.fillRect(w/2,w/2,w/2,w/2)},[1,1]);



const amb=new THREE.AmbientLight(0x8060a0,.6);scene.add(amb);
const flash=new THREE.PointLight(0xfff0d0,1.1,26);scene.add(flash);
