/* ART-47: standard Gamepad API, neutral arming and edge detection. */
(()=>{'use strict';
function createPad(host){
 const mapping={0:"Space",1:"KeyL",2:"KeyJ",3:"KeyQ",4:"ShiftLeft",5:"ControlLeft",6:"KeyF",7:"KeyE",9:"KeyR",12:"KeyW",13:"KeyS",14:"KeyA",15:"KeyD"};
 let index=null,identity=null,armed=false,held=new Set(),status="disconnected";
 function reset(){armed=false;held.clear();}
 function poll(enabled=true){
  let pads;try{pads=Array.from(host.navigator.getGamepads?.()||[]);}catch{pads=[];}
  const available=pads.filter(p=>p&&p.connected!==false&&p.mapping==="standard");
  const pad=available.find(p=>p.index===index&&p.id===identity)||available[0];
  if(!pad){index=null;identity=null;reset();status=pads.some(Boolean)?"unsupported":"disconnected";return {held:[],pressed:[],status};}
  if(index!==pad.index||identity!==pad.id){reset();index=pad.index;identity=pad.id;}
  const next=new Set();for(const [i,code] of Object.entries(mapping)){const b=pad.buttons?.[i];if(b&&(b.pressed||b.value>=.6))next.add(code);}
  const x=pad.axes?.[0]||0,y=pad.axes?.[1]||0;
  if(x<=-.45)next.add("KeyA");if(x>=.45)next.add("KeyD");if(y<=-.45)next.add("KeyW");if(y>=.45)next.add("KeyS");
  if(!enabled){reset();status="standby";return {held:[],pressed:[],status};}
  if(!armed){armed=next.size===0;held.clear();status=armed?"ready":"release";return {held:[],pressed:[],status};}
  const pressed=[...next].filter(k=>!held.has(k));held=next;status="ready";return {held:[...held],pressed,status};
 }
 function snapshot(){return {status,index,held:[...held]};}
 return {poll,reset,snapshot};
}
window.ShanheGamepad={create:createPad};
})();
