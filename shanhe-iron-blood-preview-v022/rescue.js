/* ART-25: optional, noncombat civilian rescue objectives. */
(() => {
'use strict';
const layout=[
 {id:'village-rescue',name:'村落居民',x:370,platform:'village-upper',reward:'ammo',amount:80,color:0x8a7960},
 {id:'bridge-rescue',name:'橋梁工人',x:1328,platform:'bridge-high',reward:'health',amount:30,color:0x637e83},
 {id:'rail-rescue',name:'鐵道工人',x:2220,platform:'rail-perch',reward:'grenade',amount:3,color:0x9c795b}
];
function create(world,box,group,platforms,items=layout){
 return items.map(s=>{
  const floor=platforms.find(p=>p.id===s.platform);
  if(!floor||s.x<floor.x1+10||s.x>floor.x2-10)throw Error('Invalid rescue surface: '+s.id);
  const root=group(world,s.x,floor.y,0);
  const body=group(root,0,0,14);
  const skin=0xd8b08b,outline=0x403a30,cloth=s.color;
  for(const x of [-5,5]){
   box(body,x,2,0,9,4,2,outline);
   box(body,x,10,0,7,15,2,0x615b4e);
  }
  box(body,0,23,0,19,18,2,outline);
  box(body,0,23,2,16,16,2,cloth);
  box(body,0,16,3,16,3,2,0x584b3c);
  box(body,0,34,0,13,13,2,outline);
  box(body,0,34,2,11,11,2,skin);
  box(body,0,40,3,14,4,2,0x64594a);
  box(body,-3,35,4,1.6,1.6,1,outline);box(body,3,35,4,1.6,1.6,1,outline);
  const arm=group(body,9,28,1);
  box(arm,0,-6,0,6,12,2,cloth);
  box(arm,0,-13,1,5,6,2,skin);
  const other=group(body,-9,28,0);
  other.rotation.z=-.35;
  box(other,0,-6,0,6,12,2,cloth);box(other,0,-13,1,5,6,2,skin);
  const marker=group(root,0,54,22);
  box(marker,0,0,0,14,14,1,0x26352c);
  box(marker,0,0,1,10,2.7,1,0xe4d2a0);box(marker,0,0,1,2.7,10,1,0xe4d2a0);
  return {...s,y:floor.y,root,arm,marker,rescued:false,exitAge:0};
 });
}
function near(actor,c){
 return !c.rescued&&!actor.mounted&&actor.grounded&&actor.platform===c.platform&&Math.abs(actor.x-c.x)<=33&&Math.abs(actor.y-c.y)<=2;
}
function update(items,actor,dt,time,pressed,{remove,announce,fx}){
 let candidate=null,points=0;
 for(const c of items){
  if(c.rescued){
   if(c.root){c.exitAge+=dt;c.root.scale.setScalar(Math.max(.01,1-c.exitAge/.45));c.root.position.y=c.y+12*c.exitAge/.45;
    if(c.exitAge>=.45){remove(c.root);c.root=null;}}
   continue;
  }
  c.arm.rotation.z=2.15+Math.sin(time*5+c.x)*.38;
  c.marker.position.y=54+Math.sin(time*4+c.x)*2.5;
  if(near(actor,c)&&(!candidate||Math.abs(actor.x-c.x)<Math.abs(actor.x-candidate.x)))candidate=c;
 }
 if(candidate&&pressed){
  const c=candidate;c.rescued=true;c.marker.visible=false;c.arm.rotation.z=2.8;
  if(c.reward==='ammo')actor.ammo=Math.max(0,actor.ammo)+c.amount;
  else if(c.reward==='health')actor.hp=Math.min(100,actor.hp+c.amount);
  else if(c.reward==='grenade')actor.gren=Math.min(13,actor.gren+c.amount);
  const label=c.reward==='ammo'?'機槍 +80 發':c.reward==='health'?'生命補給（最多 +30）':'手榴彈補給（最多 +3）';
  announce('救援成功 · '+c.name+' · '+label+' · +500 分',2.5);
  fx('pickup',c.x,c.y+28,48,.55);points=500;candidate=null;
 }
 return {candidate,points};
}
window.ShanheRescue={layout,create,near,update};
})();
