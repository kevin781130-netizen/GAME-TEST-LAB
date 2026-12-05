/* ART-36: original procedural arcade score; bounded Web Audio scheduler. */
(()=>{'use strict';
function createMusic(){
 const patterns={
  explore:{bpm:92,bass:[45,45,48,48,43,43,45,45],lead:[69,null,72,null,67,null,64,null],drum:[1,0,0,0,1,0,0,0]},
  combat:{bpm:124,bass:[45,45,48,45,43,43,48,43],lead:[69,72,76,72,67,70,74,70],drum:[1,0,2,0,1,1,2,0]},
  boss:{bpm:144,bass:[38,38,41,38,37,37,40,37],lead:[62,65,69,65,61,64,68,64],drum:[1,1,2,0,1,1,2,2]}
 };
 const cap=12,voices=new Set();let context=null,bus=null,master=null,enabled=true,volume=.34,mode=null,step=0,next=0,duck=false,notes=0,failed=false;
 const clamp=(x,a,b)=>Math.max(a,Math.min(b,x)),hz=n=>440*2**((n-69)/12);
 function stop(){for(const v of [...voices]){try{v.osc.stop();}catch{}v.done();}if(bus){try{bus.disconnect();}catch{}}bus=null;context=null;master=null;mode=null;step=0;next=0;duck=false;}
 function setGain(){if(bus&&context)bus.gain.setTargetAtTime(volume*(duck?.45:1),context.currentTime,.08);}
 function setVolume(v){if(Number.isFinite(v)){volume=clamp(v,0,1);if(!volume)stop();else setGain();}}
 function setEnabled(v){enabled=!!v;if(!enabled)stop();}
 function tone(freq,endFreq,type,time,duration,level){
  if(voices.size>=cap)return;
  let osc,g,v;
  try{osc=context.createOscillator();g=context.createGain();osc.type=type;osc.frequency.setValueAtTime(freq,time);osc.frequency.exponentialRampToValueAtTime(Math.max(20,endFreq),time+duration);g.gain.setValueAtTime(.0001,time);g.gain.linearRampToValueAtTime(level,time+.008);g.gain.exponentialRampToValueAtTime(.0001,time+duration);osc.connect(g);g.connect(bus);
   v={osc,done(){if(!voices.delete(v))return;try{osc.disconnect();g.disconnect();}catch{}}};voices.add(v);osc.onended=v.done;osc.start(time);osc.stop(time+duration+.01);notes++;
  }catch{if(v){try{osc.stop();}catch{}v.done();}else{try{osc?.disconnect();g?.disconnect();}catch{}}failed=true;}
 }
 function update(ctx,destination,active,requested,ducking=false){
  if(!active||!enabled||!volume||!ctx||ctx.state!=="running"||failed){stop();return;}
  const desired=Object.hasOwn(patterns,requested)?requested:"explore";
  if(context!==ctx||master!==destination){stop();try{context=ctx;master=destination;bus=ctx.createGain();bus.gain.value=0;bus.connect(master);mode=desired;next=ctx.currentTime+.03;duck=!!ducking;setGain();}catch{failed=true;stop();return;}}
  if(duck!==!!ducking){duck=!!ducking;setGain();}
  const now=ctx.currentTime;
  // Never replay a backlog after a suspended frame or browser tab.
  if(next<now-.12){next=now+.03;step=0;mode=desired;}
  let count=0;
  while(next<now+.09&&count++<3&&!failed){
   if(step===0)mode=desired;
   const p=patterns[mode],beat=60/p.bpm/2,n=step%8,t=Math.max(next,now+.005);
   tone(hz(p.bass[n]),hz(p.bass[n]),"triangle",t,beat*.78,.095);
   if(p.lead[n]!==null)tone(hz(p.lead[n]),hz(p.lead[n]),"square",t,beat*.55,mode==="explore"?.021:.028);
   if(p.drum[n])tone(p.drum[n]===1?105:190,p.drum[n]===1?43:85,"sine",t,.085,.11);
   next+=beat;step=(step+1)%8;
  }
  if(failed)stop();
 }
 return {update,stop,setEnabled,setVolume,stats:()=>({enabled,volume,mode,step,active:voices.size,capacity:cap,notes,ducked:duck,failed})};
}
window.ShanheMusic={create:createMusic};
})();
