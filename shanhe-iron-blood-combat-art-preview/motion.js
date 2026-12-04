/* ART-04: deterministic presentation-only cutout poses. */
window.ShanheMotion = {pose: function pose(input){
  const {time=0,moving=false,airborne=false,crouch=false,roll=0,shot=0,vy=0}=input;
  const wave=Math.sin(time*18),clamp=(x,a,b)=>Math.min(b,Math.max(a,x));
  const state=roll>0?"roll":airborne?"jump":crouch?"crouch":shot>0?"shoot":moving?"run":"idle";
  const out={state,split:false,bodyY:0,bodyAngle:0,upperAngle:0,hipY:24,front:0,back:0,frontKnee:0,backKnee:0,recoil:clamp(shot/.16,0,1)*3,weaponY:31,weaponAngle:0,scaleY:1};
  if(state==="idle"||state==="shoot"){out.bodyY=Math.sin(time*3)*.45;out.upperAngle=-out.recoil*.018;}
  if(state==="run"){Object.assign(out,{split:true,hipY:24+Math.abs(wave)*1.3,front:wave*.68,back:-wave*.68,frontKnee:-Math.max(0,-wave)*.9,backKnee:-Math.max(0,wave)*.9,upperAngle:-.13});}
  if(state==="jump"){Object.assign(out,{split:true,hipY:22,front:vy>0?-.6:-.25,back:.55,frontKnee:-.75,backKnee:-.65,upperAngle:-.1});}
  if(state==="crouch"){Object.assign(out,{split:true,hipY:13,front:-.82,back:.62,frontKnee:1.35,backKnee:-1.15,upperAngle:-.22,weaponY:20});}
  if(state==="roll"){const phase=1-clamp(roll/.25,0,1);Object.assign(out,{split:true,hipY:14,front:-1.0,back:-.6,frontKnee:1.5,backKnee:1.25,upperAngle:-.5,bodyAngle:-phase*2*Math.PI,weaponY:19,scaleY:.72});}
  return out;
}};
