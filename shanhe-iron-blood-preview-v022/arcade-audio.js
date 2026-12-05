/* ART-34: original procedural arcade SFX; no sampled media. */
(()=>{'use strict';
function createAudio(host){
  const profiles={
    default:[.075,1700,170,.15],machine_gun:[.048,2200,240,.11],shotgun:[.19,1000,85,.22],flame:[.105,420,0,.09],rocket:[.25,600,65,.19],tank:[.30,480,45,.24],enemy:[.075,1100,125,.065],hit:[.045,2700,0,.055],hurt:[.14,420,95,.13],melee:[.09,850,130,.14],blast:[.44,360,42,.23],pickup:[.16,0,660,.12],rescue:[.28,0,880,.14],boss:[.35,270,90,.19],phase:[.30,0,440,.15],win:[.48,0,784,.17],fail:[.35,0,165,.16],switch:[.055,0,520,.08]
  };
  const cap=24, voices=new Set(), last=new Map();let ctx=null,master=null,limiter=null,noise=null,volume=.45,muted=false,played=0,dropped=0,pending=null,error=false;
  const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
  function clear(){for(const v of [...voices]){try{v.stop();}catch{}v.done();}last.clear();}
  function gain(){if(master&&ctx)master.gain.setTargetAtTime(muted?0:volume*.55,ctx.currentTime,.015);}
  function unlock(){
    if(muted)return Promise.resolve(false);
    if(pending)return pending;
    try{
      if(!ctx){const C=host.AudioContext||host.webkitAudioContext;if(!C)return Promise.resolve(false);
        ctx=new C();master=ctx.createGain();limiter=ctx.createDynamicsCompressor();limiter.threshold.value=-16;limiter.ratio.value=12;master.connect(limiter);limiter.connect(ctx.destination);
        master.gain.value=volume*.55;noise=ctx.createBuffer(1,Math.ceil(ctx.sampleRate*.5),ctx.sampleRate);const data=noise.getChannelData(0);let seed=1937;
        for(let i=0;i<data.length;i++){seed=(Math.imul(seed,1664525)+1013904223)>>>0;data[i]=(seed/4294967296)*2-1;}
      }
      if(ctx.state==="running")return Promise.resolve(true);
      pending=Promise.resolve(ctx.resume()).then(()=>ctx.state==="running",()=>false).finally(()=>{pending=null;});return pending;
    }catch{error=true;return Promise.resolve(false);}
  }
  function play(id,strength=1){
    if(muted||volume===0||!ctx||ctx.state!=="running"||!master||!noise||error||!Object.hasOwn(profiles,id))return false;
    const now=ctx.currentTime;strength=Number.isFinite(strength)?clamp(strength,.1,1):1;
    const [duration,cutoff,pitch,level]=profiles[id],gap=id==="hit"?.045:id==="blast"?.065:id==="enemy"?.055:.025;
    if(voices.size>=cap||now-(last.get(id)??-Infinity)<gap){dropped++;return false;}
    const nodes=[],sources=[];let v;
    try{
      const envelope=ctx.createGain();nodes.push(envelope);envelope.connect(master);envelope.gain.setValueAtTime(.0001,now);envelope.gain.linearRampToValueAtTime(level*strength,now+.006);envelope.gain.exponentialRampToValueAtTime(.0001,now+duration);
      if(cutoff){const s=ctx.createBufferSource(),f=ctx.createBiquadFilter();nodes.push(s,f);sources.push(s);s.buffer=noise;f.type="lowpass";f.frequency.setValueAtTime(cutoff,now);f.frequency.exponentialRampToValueAtTime(Math.max(60,cutoff*.25),now+duration);s.connect(f);f.connect(envelope);}
      if(pitch){const s=ctx.createOscillator();nodes.push(s);sources.push(s);s.type=id==="win"||id==="pickup"||id==="rescue"||id==="phase"?"sine":"triangle";s.frequency.setValueAtTime(pitch,now);s.frequency.exponentialRampToValueAtTime(id==="win"||id==="rescue"||id==="pickup"?pitch*1.5:Math.max(30,pitch*.5),now+duration);s.connect(envelope);}
      let left=sources.length;v={stop(){for(const s of sources){try{s.stop();}catch{}}},done(){if(!voices.delete(v))return;for(const n of nodes){try{n.disconnect();}catch{}}}};voices.add(v);
      for(const s of sources){s.onended=()=>{if(--left===0)v.done();};s.start(now);s.stop(now+duration+.01);}
      last.set(id,now);played++;return true;
    }catch{if(v){v.stop();v.done();}else for(const n of nodes){try{n.disconnect();}catch{}}error=true;return false;}
  }
  function setMuted(value){muted=!!value;if(muted)clear();gain();}
  function setVolume(value){if(Number.isFinite(value)){volume=clamp(value,0,1);gain();}}
  function stats(){return {supported:!!(host.AudioContext||host.webkitAudioContext),state:error?"error":ctx?.state||"locked",muted,volume,active:voices.size,capacity:cap,played,dropped};}
  return {unlock,play,clear,setMuted,setVolume,stats};
}
window.ShanheAudio=createAudio(window);
})();
