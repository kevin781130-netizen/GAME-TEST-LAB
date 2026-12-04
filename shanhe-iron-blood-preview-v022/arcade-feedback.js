/* ART-27: bounded visual blast layers and arcade streak scoring. */
(() => {
'use strict';
const createScore=()=>({chain:0,best:0,bonus:0,left:0,hit:0});
function kill(s){s.chain=s.left>0?s.chain+1:1;s.left=3;s.best=Math.max(s.best,s.chain);const n=Math.min(250,Math.max(0,s.chain-1)*50);s.bonus+=n;return n;}
function tick(s,dt){s.left=Math.max(0,s.left-dt);s.hit=Math.max(0,s.hit-dt);if(!s.left)s.chain=0;}
function create(T,scene){
 const root=new T.Group();root.name='ART27Blast';scene.add(root);
 function texture(type){
  const c=document.createElement('canvas');c.width=c.height=128;const g=c.getContext('2d');
  if(type==='ring'){g.strokeStyle='#f4bd76';g.lineWidth=5;g.beginPath();g.arc(64,64,54,0,Math.PI*2);g.stroke();g.strokeStyle='#fff0c1';g.lineWidth=1.5;g.beginPath();g.arc(64,64,50,0,Math.PI*2);g.stroke();}
  else {const colors=type==='fire'?['#fff1c2','#ffd47b','#db793d','rgba(95,42,24,0)']:['rgba(153,148,125,.68)','rgba(99,96,81,.6)','rgba(55,57,47,.32)','rgba(52,54,48,0)'];
   for(let i=0;i<7;i++){const a=i*2.39996,x=64+Math.cos(a)*19,y=64+Math.sin(a)*19,r=38+(i%3)*4;const d=g.createRadialGradient(x,y,0,x,y,r);colors.forEach((v,j)=>d.addColorStop([0,.34,.68,1][j],v));g.fillStyle=d;g.fillRect(0,0,128,128);}
  }
  const t=new T.CanvasTexture(c);t.encoding=T.sRGBEncoding;t.minFilter=T.LinearFilter;t.magFilter=T.LinearFilter;t.generateMipmaps=false;return t;
 }
 const maps={fire:texture('fire'),smoke:texture('smoke'),ring:texture('ring')},geo=new T.PlaneGeometry(1,1);
 const slots=Array.from({length:30},()=>{const m=new T.Mesh(geo,new T.MeshBasicMaterial({map:maps.fire,transparent:true,depthWrite:false,depthTest:false,opacity:0,side:T.DoubleSide}));m.visible=false;root.add(m);return {m,life:0};});
 let reduced=false,seed=1937;
 function rnd(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;}
 function spawn(kind,x,y,size,life,delay,vx=0,vy=0){
  const s=slots.find(q=>q.life<=0);if(!s)return;
  Object.assign(s,{kind,x,y,size,life:life+delay,total:life,delay,vx,vy,angle:rnd()*6.283});
  s.m.material.map=maps[kind];s.m.material.needsUpdate=true;s.m.material.opacity=0;s.m.visible=false;
 }
 function burst(x,y,r){
  if(reduced||r<40)return;
  const size=Math.min(100,Math.max(36,r));
  spawn('ring',x,y,size*1.8,.34,0);
  for(let i=0;i<5;i++){const a=i*Math.PI*2/5+rnd()*.35;spawn('fire',x+Math.cos(a)*size*.17,y+Math.sin(a)*size*.13,size*(.40+rnd()*.22),.28+i*.025,i*.027,Math.cos(a)*45,Math.sin(a)*34+25);}
  for(let i=0;i<4;i++){spawn('smoke',x+(i-1.5)*size*.20,y+size*.12,size*.62,.88+i*.06,.13+i*.045,(i-1.5)*12,34+i*4);}
 }
 function update(dt){for(const s of slots){if(s.life<=0)continue;s.life=Math.max(0,s.life-dt);if(s.life<=0||s.life>s.total){s.m.visible=false;continue;}
  const u=1-s.life/s.total;s.x+=s.vx*dt;s.y+=s.vy*dt;
  s.m.position.set(s.x,s.y,44);s.m.rotation.z=s.kind==='ring'?0:s.angle+u*.32;
  const scale=s.kind==='ring'?(.2+u*.8):s.kind==='smoke'?(.4+u*1.4):(.32+Math.sin(Math.PI*u*.83)*.88);
  s.m.scale.setScalar(s.size*scale);s.m.material.opacity=(1-u)*(s.kind==='smoke'?.58:s.kind==='ring'?.65:.88);
  s.m.renderOrder=s.kind==='ring'?106:s.kind==='smoke'?107:108;s.m.visible=true;
 }}
 function clear(){seed=1937;for(const s of slots){s.life=0;s.m.visible=false;}}
 function setReduced(v){reduced=!!v;if(reduced)clear();}
 return {burst,update,clear,setReduced,stats:()=>({capacity:slots.length,active:slots.filter(s=>s.life>0).length,reduced})};
}
window.ShanheArcade={createScore,kill,tick,create};
})();
