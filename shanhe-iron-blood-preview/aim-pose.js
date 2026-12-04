/* ART-18: reusable upper-body aim poses, deterministic fixed-step smoothing. */
window.ShanheAim={target:function target(angle,base,roll,crouch=false){
 const a=Math.max(-Math.PI/2,Math.min(Math.PI/2,angle));
 if(roll)return {torso:0,head:0,shift:0,compression:1};
 // +Y up; a backward lean raises the front shoulder. Head rotation is relative to torso.
 const u=Math.sin(a);
 return crouch?{torso:-.26+u*.16,head:.10+u*.24,shift:2.1-u*.9,compression:.94-.025*Math.abs(u)}:{torso:base+u*.28,head:u*.32,shift:-u*1.7,compression:1-.055*Math.abs(u)};
},blend:function blend(previous,next,dt){
 const k=1-Math.exp(-Math.max(0,Math.min(.1,dt))*18);
 return {torso:previous.torso+(next.torso-previous.torso)*k,head:previous.head+(next.head-previous.head)*k,shift:previous.shift+(next.shift-previous.shift)*k,compression:previous.compression+(next.compression-previous.compression)*k};
}};
