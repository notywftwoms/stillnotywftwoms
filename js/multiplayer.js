// ---------- multiplayer: host-led PeerJS Cloud room sync ----------
const MP={
  peer:null,hostConn:null,conns:new Map(),
  room:'',role:'',id:'',name:'',active:false,
  unlimited:false,lastSend:0,lastWorld:0,
  players:new Map(),avatars:new Map(),
  targets:new Map(),enemyTargets:{},
  seen:new Set(),lockDone:new Set(),
  world:null,currentScene:null,
  transport:'',connectTimer:null,
  lastPing:0,pingMs:null,pingMap:new Map(),
  peerIds:new Map(),slotToPeer:new Map(),
  txLog:[],rxLog:[],
  stats:{txPackets:0,rxPackets:0,txBytes:0,rxBytes:0,txJsonEquiv:0,lastTxBytes:0,lastTxJson:0,lastTxFormat:'bin'}
};

// ---------- Compact Binary Packet Codec (0xA4, no LZSS) + Telemetry ----------
const MP_MAGIC=0xA4;
const MP_OP_PLAYER=0x01,MP_OP_WORLD=0x02,MP_OP_PING=0x03,MP_OP_PONG=0x04,MP_OP_DICT=0x05;
const MP_TQ_STATES=['patrol','search','inspect','chase'];
const MP_DOG_STATES=['patrol','alerted','tired','chase'];
const MP_KMAP={
  type:'T',players:'P',name:'N',scene:'S',world:'W',collected:'C',
  phase:'H',chap:'A',lvl:'L',gld:'G',index:'I',msg:'M',col:'O',
  dur:'U',done:'D',win:'V',why:'Y',kind:'K',message:'E',state:'Q',
  playing:'B',exitOpen:'X',stink:'F',stam:'R',moving:'J',slot:'Z',
  role:'0',cap:'1',data:'2',player:'3',bag:'4',yaw:'5',got:'6',
  tq:'7',dog:'8',id:'9'
};
const MP_RKMAP={};for(const k in MP_KMAP)MP_RKMAP[MP_KMAP[k]]=k;
const _mpEnc=typeof TextEncoder!=='undefined'?new TextEncoder():null;
const _mpDec=typeof TextDecoder!=='undefined'?new TextDecoder():null;

function mpUtf8Len(s){return _mpEnc?_mpEnc.encode(s).byteLength:s.length}
function mpCanMapKeys(v){
  if(v===null||typeof v!=='object')return true;
  if(Array.isArray(v))return v.every(mpCanMapKeys);
  for(const k of Object.keys(v)){
    if(Object.prototype.hasOwnProperty.call(MP_RKMAP,k))return false;
    if(!mpCanMapKeys(v[k]))return false;
  }
  return true;
}
function mpMapKeys(v){
  if(v===null||typeof v!=='object')return v;
  if(Array.isArray(v))return v.map(mpMapKeys);
  const o={};
  for(const k of Object.keys(v))o[Object.prototype.hasOwnProperty.call(MP_KMAP,k)?MP_KMAP[k]:k]=mpMapKeys(v[k]);
  return o;
}
function mpUnmapKeys(v){
  if(v===null||typeof v!=='object')return v;
  if(Array.isArray(v))return v.map(mpUnmapKeys);
  const o={};
  for(const k of Object.keys(v))o[Object.prototype.hasOwnProperty.call(MP_RKMAP,k)?MP_RKMAP[k]:k]=mpUnmapKeys(v[k]);
  return o;
}
function mpAllocSlot(peerId){
  if(MP.peerIds.has(peerId))return MP.peerIds.get(peerId);
  const used=new Set(MP.peerIds.values());used.add(0);
  for(let s=1;s<255;s++){
    if(!used.has(s)){MP.peerIds.set(peerId,s);MP.slotToPeer.set(s,peerId);return s;}
  }
  return -1;
}
function mpFreeSlot(peerId){
  const s=MP.peerIds.get(peerId);
  if(s!==undefined){
    MP.peerIds.delete(peerId);
    if(MP.slotToPeer.get(s)===peerId)MP.slotToPeer.delete(s);
  }
}
const MP_OP_EVT=0x07,MP_OP_COL=0x08,MP_OP_ROSTER=0x09;
const MP_EVT_NAMES=['start-lock','lock-progress','all-locks-done','exit-reached','player-outcome','scene-sync','game-event','retry','retry-request'];
const MP_SCENE_NAMES=['play','intro','c2','twist','gate','dm','gl','end1','end2','end-screen'];
const MP_WHY_NAMES=['','dog','wifeair','wife','lock','ch2'];

function mpWriteU16(arr,pos,v){arr[pos]=v&0xff;arr[pos+1]=(v>>8)&0xff;}
function mpReadU16(arr,pos){return arr[pos]|(arr[pos+1]<<8);}
function mpWriteStr(parts,s){
  const b=_mpEnc.encode(String(s||'').slice(0,255));
  parts.push(new Uint8Array([b.length]),b);
}
function mpReadStr(u8,state){
  if(state.pos>=u8.length)return '';
  const n=u8[state.pos++];
  const end=Math.min(u8.length,state.pos+n);
  const out=_mpDec.decode(u8.subarray(state.pos,end));
  state.pos=end;
  return out;
}
function mpPackBuf(headerBytes,parts){
  let total=headerBytes.length;
  for(let i=0;i<parts.length;i++)total+=parts[i].length;
  const out=new Uint8Array(total);
  out.set(headerBytes,0);
  let off=headerBytes.length;
  for(let i=0;i<parts.length;i++){out.set(parts[i],off);off+=parts[i].length;}
  return out.buffer;
}

function mpEncodePacket(o,isClientToHost){
  const jsonStr=JSON.stringify(o);
  const jsonBytes=mpUtf8Len(jsonStr);
  if(!gfx.netCompressed||!_mpEnc){
    return{payload:jsonStr,bytes:jsonBytes,jsonBytes,format:'json'};
  }
  if(o.type==='ping'||o.type==='pong'){
    const buf=new ArrayBuffer(6),dv=new DataView(buf);
    dv.setUint8(0,MP_MAGIC);
    dv.setUint8(1,o.type==='ping'?MP_OP_PING:MP_OP_PONG);
    dv.setUint32(2,(Number(o.ts)||0)>>>0,true);
    return{payload:buf,bytes:6,jsonBytes,format:'bin'};
  }
  if(o.type==='player-state'){
    const x=Number(o.x)||0,z=Number(o.z)||0;
    const peerIdx=(o.id&&MP.peerIds.has(o.id))?MP.peerIds.get(o.id):(isClientToHost?0:-1);
    if(peerIdx>=0&&peerIdx<=254&&Math.abs(x)<=327&&Math.abs(z)<=327){
      const buf=new ArrayBuffer(13),dv=new DataView(buf);
      const yn=Math.atan2(Math.sin(Number(o.yaw)||0),Math.cos(Number(o.yaw)||0));
      const fl=(o.bag?1:0)|(o.moving?2:0)|(((Number(o.phase)||0)&3)<<2)|(o.pf?16:0)|(((Number(o.lvl)||0)&3)<<5);
      dv.setUint8(0,MP_MAGIC);dv.setUint8(1,MP_OP_PLAYER);dv.setUint8(2,peerIdx);
      dv.setInt16(3,clamp(Math.round(x*100),-32768,32767),true);
      dv.setInt16(5,clamp(Math.round(z*100),-32768,32767),true);
      dv.setInt16(7,clamp(Math.round(yn*10000),-31416,31416),true);
      dv.setUint8(9,fl);
      dv.setUint8(10,clamp(Math.round(Number(o.stink)||0),0,100));
      dv.setUint8(11,clamp(Math.round(Number(o.stam)||0),0,100));
      dv.setUint8(12,clamp(Math.round(Number(o.got)||0),0,255));
      return{payload:buf,bytes:13,jsonBytes,format:'bin'};
    }
  }
  if(o.type==='host-world'&&o.data&&o.data.tq&&o.data.dog){
    const d=o.data,col=Array.isArray(d.collected)?d.collected:[];
    const tx=Number(d.tq.x)||0,tz=Number(d.tq.z)||0,dx=Number(d.dog.x)||0,dz=Number(d.dog.z)||0;
    if(col.every(i=>i>=0&&i<=7)&&Math.abs(tx)<=327&&Math.abs(tz)<=327&&Math.abs(dx)<=327&&Math.abs(dz)<=327){
      let mask=0;for(const i of col)mask|=(1<<i);
      const buf=new ArrayBuffer(21),dv=new DataView(buf);
      const fl=(d.playing?1:0)|(d.exitOpen?2:0)|(d.bag?4:0)|(((Number(d.phase)||0)&3)<<3)|((d.pf?1:0)<<5)|(((Number(d.lvl)||0)&3)<<6);
      const tyn=Math.atan2(Math.sin(Number(d.tq.yaw)||0),Math.cos(Number(d.tq.yaw)||0));
      const dyn=Math.atan2(Math.sin(Number(d.dog.yaw)||0),Math.cos(Number(d.dog.yaw)||0));
      dv.setUint8(0,MP_MAGIC);dv.setUint8(1,MP_OP_WORLD);dv.setUint8(2,fl);
      dv.setUint8(3,clamp(Math.round(Number(d.got)||0),0,255));
      dv.setUint8(4,clamp(Math.round(Number(d.stink)||0),0,100));
      dv.setUint8(5,clamp(Math.round(Number(d.stam)||0),0,100));
      dv.setUint8(6,mask);
      dv.setInt16(7,clamp(Math.round(tx*100),-32768,32767),true);
      dv.setInt16(9,clamp(Math.round(tz*100),-32768,32767),true);
      dv.setInt16(11,clamp(Math.round(tyn*10000),-31416,31416),true);
      dv.setUint8(13,Math.max(0,MP_TQ_STATES.indexOf(d.tq.state)));
      dv.setInt16(14,clamp(Math.round(dx*100),-32768,32767),true);
      dv.setInt16(16,clamp(Math.round(dz*100),-32768,32767),true);
      dv.setInt16(18,clamp(Math.round(dyn*10000),-31416,31416),true);
      dv.setUint8(20,Math.max(0,MP_DOG_STATES.indexOf(d.dog.state)));
      return{payload:buf,bytes:21,jsonBytes,format:'bin'};
    }
  }
  if(o.type==='collect'||o.type==='collect-request'){
    const d=o.data||{};
    const isReq=o.type==='collect-request'?1:0;
    const flags=isReq|(d.msg?2:0)|(d.col?4:0)|(d.dur?8:0)|(d.by?16:0);
    const body=[];
    body.push(new Uint8Array([
      flags,
      clamp(Number(d.phase)||0,0,255),
      clamp(Number(d.lvl)||0,0,255),
      clamp(Number(d.pf)||0,0,255),
      clamp(Number(d.index)||0,0,255),
      clamp(Number(d.got)||0,0,255)
    ]));
    if(d.msg)mpWriteStr(body,d.msg);
    if(d.col)mpWriteStr(body,d.col);
    if(d.dur!=null){const db=new Uint8Array(2);mpWriteU16(db,0,clamp(Math.round(Number(d.dur)*100),0,65535));body.push(db);}
    if(d.by)mpWriteStr(body,d.by);
    const buf=mpPackBuf([MP_MAGIC,MP_OP_COL],body);
    return{payload:buf,bytes:buf.byteLength,jsonBytes,format:'bin'};
  }
  const evtIdx=MP_EVT_NAMES.indexOf(o.type);
  if(evtIdx>=0){
    const d=o.data||{};
    const body=[];
    if(o.type==='lock-progress'){
      body.push(new Uint8Array([d.done?1:0]));
      mpWriteStr(body,d.id||'');
      mpWriteStr(body,d.name||'');
    }else if(o.type==='player-outcome'||(o.type==='game-event'&&d.kind==='end')){
      const subKind=o.type==='player-outcome'?0:1;
      const whyIdx=Math.max(0,MP_WHY_NAMES.indexOf(d.why||''));
      body.push(new Uint8Array([subKind,d.win?1:0,whyIdx]));
      if(whyIdx===0&&d.why)mpWriteStr(body,d.why);
    }else if(o.type==='scene-sync'){
      const scIdx=Math.max(0,MP_SCENE_NAMES.indexOf(d.scene||'play'));
      const fl=((Number(d.chap)||1)&7)|(((Number(d.phase)||0)&3)<<3)|(((Number(d.lvl)||1)&3)<<5)|((d.pf?1:0)<<7);
      const fl2=(d.gld?1:0)|(d.win?2:0);
      const whyIdx=Math.max(0,MP_WHY_NAMES.indexOf(d.why||''));
      body.push(new Uint8Array([scIdx,fl,fl2,whyIdx]));
      if(whyIdx===0&&d.why)mpWriteStr(body,d.why);
    }else if(o.type==='exit-reached'){
      body.push(new Uint8Array([clamp(Number(d.phase)||0,0,255),clamp(Number(d.lvl)||0,0,255),clamp(Number(d.pf)||0,0,255)]));
    }else if(o.type==='game-event'&&d.kind==='start'){
      body.push(new Uint8Array([2,clamp(Number(d.chap)||1,0,255),clamp(Number(d.phase)||0,0,255),clamp(Number(d.lvl)||0,0,255),clamp(Number(d.pf)||0,0,255)]));
    }
    const buf=mpPackBuf([MP_MAGIC,MP_OP_EVT,evtIdx],body);
    return{payload:buf,bytes:buf.byteLength,jsonBytes,format:'bin'};
  }
  if(o.type==='hello'||o.type==='joined'||o.type==='roster'||o.type==='peer-joined'){
    const sub=o.type==='hello'?0:o.type==='joined'?1:o.type==='roster'?2:3;
    const body=[];
    if(sub===0){
      mpWriteStr(body,o.name||'');
    }else if(sub===1){
      mpWriteStr(body,o.id||'');
      mpWriteStr(body,o.role||'player');
      body.push(new Uint8Array([o.cap==='∞'?1:0]));
      const list=Array.isArray(o.players)?o.players:[];
      body.push(new Uint8Array([list.length&255]));
      for(const p of list){
        mpWriteStr(body,p.id||'');
        mpWriteStr(body,p.name||'');
        body.push(new Uint8Array([clamp(Number(p.slot)||0,0,255)]));
      }
      const sc=o.scene;
      body.push(new Uint8Array([sc?1:0]));
      if(sc){
        const scIdx=Math.max(0,MP_SCENE_NAMES.indexOf(sc.scene||'play'));
        const fl=((Number(sc.chap)||1)&7)|(((Number(sc.phase)||0)&3)<<3)|(((Number(sc.lvl)||1)&3)<<5)|((sc.pf?1:0)<<7);
        body.push(new Uint8Array([scIdx,fl,sc.gld?1:0]));
      }
    }else if(sub===2){
      const list=Array.isArray(o.players)?o.players:[];
      body.push(new Uint8Array([list.length&255]));
      for(const p of list){
        mpWriteStr(body,p.id||'');
        mpWriteStr(body,p.name||'');
        body.push(new Uint8Array([clamp(Number(p.slot)||0,0,255)]));
      }
    }else if(sub===3){
      const p=o.player||{};
      mpWriteStr(body,p.id||'');
      mpWriteStr(body,p.name||'');
      body.push(new Uint8Array([clamp(Number(p.slot)||0,0,255)]));
    }
    const buf=mpPackBuf([MP_MAGIC,MP_OP_ROSTER,sub],body);
    return{payload:buf,bytes:buf.byteLength,jsonBytes,format:'bin'};
  }
  const canMap=mpCanMapKeys(o);
  const raw=_mpEnc.encode(canMap?JSON.stringify(mpMapKeys(o)):jsonStr);
  const out=new Uint8Array(raw.length+3);
  out[0]=MP_MAGIC;out[1]=MP_OP_DICT;out[2]=canMap?1:0;
  out.set(raw,3);
  return{payload:out.buffer,bytes:out.byteLength,jsonBytes,format:'bin'};
}

function mpDecodePacket(raw,senderPeerId,isHost){
  if(raw instanceof ArrayBuffer||ArrayBuffer.isView(raw)){
    const u8=raw instanceof ArrayBuffer?new Uint8Array(raw):new Uint8Array(raw.buffer,raw.byteOffset,raw.byteLength);
    if(u8.length>=2&&u8[0]===MP_MAGIC){
      const op=u8[1],dv=new DataView(u8.buffer,u8.byteOffset,u8.byteLength);
      if((op===MP_OP_PING||op===MP_OP_PONG)&&u8.length>=6){
        return{type:op===MP_OP_PING?'ping':'pong',ts:dv.getUint32(2,true)};
      }
      if(op===MP_OP_PLAYER&&u8.length>=13){
        const slot=u8[2];
        const id=isHost?senderPeerId:(MP.slotToPeer.get(slot)||senderPeerId);
        if(!id)return null;
        const fl=u8[9],pl=MP.players.get(id);
        return{
          type:'player-state',id,name:(pl&&pl.name)||'SOCK GOBLIN',
          x:dv.getInt16(3,true)/100,z:dv.getInt16(5,true)/100,yaw:dv.getInt16(7,true)/10000,
          bag:!!(fl&1),moving:!!(fl&2),phase:(fl>>2)&3,pf:(fl>>4)&1,lvl:(fl>>5)&3,
          stink:u8[10],stam:u8[11],got:u8[12]
        };
      }
      if(op===MP_OP_WORLD&&u8.length>=21){
        const fl=u8[2],mask=u8[6],collected=[];
        for(let i=0;i<8;i++)if(mask&(1<<i))collected.push(i);
        return{
          type:'host-world',
          data:{
            playing:!!(fl&1),exitOpen:!!(fl&2),bag:!!(fl&4),
            phase:(fl>>3)&3,pf:(fl>>5)&1,lvl:(fl>>6)&3,
            got:u8[3],stink:u8[4],stam:u8[5],collected,
            tq:{x:dv.getInt16(7,true)/100,z:dv.getInt16(9,true)/100,yaw:dv.getInt16(11,true)/10000,state:MP_TQ_STATES[u8[13]]||'patrol'},
            dog:{x:dv.getInt16(14,true)/100,z:dv.getInt16(16,true)/100,yaw:dv.getInt16(18,true)/10000,state:MP_DOG_STATES[u8[20]]||'patrol'}
          }
        };
      }
      if(op===MP_OP_COL&&u8.length>=8&&_mpDec){
        const st={pos:8};
        const flags=u8[2],phase=u8[3],lvl=u8[4],pf=u8[5],index=u8[6],got=u8[7];
        const data={phase,lvl,pf,index,got};
        if(flags&2)data.msg=mpReadStr(u8,st);
        if(flags&4)data.col=mpReadStr(u8,st);
        if(flags&8&&st.pos+1<u8.length){data.dur=mpReadU16(u8,st.pos)/100;st.pos+=2;}
        if(flags&16)data.by=mpReadStr(u8,st);
        return{type:(flags&1)?'collect-request':'collect',data};
      }
      if(op===MP_OP_EVT&&u8.length>=3&&_mpDec){
        const evtName=MP_EVT_NAMES[u8[2]];
        if(!evtName)return null;
        const st={pos:3},data={};
        if(evtName==='lock-progress'&&st.pos<u8.length){
          data.done=!!u8[st.pos++];
          data.id=mpReadStr(u8,st);
          data.name=mpReadStr(u8,st);
        }else if((evtName==='player-outcome'||evtName==='game-event')&&st.pos+2<u8.length){
          const subKind=u8[st.pos++];
          if(subKind===2&&st.pos+3<u8.length){
            data.kind='start';
            data.chap=u8[st.pos++];data.phase=u8[st.pos++];data.lvl=u8[st.pos++];data.pf=u8[st.pos++];
          }else{
            if(subKind===1)data.kind='end';
            data.win=!!u8[st.pos++];
            const whyIdx=u8[st.pos++];
            data.why=whyIdx>0?(MP_WHY_NAMES[whyIdx]||mpReadStr(u8,st)):'';
          }
        }else if(evtName==='scene-sync'&&st.pos+3<u8.length){
          const scName=MP_SCENE_NAMES[u8[st.pos++]]||'play';
          const fl=u8[st.pos++],fl2=u8[st.pos++],whyIdx=u8[st.pos++];
          data.scene=scName;
          data.chap=fl&7;data.phase=(fl>>3)&3;data.lvl=(fl>>5)&3;data.pf=!!(fl&128);
          data.gld=!!(fl2&1);
          if(fl2&2)data.win=true;
          if(whyIdx>0)data.why=MP_WHY_NAMES[whyIdx]||mpReadStr(u8,st);
        }else if(evtName==='exit-reached'&&st.pos+2<u8.length){
          data.phase=u8[st.pos++];data.lvl=u8[st.pos++];data.pf=u8[st.pos++];
        }
        return{type:evtName,data};
      }
      if(op===MP_OP_ROSTER&&u8.length>=3&&_mpDec){
        const sub=u8[2],st={pos:3};
        if(sub===0)return{type:'hello',name:mpReadStr(u8,st)};
        if(sub===1||sub===2){
          const out={type:sub===1?'joined':'roster'};
          if(sub===1){out.id=mpReadStr(u8,st);out.role=mpReadStr(u8,st);out.cap=(st.pos<u8.length&&u8[st.pos++])?'∞':8;}
          const cnt=st.pos<u8.length?u8[st.pos++]:0;
          const players=[];
          for(let i=0;i<cnt;i++){
            const pid=mpReadStr(u8,st),pname=mpReadStr(u8,st),slot=st.pos<u8.length?u8[st.pos++]:0;
            players.push({id:pid,name:pname,slot});
          }
          out.players=players;
          if(sub===1&&st.pos<u8.length&&u8[st.pos++]){
            const scName=MP_SCENE_NAMES[st.pos<u8.length?u8[st.pos++]:0]||'play';
            const fl=st.pos<u8.length?u8[st.pos++]:0;
            const gld=st.pos<u8.length?!!u8[st.pos++]:false;
            out.scene={scene:scName,chap:fl&7,phase:(fl>>3)&3,lvl:(fl>>5)&3,pf:!!(fl&128),gld};
          }
          return out;
        }
        if(sub===3){
          const pid=mpReadStr(u8,st),pname=mpReadStr(u8,st),slot=st.pos<u8.length?u8[st.pos++]:0;
          return{type:'peer-joined',player:{id:pid,name:pname,slot}};
        }
      }
      if(op===MP_OP_DICT&&u8.length>=3&&_mpDec){
        try{
          const parsed=JSON.parse(_mpDec.decode(u8.subarray(3)));
          return u8[2]===1?mpUnmapKeys(parsed):parsed;
        }catch(e){return null;}
      }
      return null;
    }
    if(_mpDec){
      try{return JSON.parse(_mpDec.decode(u8));}catch(e){return null;}
    }
    return null;
  }
  if(typeof raw==='string'){
    try{return JSON.parse(raw);}catch(e){return null;}
  }
  return(raw&&typeof raw==='object')?raw:null;
}

function mpMeasureRaw(raw){
  if(raw instanceof ArrayBuffer||ArrayBuffer.isView(raw))return raw.byteLength;
  if(typeof raw==='string')return mpUtf8Len(raw);
  try{return mpUtf8Len(JSON.stringify(raw));}catch(e){return 0;}
}
function mpPruneLog(log,now){
  const cutoff=now-1000;
  let i=0;while(i<log.length&&log[i].t<cutoff)i++;
  if(i>0)log.splice(0,i);
}
function mpRecordTx(enc,type){
  const now=performance.now();
  MP.txLog.push({t:now,b:enc.bytes});
  mpPruneLog(MP.txLog,now);
  MP.stats.txPackets++;
  MP.stats.txBytes+=enc.bytes;
  MP.stats.txJsonEquiv+=enc.jsonBytes;
  if(type!=='ping'&&type!=='pong'){
    MP.stats.lastTxBytes=enc.bytes;
    MP.stats.lastTxJson=enc.jsonBytes;
    MP.stats.lastTxFormat=enc.format;
  }
}
function mpRecordRx(bytes){
  const now=performance.now();
  MP.rxLog.push({t:now,b:bytes});
  mpPruneLog(MP.rxLog,now);
  MP.stats.rxPackets++;
  MP.stats.rxBytes+=bytes;
}
function mpGetRates(now){
  const tNow=now||performance.now();
  mpPruneLog(MP.txLog,tNow);
  mpPruneLog(MP.rxLog,tNow);
  let up=0,dn=0;
  for(let i=0;i<MP.txLog.length;i++)up+=MP.txLog[i].b;
  for(let i=0;i<MP.rxLog.length;i++)dn+=MP.rxLog[i].b;
  return{upKB:up/1024,downKB:dn/1024};
}
function mpRecordPong(peerId,ts){
  const nowU32=Math.round(performance.now())>>>0;
  const rtt=(nowU32-((Number(ts)||0)>>>0))>>>0;
  if(rtt>60000)return;
  MP.pingMap.set(peerId||'host',rtt);
  let sum=0;for(const v of MP.pingMap.values())sum+=v;
  const avg=sum/MP.pingMap.size;
  MP.pingMs=MP.pingMs==null?avg:MP.pingMs*0.6+avg*0.4;
}
function mpRawSend(conn,o){
  if(!conn||!conn.open)return;
  const enc=mpEncodePacket(o,MP.role!=='host');
  try{conn.send(enc.payload);}catch(e){return;}
  mpRecordTx(enc,o.type);
}
function mpHandleRawData(conn,raw,isHost){
  if(typeof Blob!=='undefined'&&raw instanceof Blob){
    raw.arrayBuffer().then(ab=>mpHandleRawData(conn,ab,isHost)).catch(()=>{});
    return;
  }
  mpRecordRx(mpMeasureRaw(raw));
  const m=mpDecodePacket(raw,conn&&conn.peer,isHost);
  if(!m||typeof m!=='object')return;
  if(m.type==='ping'){mpRawSend(conn,{type:'pong',ts:m.ts});return;}
  if(m.type==='pong'){mpRecordPong(conn&&conn.peer,m.ts);return;}
  if(isHost)mpHostMessage(conn,m);
  else mpReceive(m);
}
const mpStatus=s=>{const e=$('mpstatus');if(e)e.textContent=s};
function mpCode(){return Math.random().toString(36).slice(2,8).toUpperCase()}
const mpRandomName = () => {
  const first = ['Sock', 'Sneaky', 'Frosty', 'Jolly', 'Wobbly'];
  const second = ['Goblin', 'Bandit', 'Noodle', 'Penguin', 'Gremlin'];
  return first[Math.random() * first.length | 0] +
    second[Math.random() * second.length | 0] +
    (10 + Math.random() * 90 | 0);
};

if (!$('mpname').value) $('mpname').value = mpRandomName();

function mpGetName() {
  return $('mpname').value.trim().slice(0, 40) || mpRandomName();
}
function mpSend(o){
 if(!MP.active)return;
 if(MP.role==='host'){
  for(const c of MP.conns.values())if(c.open)mpRawSend(c,o);
 }else if(MP.hostConn&&MP.hostConn.open){
  if(o.type==='collect')mpRawSend(MP.hostConn,{...o,type:'collect-request'});
  else mpRawSend(MP.hostConn,o);
 }
}
function mpMakeAvatar(name){
 const g=new THREE.Group();
 const labelTxt=String(name||'SOCK GOBLIN').trim().slice(0,40)||'SOCK GOBLIN';
 let h=0;for(let i=0;i<labelTxt.length;i++)h=(h*31+labelTxt.charCodeAt(i))%360;
 const baseColor=new THREE.Color().setHSL(h/360,.72,.54);
 const shirtMat=new THREE.MeshStandardMaterial({color:baseColor,roughness:.75});
 const pantsMat=new THREE.MeshStandardMaterial({color:0x23344a,roughness:.85});
 const bootMat=new THREE.MeshStandardMaterial({color:0x151821,roughness:.9});
 const skinMat=new THREE.MeshStandardMaterial({color:0xf0c8a0,roughness:.7});
 const darkMat=new THREE.MeshStandardMaterial({color:0x141018,roughness:.8});
 const packMat=new THREE.MeshStandardMaterial({color:0x2f3542,roughness:.85});
 const hatRed=new THREE.MeshStandardMaterial({color:0xd8202a,roughness:.7});
 const hatWhite=new THREE.MeshStandardMaterial({color:0xf7f7ff,roughness:.6});

 const charGroup=new THREE.Group();g.add(charGroup);

 // Torso, belt & backpack (local -Z is forward)
 const body=new THREE.Mesh(new THREE.BoxGeometry(.56,.74,.36),shirtMat);body.position.y=1.05;charGroup.add(body);
 const belt=new THREE.Mesh(new THREE.BoxGeometry(.58,.09,.38),darkMat);belt.position.y=.72;charGroup.add(belt);
 const buckle=new THREE.Mesh(new THREE.BoxGeometry(.14,.11,.04),new THREE.MeshStandardMaterial({color:0xffd24a,roughness:.4}));buckle.position.set(0,.72,-.19);charGroup.add(buckle);
 const pack=new THREE.Mesh(new THREE.BoxGeometry(.42,.54,.22),packMat);pack.position.set(0,1.08,.25);charGroup.add(pack);

 // Hip-pivoted articulated legs
 function makeLeg(side){
  const hip=new THREE.Group();hip.position.set(side*.15,.68,0);
  const leg=new THREE.Mesh(new THREE.BoxGeometry(.20,.50,.22),pantsMat);leg.position.y=-.25;hip.add(leg);
  const boot=new THREE.Mesh(new THREE.BoxGeometry(.22,.16,.30),bootMat);boot.position.set(0,-.56,-.04);hip.add(boot);
  charGroup.add(hip);return hip;
 }
 const legL=makeLeg(-1),legR=makeLeg(1);

 // Shoulder-pivoted articulated arms
 function makeArm(side){
  const sh=new THREE.Group();sh.position.set(side*.39,1.36,0);
  const sleeve=new THREE.Mesh(new THREE.BoxGeometry(.17,.44,.18),shirtMat);sleeve.position.y=-.22;sh.add(sleeve);
  const hand=new THREE.Mesh(new THREE.BoxGeometry(.14,.14,.15),skinMat);hand.position.y=-.49;sh.add(hand);
  charGroup.add(sh);return sh;
 }
 const armL=makeArm(-1),armR=makeArm(1);

 // Sculpted non-spherical animated head pivoted at the neck
 const headGroup=new THREE.Group();headGroup.position.set(0,1.46,0);charGroup.add(headGroup);
 const cranium=new THREE.Mesh(new THREE.CylinderGeometry(.21,.25,.28,12),skinMat);cranium.position.y=.18;headGroup.add(cranium);
 const browCap=new THREE.Mesh(new THREE.SphereGeometry(.22,12,8,0,Math.PI*2,0,Math.PI*.55),skinMat);browCap.scale.set(.96,.72,1.05);browCap.position.y=.30;headGroup.add(browCap);
 const jaw=new THREE.Mesh(new THREE.BoxGeometry(.35,.15,.34),skinMat);jaw.position.set(0,.07,-.01);headGroup.add(jaw);
 const nose=new THREE.Mesh(new THREE.BoxGeometry(.06,.08,.08),new THREE.MeshStandardMaterial({color:0xdfa575,roughness:.7}));nose.position.set(0,.16,-.21);headGroup.add(nose);
 const mouth=new THREE.Mesh(new THREE.BoxGeometry(.13,.03,.03),new THREE.MeshStandardMaterial({color:0x8a3030}));mouth.position.set(0,.07,-.19);headGroup.add(mouth);
 [-1,1].forEach(s=>{
  const ear=new THREE.Mesh(new THREE.BoxGeometry(.06,.11,.08),skinMat);ear.position.set(s*.22,.18,0);headGroup.add(ear);
  const eye=new THREE.Mesh(new THREE.BoxGeometry(.05,.06,.03),darkMat);eye.position.set(s*.09,.20,-.20);headGroup.add(eye);
  const brow=new THREE.Mesh(new THREE.BoxGeometry(.08,.025,.03),darkMat);brow.position.set(s*.09,.25,-.20);brow.rotation.z=-s*.12;headGroup.add(brow);
 });

 // Festive Santa beanie
 const hatTrim=new THREE.Mesh(new THREE.CylinderGeometry(.27,.27,.08,14),hatWhite);hatTrim.position.y=.33;headGroup.add(hatTrim);
 const hatCone=new THREE.Mesh(new THREE.ConeGeometry(.26,.42,12),hatRed);hatCone.position.set(0,.51,.05);hatCone.rotation.x=.28;headGroup.add(hatCone);
 const hatPom=new THREE.Mesh(new THREE.SphereGeometry(.075,8,8),hatWhite);hatPom.position.set(0,.70,.16);headGroup.add(hatPom);

 // Present disguise mesh when teammate presses B
 const giftGroup=new THREE.Group();giftGroup.visible=false;g.add(giftGroup);
 const gRed=new THREE.MeshStandardMaterial({color:0xd8202a,emissive:0x330508,roughness:.5});
 const gGold=new THREE.MeshStandardMaterial({color:0xffd24a,emissive:0x6a4a00,roughness:.5});
 const gBox=new THREE.Mesh(new THREE.BoxGeometry(.95,.8,.95),gRed);gBox.position.y=.4;giftGroup.add(gBox);
 const gLid=new THREE.Mesh(new THREE.BoxGeometry(1.04,.18,1.04),gRed);gLid.position.y=.88;giftGroup.add(gLid);
 const gRib1=new THREE.Mesh(new THREE.BoxGeometry(.18,1.0,1.07),gGold);gRib1.position.y=.5;giftGroup.add(gRib1);
 const gRib2=new THREE.Mesh(new THREE.BoxGeometry(1.07,1.0,.18),gGold);gRib2.position.y=.5;giftGroup.add(gRib2);

 // Enable shadow casting/receiving for v6's ray-traced/shadow pipeline
 if(typeof setShadowTree==='function'){
  setShadowTree(charGroup,true,true);
  setShadowTree(giftGroup,true,true);
 }

 // Nametag supporting up to 40 characters
 const tag=document.createElement('canvas');tag.width=1536;tag.height=256;const cx=tag.getContext('2d');
 cx.clearRect(0,0,1536,256);
 let fontSize=84;
 cx.font=`bold ${fontSize}px "Trebuchet MS",Verdana,sans-serif`;
 const measured=cx.measureText(labelTxt).width;
 if(measured>1420){fontSize=Math.max(36,Math.floor(fontSize*1420/measured));cx.font=`bold ${fontSize}px "Trebuchet MS",Verdana,sans-serif`;}
 cx.textAlign='center';cx.textBaseline='middle';
 cx.lineJoin='round';cx.lineWidth=Math.max(8,Math.round(fontSize*.17));cx.strokeStyle='rgba(0,0,0,0.88)';
 cx.strokeText(labelTxt,768,128);
 cx.fillStyle='#ffe14a';
 cx.fillText(labelTxt,768,128);
 const tex=new THREE.CanvasTexture(tag);
 tex.minFilter=THREE.LinearFilter;tex.magFilter=THREE.LinearFilter;tex.anisotropy=4;tex.needsUpdate=true;
 const sp=new THREE.Sprite(new THREE.SpriteMaterial({map:tex,transparent:true,depthTest:true,fog:false}));
 sp.layers.set(1);sp.scale.set(4.0,.68,1);sp.position.y=2.45;g.add(sp);

 g.userData={charGroup,giftGroup,body,legL,legR,armL,armR,headGroup,walk:0,idlePhase:Math.random()*6.28,prevX:null,prevZ:null};
 g.visible=false;scene.add(g);return g;
}
function mpRoster(list){
 const keep=new Set();
 if(list&&list.length){
  MP.peerIds.clear();MP.slotToPeer.clear();
  for(const p of list){
   if(p&&p.id!=null&&typeof p.slot==='number'){MP.peerIds.set(p.id,p.slot);MP.slotToPeer.set(p.slot,p.id);}
  }
 }for(const p of list||[]){if(p.id===MP.id)continue;keep.add(p.id);MP.players.set(p.id,p);if(!MP.avatars.has(p.id))MP.avatars.set(p.id,mpMakeAvatar(p.name));}
 for(const [id,g] of MP.avatars){if(!keep.has(id)){scene.remove(g);MP.avatars.delete(id);MP.players.delete(id);MP.targets.delete(id);}}
 const n=(list&&list.length)?list.length:(MP.players.size+1);const tr=MP.transport?` · ${MP.transport}`:'';mpStatus(`${MP.role==='host'?'YOU ARE THE HOST':'CONNECTED'} · ${n}/${MP.unlimited?'∞':8} sock goblins · Room ${MP.room}${tr}`);
}
function mpPlayerState(m) {
  if (!m.id || m.id === MP.id) return;

  const p = MP.players.get(m.id) || {id:m.id};
  const cleanName = String(m.name || p.name || 'SOCK GOBLIN').trim().slice(0, 40) || 'SOCK GOBLIN';
  Object.assign(p, m, {name: cleanName});
  MP.players.set(m.id, p);

  if (!p.bag && tq.sawMorphBy) tq.sawMorphBy.delete(m.id);

  let g = MP.avatars.get(m.id);

  // Rebuild the avatar if its name changes.
  if (g && p._avatarName !== cleanName) {
    scene.remove(g);
    MP.avatars.delete(m.id);
    g = null;
  }

  if (!g) {
    g = mpMakeAvatar(cleanName);
    MP.avatars.set(m.id, g);
    p._avatarName = cleanName;
  }

  if (g.userData.prevX === null) {
    g.position.set(Number(m.x) || 0, 0, Number(m.z) || 0);
    g.rotation.y = Number(m.yaw) || 0;
    g.userData.prevX = g.position.x;
    g.userData.prevZ = g.position.z;
  }

  const sameFloor = phase !== 3 || m.pf === undefined || Number(m.pf) === pf;
  g.visible = playing && !intro && !cut && !fin && sameFloor;

  MP.targets.set(m.id, {
    x: Number(m.x) || 0,
    z: Number(m.z) || 0,
    yaw: Number(m.yaw) || 0,
    bag: !!m.bag,
    moving: !!m.moving
  });

  if (g.userData.charGroup && g.userData.giftGroup) {
    g.userData.charGroup.visible = !m.bag;
    g.userData.giftGroup.visible = !!m.bag;
  }
}

function mpInterpolate(dt) {
  const a = 1 - Math.exp(-14 * dt);

  for (const [id, target] of MP.targets) {
    const g = MP.avatars.get(id);
    if (!g) continue;

    const ox = g.position.x, oz = g.position.z;
    g.position.x += (target.x - g.position.x) * a;
    g.position.z += (target.z - g.position.z) * a;

    const delta = Math.atan2(
      Math.sin(target.yaw - g.rotation.y),
      Math.cos(target.yaw - g.rotation.y)
    );

    g.rotation.y += delta * a;

    const u = g.userData;
    if (u && u.legL && u.legR && u.headGroup) {
      const stepDist = Math.hypot(g.position.x - ox, g.position.z - oz);
      const speed = dt > 0 ? stepDist / dt : 0;
      const isWalking = speed > 0.25 || (target.moving && stepDist > 0.002);

      if (isWalking) {
        u.walk += dt * Math.max(speed * 2.3, 8.5);
        const swing = Math.sin(u.walk) * 0.68;
        u.legL.rotation.x = swing;
        u.legR.rotation.x = -swing;
        u.armL.rotation.x = -swing * 0.75;
        u.armR.rotation.x = swing * 0.75;
        u.charGroup.position.y = Math.abs(Math.sin(u.walk)) * 0.07;
        u.headGroup.rotation.x = Math.sin(u.walk * 2) * 0.08;
        u.headGroup.rotation.z = Math.cos(u.walk) * 0.07;
        u.headGroup.rotation.y = Math.sin(u.walk * 0.5) * 0.12;
        if (target.bag && u.giftGroup) {
          u.giftGroup.position.y = Math.abs(Math.sin(u.walk * 1.4)) * 0.3;
        }
      } else {
        const settle = Math.min(1, dt * 10);
        u.legL.rotation.x *= (1 - settle);
        u.legR.rotation.x *= (1 - settle);
        u.armL.rotation.x += (Math.sin(t * 2 + u.idlePhase) * 0.06 - u.armL.rotation.x) * settle;
        u.armR.rotation.x += (-Math.sin(t * 2 + u.idlePhase) * 0.06 - u.armR.rotation.x) * settle;
        u.charGroup.position.y *= (1 - settle);
        u.headGroup.rotation.y = Math.sin(t * 1.6 + u.idlePhase) * 0.22;
        u.headGroup.rotation.z = Math.sin(t * 1.1 + u.idlePhase) * 0.05;
        u.headGroup.rotation.x = Math.sin(t * 2.1 + u.idlePhase) * 0.04;
        if (u.giftGroup) u.giftGroup.position.y *= (1 - settle);
      }
      u.prevX = g.position.x;
      u.prevZ = g.position.z;
    }
  }

  // Smooth the host-controlled enemies on clients.
  if (typeof MP !== 'undefined' && MP.active && MP.role !== 'host') {
    for (const key of ['tq', 'dog']) {
      const target = MP.enemyTargets[key];
      if (!target) continue;

      const enemy = key === 'tq' ? tq : dog;
      const dx = (target.x - enemy.x) * a;
      const dz = (target.z - enemy.z) * a;
      const stepDist = Math.hypot(dx, dz);

      enemy.x += dx;
      enemy.z += dz;
      enemy.walk += stepDist;

      enemy.g.position.set(enemy.x, 0, enemy.z);

      const delta = Math.atan2(
        Math.sin(target.yaw - enemy.g.rotation.y),
        Math.cos(target.yaw - enemy.g.rotation.y)
      );

      enemy.g.rotation.y += delta * a;

      const approxSpeed = stepDist / Math.max(dt, 0.001);
      if (key === 'tq') {
        animateBiped(tq, tq.walk, approxSpeed, t, tq.wife, false);
        tq.clouds.forEach((c, i) => {
          const an = t * 1.5 + i * .9;
          c.position.set(.65 + Math.cos(an) * .5, 1.1 + Math.sin(an * 1.3) * .4, .9 + Math.sin(an) * .5);
          c.scale.setScalar(1 + .3 * Math.sin(t * 3 + i));
        });
      } else {
        animateDog(dog, approxSpeed, t);
      }
    }
  }
}

function mpRunScene(s){
  if(!s)return;
  const nextChap=Number(s.chap)||1;
  const nextPhase=Number(s.phase)||0;
  const nextLvl=Number(s.lvl)||1;
  const nextGld=!!s.gld;
  if(s.scene==='play'&&playing&&!intro&&!cut&&!fin&&phase===3&&nextPhase===3&&lvl===nextLvl&&s.pf!==undefined&&pf!==Number(s.pf)){
    pf=Number(s.pf);buildWorld(3);
    (lvl===2?pparts:pbooks).forEach(k=>{k.g.visible=!k.got&&k.fl===pf});
    exitG.visible=exitOpen&&pf===xf();$('count').textContent=cnt();
    if(MP.world)mpApplyWorld(MP.world);
    return;
  }
  mpClearScenes();
  chap=nextChap;
  phase=nextPhase;
  lvl=nextLvl;
  gld=nextGld;
  if(s.scene==='intro'){menu=false;startIntro();}
  else if(s.scene==='c2'){chap=2;lvl=1;gld=false;menu=false;startC2();}
  else if(s.scene==='twist'){reset();playing=false;twist();}
  else if(s.scene==='gate'){reset();toStreet();}
  else if(s.scene==='dm'){startDm();}
  else if(s.scene==='gl'){startGlide();}
  else if(s.scene==='end1'){startEnd();}
  else if(s.scene==='end2'){startEnd2();}
  else if(s.scene==='end-screen'){end(!!s.win,s.why,true);}
  else{
    reset();
    if(s.pf!==undefined&&phase===3&&pf!==Number(s.pf)){
      pf=Number(s.pf);buildWorld(3);
      (lvl===2?pparts:pbooks).forEach(k=>{k.g.visible=!k.got&&k.fl===pf});
      exitG.visible=exitOpen&&pf===xf();$('count').textContent=cnt();
    }
    if(MP.world)mpApplyWorld(MP.world);
  }
}
function mpApplyWorld(d) {
  if (!d) return;
  MP.world = d;
  if (d.tq && MP.role !== 'host') MP.enemyTargets.tq = d.tq;
  if (d.dog && MP.role !== 'host') MP.enemyTargets.dog = d.dog;
  if (Array.isArray(d.collected) && d.phase === phase && d.lvl === lvl && d.pf === pf) {
    for (const idx of d.collected) {
      const it = items[idx];
      if (it && !it.got) {
        it.got = true;
        it.g.visible = false;
      }
    }
    const actualGot = items.filter(it => it.got).length;
    if (actualGot > got) {
      got = Math.min(5, actualGot);
      $('count').textContent = cnt();
    }
    if (got >= 5 && !exitOpen) {
      exitOpen = true;
      refreshObj();
      exitG.visible = phase !== 3 || pf === xf();
      if (phase === 3 && lvl !== 2) scareOff();
    }
  }
}
function mpReceive(m){
 if(m.type==='error'){mpStatus(m.message);return;}
 if(m.type==='joined'){
  MP.id=m.id;MP.role=m.role;MP.unlimited=m.cap==='∞';
  mpRoster(m.players||[{id:MP.id,name:MP.name}]);
  if(m.scene&&MP.role!=='host')mpRunScene(m.scene);
  if(m.world)mpApplyWorld(m.world);
  return;
 }
 if(m.type==='roster'){mpRoster(m.players);return;}
 if(m.type==='peer-joined'){const n=MP.players.size+1;const tr=MP.transport?` · ${MP.transport}`:'';mpStatus(`${m.player.name} joined · ${n}/${MP.unlimited?'∞':8} sock goblins · Room ${MP.room}${tr}`);return;}
 if(m.type==='player-state'){mpPlayerState(m);return;}
 if(m.type==='host-world'){mpApplyWorld(m.data);return;}
 if(m.type==='client-caught'){
  if(MP.role!=='host'){
   const d=m.data||{};
   paused=false;
   if($('pause'))$('pause').style.display='none';
   if(!d.id||d.id===MP.id)end(false,d.why||'',true);
  }
  return;
 }
 if(m.type==='retry'){
  if(MP.role!=='host')mpDoRetry();
  return;
 }
 if(m.type==='retry-request'&&MP.role==='host'){
  mpSend({type:'retry'});
  mpDoRetry();
  return;
 }
 if(m.type==='you-are-host'){MP.role='host';const n=MP.players.size+1;const tr=MP.transport?` · ${MP.transport}`:'';mpStatus(`YOU ARE THE HOST · ${n}/${MP.unlimited?'∞':8} sock goblins · Room ${MP.room}${tr}`);return;}
 if(m.type==='scene-sync'&&MP.role!=='host'){mpRunScene(m.data);return;}
 if(m.type==='collect-request'&&MP.role==='host'){
  const d=m.data||{};
  if(d.phase===phase&&d.lvl===lvl&&d.pf===pf){
   const it=items[d.index];
   if(it&&!it.got){
    it.got=true;it.g.visible=false;got=Math.min(5,got+1);$('count').textContent=cnt();
    const who=d.by||'A teammate';
    const popupTxt=got===5
      ?(phase===3?(lvl===2?'Glider ready! Reach the window on the 5th floor!':'All 5 books! Get out through the east door downstairs!'):phase===1?'All 5 keys! Escape through the east gate!':'All 5 socks! Reach the green door!')
      :(`${who} found ${(phase===3?(lvl===2?'Part ':'Book '):phase===1?'Key ':'Sock ')}${got} / 5!`);
    const popupCol=got===5?'#4dff6a':'#5ef0ff';
    const popupDur=got===5?4:2.4;
    if(phase===3)scareOff();
    if(got===5){exitOpen=true;refreshObj();exitG.visible=phase!==3||pf===xf();}
    say(popupTxt,popupCol,popupDur);
    beep(880,.2,'triangle',.08);
    mpSend({type:'collect',data:{phase,lvl,pf,index:d.index,got,by:who,msg:popupTxt,col:popupCol,dur:popupDur}});
   }
  }
  return;
 }
 if(m.type==='collect'){
  const d=m.data||{};
  const key=[d.phase,d.lvl,d.pf,d.index].join(':');
  if(MP.seen.has(key))return;
  MP.seen.add(key);
  if(d.phase!==phase||d.lvl!==lvl||d.pf!==pf)return;
  const it=items[d.index];
  if(it&&!it.got){it.got=true;it.g.visible=false;}
  got=Math.max(got,Math.min(5,Number(d.got)||got+1));
  $('count').textContent=cnt();
  if(phase===3)scareOff();
  if(got>=5){exitOpen=true;refreshObj();exitG.visible=phase!==3||pf===xf();}
  const who=d.by||'A teammate';
  const fallbackTxt=got===5
    ?(phase===3?(lvl===2?'Glider ready! Reach the window on the 5th floor!':'All 5 books! Get out through the east door downstairs!'):phase===1?'All 5 keys! Escape through the east gate!':'All 5 socks! Reach the green door!')
    :(`${who} found ${(phase===3?(lvl===2?'Part ':'Book '):phase===1?'Key ':'Sock ')}${got} / 5!`);
  say(d.msg||fallbackTxt,d.col||(got>=5?'#4dff6a':'#5ef0ff'),d.dur||(got>=5?4:2.4));
  beep(880,.2,'triangle',.08);
  return;
 }
 if(m.type==='start-lock'){
  if(phase===2&&playing&&!lk)startMyLock(true);
  if(MP.role==='host'){
   for(const c of MP.conns.values())if(c.open)mpRawSend(c,{type:'start-lock'});
  }
  return;
 }
 if(m.type==='lock-progress'){
  const d=m.data||{};
  if(d.done&&d.id)MP.lockDone.add(d.id);
  const total=MP.players.size+1;
  const doneCnt=MP.lockDone.size;
  if(lk&&lk.done)$('lkh').textContent=`Your lock is open! Waiting for squad (${doneCnt}/${total})…`;
  say(`${d.name||'A teammate'} picked their lock (${doneCnt}/${total})!`,'#9dff4a',2);
  if(MP.role==='host'){
   for(const c of MP.conns.values())if(c.open)mpRawSend(c,m);
   if(mpAllLocksDone()){
    mpSend({type:'all-locks-done'});
    mpFinishGroupLock();
   }
  }
  return;
 }
 if(m.type==='all-locks-done'){
  mpFinishGroupLock();
  return;
 }
 if(m.type==='exit-reached'&&MP.role==='host'){
  if(exitOpen&&(phase!==3||pf===xf())){
   if(phase===3){if(lvl===2)startGlide();else startDm();}else if(phase===1)toStreet();else{playing=false;twist();}
  }
  return;
 }
 if(m.type==='player-outcome'&&MP.role==='host'){
  const d=m.data||{};
  if(playing||fin||cut)end(!!d.win,d.why);
  return;
 }
 if(m.type==='game-event'&&m.data?.kind==='start'&&MP.role!=='host'){
  mpRunScene({scene:'play',chap:m.data.chap||1,phase:m.data.phase,lvl:m.data.lvl,pf:m.data.pf});
  return;
 }
 if(m.type==='game-event'&&m.data?.kind==='end'){
  paused=false;
  if($('pause'))$('pause').style.display='none';
  end(!!m.data.win,m.data.why,true);
 }
}
function mpCleanup(){
 MP.active=false;MP.transport='';
 MP.lastPing=0;MP.pingMs=null;MP.pingMap.clear();
 MP.peerIds.clear();MP.slotToPeer.clear();
 MP.txLog.length=0;MP.rxLog.length=0;
 if(MP.connectTimer){clearTimeout(MP.connectTimer);MP.connectTimer=null;}
 for(const c of MP.conns.values())try{c.close()}catch{}
 MP.conns.clear();MP.hostConn=null;
 if(MP.peer){try{MP.peer.destroy()}catch{} MP.peer=null;}
 for(const g of MP.avatars.values())scene.remove(g);
 MP.avatars.clear();MP.players.clear();MP.targets.clear();MP.lockDone.clear();
}
function mpHostMessage(conn,m){
 if(!m||typeof m!=='object')return;
 if(m.type==='hello'){
  if(!MP.unlimited&&MP.players.size>=7){mpRawSend(conn,{type:'error',message:'This room is full (8 players maximum).'});setTimeout(()=>conn.close(),150);return;}
  const slot=mpAllocSlot(conn.peer);
  const player={
      id:conn.peer,
      name:String(m.name || 'SOCK GOBLIN').slice(0,40),
      slot
  };
  MP.players.set(conn.peer,player);
  const roster=[
    {id:MP.id,name:MP.name,slot:0},
    ...Array.from(MP.players.values())
  ];
  const curScene=MP.currentScene||(playing||intro||cut||fin?{scene:intro?'intro':fin?(fin.ch2?'end2':'end1'):cut?(cut.k==='c2'?'c2':cut.k==='dm'?'dm':cut.k==='gl'?'gl':cut.k==='gate'?'gate':'twist'):'play',chap,phase,lvl,pf,gld}:null);
  mpRawSend(conn,{type:'joined',id:conn.peer,role:'player',cap:MP.unlimited?'∞':8,players:roster,world:MP.world,scene:curScene});
  for(const c of MP.conns.values())if(c!==conn&&c.open)mpRawSend(c,{type:'roster',players:roster});
  MP.conns.set(conn.peer,conn);
  mpRawSend(conn,{type:'roster',players:roster});
  mpRoster(roster);
  return;
 }
 if(m.type==='player-state'){
  const player = MP.players.get(conn.peer);
  const state = {...m,id:conn.peer,name:player?.name || 'SOCK GOBLIN'};
  mpReceive(state);
  for (const c of MP.conns.values()) {
    if (c !== conn && c.open) mpRawSend(c,state);
  }
  return;
 }
 if(m.type==='collect-request'||m.type==='start-lock'||m.type==='lock-progress'||m.type==='exit-reached'||m.type==='player-outcome'||m.type==='retry-request'){
  mpReceive(m);
  return;
 }
}
const DEFAULT_TURN_SERVERS=[
  // you would put something here but i would give creds for my friends outside
];
(function loadTurnPrefs(){
 try{
  const sv=JSON.parse(localStorage.getItem('wrath.turn')||'null');
  if(!sv||typeof sv!=='object')return;
  if($('mpturnurl')&&typeof sv.url==='string')$('mpturnurl').value=sv.url;
  if($('mpturnuser')&&typeof sv.user==='string')$('mpturnuser').value=sv.user;
  if($('mpturnpass')&&typeof sv.pass==='string')$('mpturnpass').value=sv.pass;
  if($('mpforcerelay'))$('mpforcerelay').checked=!!sv.forceRelay;
 }catch(e){}
})();
function saveTurnPrefs(){
 try{
  localStorage.setItem('wrath.turn',JSON.stringify({
   url:$('mpturnurl')?$('mpturnurl').value.trim():'',
   user:$('mpturnuser')?$('mpturnuser').value.trim():'',
   pass:$('mpturnpass')?$('mpturnpass').value:'',
   forceRelay:!!($('mpforcerelay')&&$('mpforcerelay').checked)
  }));
 }catch(e){}
}
function mpBuildIceConfig(){
 saveTurnPrefs();
 const rawUrl=$('mpturnurl')?$('mpturnurl').value.trim():'';
 const user=$('mpturnuser')?$('mpturnuser').value.trim():'';
 const pass=$('mpturnpass')?$('mpturnpass').value:'';
 const forceRelay=!!($('mpforcerelay')&&$('mpforcerelay').checked);
 const iceServers=[
  {urls:'stun:stun.l.google.com:19302'},
  {urls:'stun:stun.cloudflare.com:3478'}
 ];
 if(rawUrl){
  const urls=rawUrl.split(/[,\s]+/).map(u=>u.trim()).filter(Boolean).map(u=>/^turns?:/i.test(u)?u:'turn:'+u);
  if(urls.length){
   if(!user||!pass)return{error:'Custom TURN server requires both a TURN username and credential.'};
   iceServers.push({urls,username:user,credential:pass});
  }
 }
 DEFAULT_TURN_SERVERS.forEach(s=>iceServers.push(s));
 return{
  config:{
   iceServers,
   iceTransportPolicy:forceRelay?'relay':'all',
   iceCandidatePoolSize:4
  },
  forceRelay
 };
}
function mpInspectTransport(pc,onDetected){
 if(!pc||typeof pc.getStats!=='function')return;
 let tries=0;
 const probe=()=>{
  if(pc.connectionState==='closed'||pc.iceConnectionState==='closed')return;
  pc.getStats().then(stats=>{
   let selPair=null;
   stats.forEach(r=>{
    if(r.type==='transport'&&r.selectedCandidatePairId)selPair=stats.get(r.selectedCandidatePairId);
   });
   if(!selPair){
    stats.forEach(r=>{
     if(r.type==='candidate-pair'&&(r.nominated||r.selected)&&r.state==='succeeded')selPair=r;
    });
   }
   if(selPair){
    const loc=stats.get(selPair.localCandidateId);
    const rem=stats.get(selPair.remoteCandidateId);
    const isRelay=(loc&&loc.candidateType==='relay')||(rem&&rem.candidateType==='relay');
    const isSrflx=(loc&&loc.candidateType==='srflx')||(rem&&rem.candidateType==='srflx');
    const mode=isRelay?'TURN relay':isSrflx?'STUN P2P':'Direct LAN';
    MP.transport=mode;
    if(onDetected)onDetected(mode);
   }else if(++tries<8){
    setTimeout(probe,300);
   }
  }).catch(()=>{});
 };
 setTimeout(probe,150);
}
function mpWatchConn(conn,opts={}){
 const diag={gotRelay:false,authError:false,lastErr:0};
 let polls=0;
 const attach=()=>{
  const pc=conn&&conn.peerConnection;
  if(!pc){
   if(++polls<150)setTimeout(attach,30);
   return;
  }
  if(pc._turnWatched)return;
  pc._turnWatched=true;
  pc.addEventListener('icecandidate',e=>{
   if(e.candidate){
    const cStr=e.candidate.candidate||'';
    if(e.candidate.type==='relay'||cStr.includes(' typ relay '))diag.gotRelay=true;
   }else if(opts.forceRelay&&!diag.gotRelay&&!conn.open){
    mpStatus('TURN relay failed: no relay candidates gathered. Check TURN URL/credentials or firewall.');
   }
  });
  pc.addEventListener('icecandidateerror',e=>{
   diag.lastErr=e.errorCode||0;
   if(e.errorCode===401)diag.authError=true;
  });
  pc.addEventListener('iceconnectionstatechange',()=>{
   const st=pc.iceConnectionState;
   if((st==='failed'||st==='disconnected')&&typeof pc.restartIce==='function'){
    try{pc.restartIce();}catch(e){}
   }
   if(st==='failed'&&opts.onIceFailed)opts.onIceFailed(diag);
  });
 };
 attach();
 return diag;
}
async function mpStart(role){
 MP.name = mpGetName();
 const roomInput=$('mproom').value.trim();
 const room=(roomInput||mpCode()).toLowerCase().replace(/[^a-z0-9]/g,'').slice(0,12);
 if(!room){mpStatus('Enter a valid room code.');return;}
 const iceSetup=mpBuildIceConfig();
 if(iceSetup.error){mpStatus(iceSetup.error);return;}
 mpCleanup();MP.seen.clear();MP.world=null;MP.role=role;MP.room=room.toUpperCase();MP.unlimited=role==='host'&&MP.unlimited;$('mproom').value=MP.room;
 mpStatus(iceSetup.forceRelay?'Connecting via TURN relay…':'Connecting to public signaling…');
 if(typeof Peer==='undefined'){mpStatus('PeerJS could not load. Check your connection and reload.');return;}
 const hostId='sockgame-'+room+'-host';
 try{
  if(role==='host'){
   MP.peer=new Peer(hostId,{config:iceSetup.config});
   MP.peer.on('open',id=>{
    MP.id=id;MP.active=true;MP.role='host';
    MP.peerIds.set(id,0);MP.slotToPeer.set(0,id);
    if(playing||intro||cut||fin){
      MP.currentScene={scene:intro?'intro':fin?(fin.ch2?'end2':'end1'):cut?(cut.k==='c2'?'c2':cut.k==='dm'?'dm':cut.k==='gl'?'gl':cut.k==='gate'?'gate':'twist'):'play',chap,phase,lvl,pf,gld};
    }
    mpStatus(`YOU ARE THE HOST · 1/${MP.unlimited?'∞':8} sock goblins · Room ${MP.room}${iceSetup.forceRelay?' (TURN relay enforced)':''}`);
   });
   MP.peer.on('disconnected',()=>{if(MP.peer&&!MP.peer.destroyed)try{MP.peer.reconnect();}catch(e){}});
   MP.peer.on('connection',conn=>{
    mpWatchConn(conn,{forceRelay:iceSetup.forceRelay});
    conn.on('open',()=>{
      MP.conns.set(conn.peer,conn);
      mpInspectTransport(conn.peerConnection,mode=>{
        const roster=[{id:MP.id,name:MP.name,slot:0},...Array.from(MP.players.values())];
        mpRoster(roster);
      });
    });
    conn.on('data',raw=>mpHandleRawData(conn,raw,true));
    conn.on('close',()=>{
      MP.conns.delete(conn.peer);MP.players.delete(conn.peer);MP.lockDone.delete(conn.peer);
      mpFreeSlot(conn.peer);MP.pingMap.delete(conn.peer);if(!MP.pingMap.size)MP.pingMs=null;
      const roster=[{id:MP.id,name:MP.name,slot:0},...Array.from(MP.players.values())];
      mpRoster(roster);
      for(const c of MP.conns.values())if(c.open)mpRawSend(c,{type:'roster',players:roster});
      if(MP.role==='host'&&lk&&lk.done&&mpAllLocksDone()){
        mpSend({type:'all-locks-done'});
        mpFinishGroupLock();
      }
    });
    conn.on('error',()=>{MP.conns.delete(conn.peer);MP.players.delete(conn.peer);MP.lockDone.delete(conn.peer);mpFreeSlot(conn.peer);MP.pingMap.delete(conn.peer);if(!MP.pingMap.size)MP.pingMs=null;});
   });
   MP.peer.on('error',err=>mpStatus(err.type==='unavailable-id'?'That room code is already in use. Choose another.':'Public signaling error: '+err.type));
  }else{
   MP.peer=new Peer(undefined,{config:iceSetup.config});
   MP.peer.on('open',id=>{
    MP.id=id;MP.hostConn=MP.peer.connect(hostId,{reliable:true,serialization:'raw'});
    const diag=mpWatchConn(MP.hostConn,{
      forceRelay:iceSetup.forceRelay,
      onIceFailed:d=>{
        if(MP.connectTimer){clearTimeout(MP.connectTimer);MP.connectTimer=null;}
        mpStatus(d.authError?'TURN authentication failed (401). Check your TURN username/credential.':!d.gotRelay?'WebRTC ICE failed and no TURN relay candidates responded. Try custom TURN settings.':'WebRTC ICE connection failed.');
      }
    });
    MP.connectTimer=setTimeout(()=>{
      if(MP.hostConn&&!MP.hostConn.open){
        try{MP.hostConn.close();}catch(e){}
        mpStatus(diag.authError?'TURN authentication failed (401). Check TURN credentials.':!diag.gotRelay?'Timed out waiting for TURN relay candidates. Verify TURN server or network firewall.':'Timed out connecting to host. Check the room code or enable Force TURN Relay.');
      }
    },12000);
    MP.hostConn.on('open',()=>{
      if(MP.connectTimer){clearTimeout(MP.connectTimer);MP.connectTimer=null;}
      MP.active=true;MP.role='player';
      mpRawSend(MP.hostConn,{type:'hello',name:MP.name});
      mpStatus('Connected. Joining room…');
      mpInspectTransport(MP.hostConn.peerConnection,mode=>{
        const n=MP.players.size+1;mpStatus(`CONNECTED · ${n}/${MP.unlimited?'∞':8} sock goblins · Room ${MP.room} · ${mode}`);
      });
    });
    MP.hostConn.on('data',raw=>mpHandleRawData(MP.hostConn,raw,false));
    MP.hostConn.on('close',()=>{
      if(MP.connectTimer){clearTimeout(MP.connectTimer);MP.connectTimer=null;}
      MP.active=false;MP.pingMs=null;MP.pingMap.clear();mpStatus('Host disconnected.');
    });
    MP.hostConn.on('error',()=>{
      if(MP.connectTimer){clearTimeout(MP.connectTimer);MP.connectTimer=null;}
      mpStatus('Could not connect to that room. Check the code and make sure the host is online.');
    });
   });
   MP.peer.on('error',err=>mpStatus('Public signaling error: '+err.type));
  }
 }catch(e){mpStatus('Connection failed: '+e.message);}
}
// Private unlock sequence; intentionally not displayed in the interface.
let mpCheatAt=0;const mpSecret=[87,87,83,83,65,68,65,68,66,65];
addEventListener('keydown',e=>{if(e.repeat||e.ctrlKey||e.metaKey||e.altKey)return;if(document.activeElement&&(document.activeElement.tagName==='INPUT'||document.activeElement.tagName==='SELECT'))return;const k=(e.key||'').toUpperCase().charCodeAt(0);mpCheatAt=k===mpSecret[mpCheatAt]?mpCheatAt+1:(k===mpSecret[0]?1:0);if(mpCheatAt===mpSecret.length){MP.unlimited=true;mpCheatAt=0;say('UNLIMITED SOCK GOBLINS UNLOCKED.','#9dff4a',5);if(MP.role==='host')mpStatus('Unlimited room capacity unlocked for your next room.');}});
['mpname','mproom','mpturnurl','mpturnuser','mpturnpass'].forEach(id=>{const el=$(id);if(el)el.addEventListener('keydown',e=>{e.stopPropagation();if(e.code==='Escape'){$('mp').style.display='none';}})});
$('mpbtn').onclick=()=>{$('mp').style.display='flex';if(_dbgReady)updateNetUI()};
if($('mpturnbox'))$('mpturnbox').addEventListener('toggle',()=>{if($('mpturnbox').open&&_dbgReady)updateNetUI()});
$('mpclose').onclick=()=>$('mp').style.display='none';$('mphost').onclick=()=>mpStart('host');$('mpjoin').onclick=()=>mpStart('join');
function mpTick(now){if(!MP.active)return;
 if(now-MP.lastPing>=1000){
  MP.lastPing=now;
  const ts=Math.round(performance.now())>>>0;
  if(MP.role==='host'){
   for(const c of MP.conns.values())if(c.open)mpRawSend(c,{type:'ping',ts});
  }else if(MP.hostConn&&MP.hostConn.open){
   mpRawSend(MP.hostConn,{type:'ping',ts});
  }
 }
 if(now-MP.lastSend>70&&playing&&!intro&&!cut&&!fin){MP.lastSend=now;mpSend({
  type:'player-state',
  id:MP.id,
  name:MP.name,
  x:P.x,
  z:P.z,
  yaw,
  bag:!!bag,
  paused:!!paused,
  moving:!paused&&!!moving,
  stink,
  stam,
  phase,
  lvl,
  pf,
  got
 });}
 if(MP.role==='host'&&now-MP.lastWorld>120&&playing&&!intro&&!cut&&!fin){MP.lastWorld=now;MP.world={playing:true,phase,lvl,pf,got,exitOpen,collected:items.map((it,i)=>it.got?i:-1).filter(i=>i>=0),tq:{x:tq.x,z:tq.z,yaw:tq.g.rotation.y,state:tq.state},dog:{x:dog.x,z:dog.z,yaw:dog.g.rotation.y,state:dog.state},stink,stam,bag:!!bag};mpSend({type:'host-world',data:MP.world});}
}
