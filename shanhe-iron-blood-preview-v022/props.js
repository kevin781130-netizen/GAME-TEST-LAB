/* ART-23: destructible props, cover and explosive-chain collision helpers. */
(() => {
'use strict';
const layout=[
{id:'barrel-village',type:'barrel',x:660,floor:0,width:22,height:34,hp:25,radius:110},
{id:'crate-village',type:'wood',x:745,floor:0,width:32,height:32,hp:35},
{id:'sandbag-village',type:'sandbag',x:780,floor:0,width:46,height:38,hp:80},
{id:'crate-bridge',type:'wood',x:1190,floor:87,width:32,height:32,hp:35},
{id:'barrel-bridge',type:'barrel',x:1380,floor:132,width:22,height:34,hp:25,radius:110},
{id:'sandbag-bridge',type:'sandbag',x:1670,floor:64,width:46,height:38,hp:80},
{id:'barrel-rail',type:'barrel',x:1860,floor:0,width:22,height:34,hp:25,radius:110},
{id:'crate-catwalk',type:'wood',x:1990,floor:98,width:32,height:32,hp:35},
{id:'barrel-catwalk',type:'barrel',x:2035,floor:98,width:22,height:34,hp:25,radius:110},
{id:'ammo-rail',type:'ammo',x:2400,floor:92,width:30,height:36,hp:25,drop:120}
];
function build(T,parent,flatBox,group,items=layout){
 return items.map(spec=>{
  const root=group(parent,spec.x,spec.floor,0),h=spec.height,w=spec.width;
  if(spec.type==='barrel'){
   const geo=new T.CylinderGeometry(w*.47,w*.47,h,14),body=new T.Mesh(geo,new T.MeshBasicMaterial({color:0x59634a}));body.position.set(0,h/2,15);root.add(body);
   for(const y of [h*.24,h*.75])flatBox(root,0,y,16,w*.98,3,2,0xb49a68);
   flatBox(root,0,h*.52,16,4,8,2,0x394333);flatBox(root,0,h*.52,17,10,2,2,0x394333);
  }else if(spec.type==='sandbag'){
   for(let row=0;row<2;row++)for(let i=0;i<3;i++){const x=(i-1)*w*.30+(row%2?2:0),y=7+row*13;flatBox(root,x,y,15,14,13,13,row?0x8b8060:0x777052);flatBox(root,x,y+5,22,9,1.2,1,0xb5a47b);}
  }else{
   flatBox(root,0,h/2,14,w,h,18,spec.type==='ammo'?0x526b45:0x76543a);
   flatBox(root,0,h/2,24,w-4,h-4,2,spec.type==='ammo'?0x82936a:0xa17a50);
   flatBox(root,0,h/2,25,3,h-5,2,spec.type==='ammo'?0xd7c28e:0x55402d);
   flatBox(root,0,h/2,25,w-5,3,2,spec.type==='ammo'?0xd7c28e:0x55402d);
   if(spec.type==='ammo'){flatBox(root,0,h/2,27,10,3,2,0xe0d2a8);flatBox(root,0,h/2,27,3,10,2,0xe0d2a8);}
   else{const a=flatBox(root,0,h/2,26,w*.78,2,2,0x4b3829);a.rotation.z=.72;const b=flatBox(root,0,h/2,26,w*.78,2,2,0x4b3829);b.rotation.z=-.72;}
  }
  const prop={...spec,root,centerY:spec.floor+h/2,dead:false,flash:0,maxHp:spec.hp};
  root.traverse(m=>{if(m.isMesh&&m.material?.color)m.userData.artBase=m.material.color.getHex();});
  return prop;
 });
}
function hit(items,x,y){return items.find(p=>!p.dead&&Math.abs(x-p.x)<=p.width/2+2&&y>=p.floor-1&&y<=p.floor+p.height+1)||null;}
function within(a,b,r){return Math.hypot(a.x-b.x,a.centerY-b.centerY)<=r;}
function resolveX(actor,next,items){for(const p of items){if(p.dead||Math.abs(actor.y-p.floor)>9||actor.y>=p.floor+p.height)continue;if(Math.abs(next-p.x)<p.width/2+11&&Math.abs(actor.x-p.x)>=p.width/2+10)return actor.x;}return next;}
window.ShanheProps={layout,build,hit,within,resolveX};
})();
