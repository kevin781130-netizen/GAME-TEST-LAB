/* ART-15: presentation-only combat feedback. Fixed GPU pools; no combat state mutations. */
(() => {
'use strict';
const shake=function shake(amplitude,age,reduced){
 const a=reduced?0:Math.max(0,Math.min(4,amplitude));
 return [Math.sin(age*47)*a,Math.sin(age*61+0.7)*a*.55];
};
const decay=function decay(amplitude,dt){return Math.max(0,Math.min(4,amplitude)-Math.max(0,dt)*22);};
function create(T,scene){
 const root=new T.Group();root.name='ART15Impact';scene.add(root);
 const sparkGeo=new T.PlaneGeometry(1,1),ringGeo=new T.RingGeometry(.86,1,32);
 function pool(count,geo){return Array.from({length:count},()=>{const mesh=new T.Mesh(geo,new T.MeshBasicMaterial({color:0xe9b477,transparent:true,depthWrite:false,depthTest:false,side:T.DoubleSide}));mesh.visible=false;mesh.renderOrder=105;root.add(mesh);return {mesh,life:0};});}
 const sparks=pool(40,sparkGeo),rings=pool(8,ringGeo);
 let amplitude=0,age=0,seed=1937,reduced=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
 const events={shot:0,hit:0,blast:0};
 function random(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;}
 function slot(pool){return pool.find(p=>p.life<=0);}
 function emit(kind,x,y,size=20,dx=1,dy=0){
  if(!Object.hasOwn(events,kind))return;
  events[kind]++;
  const impulse=kind==='shot'?(size>=40?.85:.35):kind==='hit'?1.05:Math.min(4,size*.047);
  if(!reduced)amplitude=Math.min(4,Math.max(amplitude,impulse));
  if(reduced)return;
  const count=kind==='shot'?2:kind==='hit'?5:size>=40?10:4;
  for(let i=0;i<count;i++){
   const p=slot(sparks);if(!p)break;
   const a=kind==='shot'?Math.atan2(dy,dx)+(random()-.5)*.7:random()*Math.PI*2;
   const speed=(kind==='blast'?100:60)+random()*90;
   Object.assign(p,{x,y,vx:Math.cos(a)*speed,vy:Math.sin(a)*speed,total:.12+random()*.18,life:0,angle:a});
   p.life=p.total;p.mesh.position.set(x,y,55);p.mesh.rotation.z=a;
   p.mesh.scale.set(3+random()*5,1.3,1);p.mesh.material.color.setHex(i%2?0xffe4b1:0xd69a55);p.mesh.material.opacity=.9;p.mesh.visible=true;
  }
  if(kind==='blast'&&size>=40){
   const p=slot(rings);if(p){Object.assign(p,{total:.23,life:.23,size});p.mesh.position.set(x,y,54);p.mesh.scale.setScalar(size*.22);p.mesh.material.color.setHex(0xe5b57b);p.mesh.material.opacity=.65;p.mesh.visible=true;}
  }
 }
 function update(dt){
  age+=dt;amplitude=decay(amplitude,dt);
  for(const p of sparks){if(p.life<=0)continue;p.life=Math.max(0,p.life-dt);p.vy-=220*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.mesh.position.set(p.x,p.y,55);p.mesh.rotation.z=Math.atan2(p.vy,p.vx);p.mesh.material.opacity=.9*p.life/p.total;p.mesh.visible=p.life>0;}
  for(const p of rings){if(p.life<=0)continue;p.life=Math.max(0,p.life-dt);const u=1-p.life/p.total;p.mesh.scale.setScalar(p.size*(.22+.9*u));p.mesh.material.opacity=.65*(1-u);p.mesh.visible=p.life>0;}
 }
 function clear(){amplitude=0;age=0;seed=1937;for(const p of [...sparks,...rings]){p.life=0;p.mesh.visible=false;}for(const k of Object.keys(events))events[k]=0;}
 function setReduced(v){reduced=!!v;if(reduced){amplitude=0;for(const p of [...sparks,...rings]){p.life=0;p.mesh.visible=false;}}}
 return {emit,update,clear,setReduced,offset:()=>shake(amplitude,age,reduced),stats:()=>({reduced,sparks:sparks.length,rings:rings.length,active:sparks.filter(p=>p.life>0).length+rings.filter(p=>p.life>0).length,amplitude,events:{...events}})};
}
window.ShanheImpact={create,shake,decay};
})();
