/* ART-12: bounded cutout motion, floor-relative legs, recoil layered independently. */
window.ShanheMotion={pose:function pose(input){
 const {time=0,moving=false,airborne=false,crouch=false,roll=0,shot=0,vy=0}=input;
 const clamp=(x,a,b)=>Math.max(a,Math.min(b,x)),wave=Math.sin(time*15);
 const state=roll>0?'roll':airborne?'jump':crouch?'crouch':moving?'run':shot>0?'shoot':'idle';
 const v={state,split:false,bodyY:0,bodyAngle:0,upperAngle:0,front:0,back:0,frontKnee:0,backKnee:0,recoil:clamp(shot/.16,0,1)*2.7,weaponY:31,scaleY:1};
 if(state==='idle'||state==='shoot'){v.bodyY=(1-Math.cos(time*3))*.18;v.upperAngle=-v.recoil*.012;}
 if(state==='run')Object.assign(v,{split:true,front:wave*.48,back:-wave*.48,frontKnee:-Math.max(0,-wave)*.65,backKnee:-Math.max(0,wave)*.65,upperAngle:-.09,weaponY:30});
 if(state==='jump')Object.assign(v,{split:true,front:vy>0?-.48:-.23,back:.39,frontKnee:-.61,backKnee:-.52,upperAngle:-.08,weaponY:29});
 if(state==='crouch')Object.assign(v,{split:true,front:.88,back:-.48,frontKnee:-1.22,backKnee:1.0,upperAngle:-.14,weaponY:19});
 if(state==='roll'){const phase=1-clamp(roll/.25,0,1);Object.assign(v,{bodyAngle:-phase*2*Math.PI,scaleY:.47});}
 return v;
},support:function support(v,thigh,shin){return Math.max(0,thigh*Math.cos(v.front)+shin*Math.cos(v.front+v.frontKnee),thigh*Math.cos(v.back)+shin*Math.cos(v.back+v.backKnee));}};
