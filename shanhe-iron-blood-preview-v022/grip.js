/* ART-17: visual-only shoulder/arm/grip rig. Original concept pixels remain archived. */
(() => {
'use strict';
const solve=function solve(id,shoulder,angle,recoil){
 const specs={default:{w:26,grip:[13,24],support:[49,19],muzzle:[91,14]},machine_gun:{w:34,grip:[38,20],support:[76,18],muzzle:[105,16.5]},melee:{w:26,grip:[24,20],support:[24,20],muzzle:[105,16]},shotgun:{w:34,grip:[36,24],support:[70,22],muzzle:[105,14]},flame:{w:36,grip:[36,24],support:[70,22],muzzle:[105,14]},rocket:{w:42,grip:[36,24],support:[70,22],muzzle:[105,14]}};
 const s=specs[id]||specs.default,k=s.w/112,c=Math.cos(angle),n=Math.sin(angle);
 const origin=[shoulder[0]+7- recoil*c,shoulder[1]-5-recoil*n];
 const rotate=(x,y)=>[origin[0]+x*c-y*n,origin[1]+x*n+y*c];
 const at=([x,y])=>rotate((x-s.grip[0])*k,(s.grip[1]-y)*k);
 const grip=at(s.grip),support=at(s.support),muzzle=at(s.muzzle);
 // Two-bone visual chain: elbow points bend down relative to shoulder/hand line.
 function arm(a,b,bend){
   const dx=b[0]-a[0],dy=b[1]-a[1],d=Math.hypot(dx,dy)||1;
   const sign=dx<0?-1:1;
   return {shoulder:a,elbow:[(a[0]+b[0])*.5+dy/d*bend*sign,(a[1]+b[1])*.5-dx/d*bend*sign],hand:b};
 }
 return {origin,angle,grip,support,muzzle,svgGrip:s.grip,svgSupport:s.support,center:[(56-s.grip[0])*k,(s.grip[1]-18)*k],size:[s.w,36*k],near:arm(shoulder,grip,2.9),far:arm([shoulder[0]+1,shoulder[1]-.8],support,3.0),twoHands:id!=='melee'};
};
const palettes={zhao_tieshan:['#545941','#9a9875','#d1a77d','#76543b'],lin_wanqing:['#424b52','#81868a','#d7b18e','#805d49']};
const cache=new Map();
function textures(T,source,id){
 if(cache.has(id))return cache.get(id);
 const colors=palettes[id]||palettes.zhao_tieshan;
 function canvas(w,h){const c=document.createElement('canvas');c.width=w;c.height=h;return c;}
 function tex(c){const t=new T.CanvasTexture(c);t.encoding=T.sRGBEncoding;t.magFilter=T.LinearFilter;t.minFilter=T.LinearFilter;t.generateMipmaps=false;return t;}
 const c=canvas(source.image.width,source.image.height),ctx=c.getContext('2d',{willReadFrequently:true});ctx.drawImage(source.image,0,0);
 // Neutralize only the original hanging bare forearm, retaining silhouette and alpha.
 const d=ctx.getImageData(0,0,c.width,c.height),p=d.data,lin=id==='lin_wanqing';
 const rgb=lin?[77,84,87]:[83,82,61];
 for(let y=Math.floor(c.height*.31);y<Math.floor(c.height*.59);y++)for(let x=Math.floor(c.width*.27);x<c.width;x++){
  const i=(y*c.width+x)*4,r=p[i],g=p[i+1],b=p[i+2];
  if(p[i+3]>0&&r>105&&r-g>14&&g-b>8&&r-b>31){const shade=(r+g+b)/3-145;for(let j=0;j<3;j++)p[i+j]=Math.max(0,Math.min(255,rgb[j]+shade*.45));}
 }
 ctx.putImageData(d,0,0);
 function capsule(a,b,hand=false){
   const c=canvas(128,64),g=c.getContext('2d'),grad=g.createLinearGradient(0,0,0,64);
   grad.addColorStop(0,a);grad.addColorStop(.42,b);grad.addColorStop(1,a);
   g.beginPath();g.moveTo(22,7);g.lineTo(106,7);g.quadraticCurveTo(125,7,125,32);g.quadraticCurveTo(125,57,106,57);g.lineTo(22,57);g.quadraticCurveTo(3,57,3,32);g.quadraticCurveTo(3,7,22,7);g.closePath();
   g.fillStyle=grad;g.fill();g.strokeStyle='rgba(31,29,25,.85)';g.lineWidth=4;g.stroke();
   g.strokeStyle='rgba(244,225,182,.3)';g.lineWidth=2;g.beginPath();g.moveTo(24,13);g.lineTo(101,13);g.stroke();
   if(hand){
   g.clearRect(0,0,128,64);
   g.fillStyle=grad;g.strokeStyle='rgba(52,36,27,.92)';g.lineWidth=3.5;g.lineJoin='round';
   g.beginPath();g.moveTo(17,29);g.quadraticCurveTo(18,11,35,12);g.lineTo(53,18);g.quadraticCurveTo(59,5,71,10);g.lineTo(78,15);g.quadraticCurveTo(89,9,95,18);g.quadraticCurveTo(112,17,113,32);g.lineTo(105,49);g.quadraticCurveTo(87,59,59,52);g.lineTo(36,52);g.quadraticCurveTo(17,48,17,29);g.closePath();g.fill();g.stroke();
   g.strokeStyle='rgba(69,43,28,.65)';g.lineWidth=2.8;for(const x of [73,85,97]){g.beginPath();g.moveTo(x,27);g.quadraticCurveTo(x+5,35,x,48);g.stroke();}
   g.strokeStyle='rgba(244,225,182,.52)';g.beginPath();g.moveTo(34,19);g.lineTo(52,25);g.stroke();
 }
   return tex(c);
 }
 const out={body:tex(c),sleeve:capsule(colors[0],colors[1]),fore:capsule(colors[3],colors[2]),hand:capsule(colors[3],colors[2],true)};
 cache.set(id,out);return out;
}
function create(T,rig,source,id){
 const a=textures(T,source,id);
 function mesh(map,z){const m=new T.Mesh(new T.PlaneGeometry(1,1),new T.MeshBasicMaterial({map,transparent:true,alphaTest:.09,depthWrite:false,side:T.DoubleSide}));m.position.z=z;rig.add(m);return m;}
 const arm=(z)=>{const out={upper:mesh(a.sleeve,z),fore:mesh(a.fore,z+.1),hand:mesh(a.hand,11+z*.01)};out.upper.renderOrder=2;out.fore.renderOrder=2;out.hand.renderOrder=4;return out;};
 return {near:arm(8),far:arm(3),pose:null,body:a.body};
}
function draw(r,pose,visible){
 r.pose=pose;
 function segment(m,a,b,w){const dx=b[0]-a[0],dy=b[1]-a[1];m.position.x=(a[0]+b[0])/2;m.position.y=(a[1]+b[1])/2;m.rotation.z=Math.atan2(dy,dx);m.scale.set(Math.hypot(dx,dy)+1.7,w,1);}
 function arm(mesh,data,show){
  for(const m of Object.values(mesh))m.visible=show;
  segment(mesh.upper,data.shoulder,data.elbow,5.8);segment(mesh.fore,data.elbow,data.hand,3.9);
  mesh.hand.position.x=data.hand[0];mesh.hand.position.y=data.hand[1];mesh.hand.rotation.z=pose.angle;mesh.hand.scale.set(5.8,4.6,1);
 }
 arm(r.far,pose.far,visible&&pose.twoHands);arm(r.near,pose.near,visible);
}
window.ShanheGrip={solve,create,draw,textures};
})();
