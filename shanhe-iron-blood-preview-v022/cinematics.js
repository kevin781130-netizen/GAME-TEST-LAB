/* ART-44: bounded presentation-only cue timeline. */
(()=>{'use strict';
function createDirector(){
 const durations={entrance:1.2,break:.8,victory:1.6};
 let cue=null,age=0,reduced=false;
 const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
 function trigger(kind,title,detail=""){if(!Object.hasOwn(durations,kind))return false;cue={kind,title:String(title),detail:String(detail),duration:durations[kind]};age=0;return true;}
 function clear(){cue=null;age=0;}
 function tick(dt){if(!cue)return;if(Number.isFinite(dt)&&dt>0)age=Math.min(cue.duration,age+dt);if(age>=cue.duration)clear();}
 function setReduced(value){reduced=!!value;}
 function snapshot(){const t=cue?clamp(age/cue.duration,0,1):0;return {kind:cue?.kind||null,title:cue?.title||"",detail:cue?.detail||"",progress:t,visible:!!cue,reduced,opacity:cue?(reduced?1:Math.min(1,t*12+.15,(1-t)*7)):0,offset:cue&&!reduced?Math.max(0,1-t*8)*12:0};}
 function partPose(age){const t=clamp(Number.isFinite(age)?age/.8:0,0,1);return {drop:reduced?0:8*t*t,tilt:reduced?0:-.16*t,scale:reduced?1:1-.12*t};}
 return {trigger,clear,tick,setReduced,snapshot,partPose};
}
window.ShanheCinematics={create:createDirector};
})();
