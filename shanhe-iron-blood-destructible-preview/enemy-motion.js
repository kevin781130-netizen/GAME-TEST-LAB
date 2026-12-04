/* ART-20: enemy cutouts with alpha-trimmed boots, floor-relative gait and bounded defeat poses. */
(() => {
'use strict';
const pose=function pose(type,mode,t,hit=0,attack=0){
 const f=type==="charger"?15:type==="heavy"?7:11,step=type==="charger"?6:type==="heavy"?3.5:4.8;
 const jumping=mode==="jump",a=mode==="move"?Math.sin(t*f):0;
 const feet=jumping?[{x:-5,y:5},{x:5,y:5}]:[{x:-4+a*step,y:Math.max(0,a)*2.8},{x:4-a*step,y:Math.max(0,-a)*2.8}];
 const h=Math.max(0,Math.min(1,hit/.14)),k=Math.max(0,Math.min(1,attack/.18));
 return {feet,hip:20+(jumping?2.5:0)-(mode==="wind"?1.2:0)-(mode==="move"?Math.abs(a)*.8:0),lean:(jumping?-.11:mode==="move"?-.075:mode==="wind"?-.12:0)+h*.15+k*(type==="charger"?-.22:.085),recoil:k*2.5,tint:h,attack:k};
};
const cache=new Map();
function assets(T,source,type){
 if(cache.has(type))return cache.get(type);
 const image=source.image,sx=image.width/112,sy=image.height/160;
 function crop(x,y,w,h,mask){
  const c=document.createElement('canvas');c.width=Math.round(w*sx);c.height=Math.round(h*sy);
  const g=c.getContext('2d',{willReadFrequently:true});
  if(mask){g.save();g.beginPath();mask.forEach(([px,py],i)=>{const X=(px-x)*sx,Y=(py-y)*sy;i?g.lineTo(X,Y):g.moveTo(X,Y);});g.closePath();g.clip();}
  g.drawImage(image,x*sx,y*sy,w*sx,h*sy,0,0,c.width,c.height);if(mask)g.restore();
  const p=g.getImageData(0,0,c.width,c.height).data;let loX=c.width,loY=c.height,hiX=-1,hiY=-1;
  for(let Y=0;Y<c.height;Y++)for(let X=0;X<c.width;X++)if(p[(Y*c.width+X)*4+3]>=21){loX=Math.min(loX,X);loY=Math.min(loY,Y);hiX=Math.max(hiX,X);hiY=Math.max(hiY,Y);}
  if(hiX<0)throw Error('empty enemy sprite part '+type);
  const out=document.createElement('canvas');out.width=hiX-loX+1;out.height=hiY-loY+1;out.getContext('2d').drawImage(c,loX,loY,out.width,out.height,0,0,out.width,out.height);
  const tex=new T.CanvasTexture(out);tex.encoding=T.sRGBEncoding;tex.minFilter=T.LinearFilter;tex.magFilter=T.LinearFilter;tex.generateMipmaps=false;
  return {tex,w:out.width/sx,h:out.height/sy,centerX:x+(loX+out.width/2)/sx,removedBottom:(c.height-1-hiY)/sy};
 }
 const a={upper:crop(0,0,112,101),thigh:crop(48,96,32,34,[[48,96],[76,95],[79,119],[71,130],[53,130],[52,120]]),shin:crop(49,124,28,19,[[54,124],[73,124],[71,142],[50,142]]),boot:crop(47,138,39,18,[[53,138],[71,138],[73,146],[85,147],[85,155],[48,155],[47,148]]),full:crop(0,0,112,160)};
 cache.set(type,a);return a;
}
function create(T,parent,source,type){
 const a=assets(T,source,type),k=56/160*(type==='heavy'?1.1:type==='charger'?.94:1),ky=56/160;
 const root=new T.Group();root.position.z=13;parent.add(root);
 const body=new T.Group();root.add(body);
 function mesh(data,z,tint=0xffffff){const m=new T.Mesh(new T.PlaneGeometry(data.w*k,data.h*ky),new T.MeshBasicMaterial({map:data.tex,color:tint,transparent:true,alphaTest:.08,side:T.DoubleSide,depthWrite:false}));m.position.z=z;return m;}
 const upper=mesh(a.upper,2);upper.position.set((a.upper.centerX-56)*k,upper.geometry.parameters.height/2-.8,2);body.add(upper);
 function leg(z,tint){const thigh=mesh(a.thigh,z,tint),shin=mesh(a.shin,z+.1,tint),boot=mesh(a.boot,z+.2,tint);root.add(thigh,shin,boot);return {thigh,shin,boot,tint};}
 const rear=leg(-1,0xb6b6b6),front=leg(1,0xffffff),fallen=mesh(a.full,3);root.add(fallen);fallen.visible=false;
 return {root,body,upper,rear,front,fallen,sourceBottom:a.full.removedBottom,pose:null};
}
function draw(r,type,mode,t,hit,attack){
 const v=pose(type,mode,t,hit,attack);r.pose=v;r.fallen.visible=false;r.body.visible=true;r.body.position.set(0,v.hip,0);r.body.rotation.z=v.lean;
 function segment(m,a,b){const dx=a[0]-b[0],dy=a[1]-b[1];m.position.x=(a[0]+b[0])/2;m.position.y=(a[1]+b[1])/2;m.rotation.z=Math.atan2(-dx,dy);m.scale.y=(Math.hypot(dx,dy)+.9)/m.geometry.parameters.height;m.visible=true;}
 function leg(l,foot,side){const h=l.boot.geometry.parameters.height,ankle=[foot.x,foot.y+h*.76],hip=[side*2,v.hip+.8],knee=[(hip[0]+ankle[0])*.5+(mode==='move'?2.3:1.2),(hip[1]+ankle[1])*.5];segment(l.thigh,hip,knee);segment(l.shin,knee,ankle);l.boot.position.x=foot.x+1.5;l.boot.position.y=foot.y+h/2;l.boot.rotation.z=0;l.boot.visible=true;}
 leg(r.rear,v.feet[0],-1);leg(r.front,v.feet[1],1);r.upper.material.color.setRGB(1,1-v.tint*.28,1-v.tint*.40);return v;
}
function death(r,t){
 const u=Math.max(0,Math.min(1,t/.32)),s=u*u*(3-2*u);
 r.body.visible=false;for(const l of [r.front,r.rear])for(const m of [l.thigh,l.shin,l.boot])m.visible=false;
 const m=r.fallen;m.visible=true;m.rotation.z=s*Math.PI/2;
 const {width:w,height:h}=m.geometry.parameters;m.position.y=(Math.abs(Math.cos(m.rotation.z))*h+Math.abs(Math.sin(m.rotation.z))*w)/2;m.position.x=-s*5;
 m.material.opacity=Math.max(0,Math.min(1,(.68-t)/.18));m.material.color.setHex(0xc6b8a3);
}
function evidence(T,e){
 const r=e.art?.motion;if(!r?.pose)return null;e.g.updateWorldMatrix(true,true);
 const sole=l=>{const m=l.boot;return m.localToWorld(new T.Vector3(0,-m.geometry.parameters.height/2,0)).y-e.y;};
 const feet=[sole(r.rear),sole(r.front)];return {type:e.type,mode:e.mode,feet,minGround:Math.min(...feet),sourceBottom:r.sourceBottom,attack:r.pose.attack,hit:r.pose.tint};
}
window.ShanheEnemy={pose,create,draw,death,evidence};
})();
