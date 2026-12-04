/* ART-18B: dedicated crouch leg chains and grounded independent boots. */
(() => {
'use strict';
const layout=function crouchLayout(id){
 const lin=id==='lin_wanqing',hip=lin?11.5:12;
 return {hip,front:{hip:[.3,hip],knee:[9.0,9.0],ankle:[3.4,3.6]},rear:{hip:[-2,hip],knee:[4.0,7.5],ankle:[-4.3,3.6]}};
};
function create(T,rig,source,id,width,top,section){
 const root=new T.Group();rig.add(root);root.visible=false;
 const knee=id==='lin_wanqing'?.735:.73,ankle=.90;
 function leg(tint,z){
  const a=section(source,top,knee,width,56*(knee-top),z,tint);
  const b=section(source,knee,ankle,width,56*(ankle-knee),z+.1,tint);
  const foot=section(source,ankle,1,width,56*(1-ankle),z+.2,tint);
  root.add(a,b,foot);return {a,b,foot};
 }
 return {root,front:leg(0xffffff,1),rear:leg(0xb3b3b3,-1),id};
}
function draw(r,show){
 r.root.visible=show;if(!show)return null;const p=layout(r.id);
 function segment(m,a,b){const dx=a[0]-b[0],dy=a[1]-b[1];m.position.x=(a[0]+b[0])/2;m.position.y=(a[1]+b[1])/2;m.rotation.z=Math.atan2(-dx,dy);m.scale.y=(Math.hypot(dx,dy)+1.1)/m.geometry.parameters.height;}
 function leg(l,v){segment(l.a,v.hip,v.knee);segment(l.b,v.knee,v.ankle);l.foot.position.x=v.ankle[0];l.foot.position.y=l.foot.geometry.parameters.height/2;l.foot.rotation.z=0;}
 leg(r.rear,p.rear);leg(r.front,p.front);return p;
}
window.ShanheCrouch={layout,create,draw};
})();
