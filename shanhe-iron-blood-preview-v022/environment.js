/* ART-13: deterministic, local-only presentation textures and bounded atmosphere. */
(() => {
'use strict';
function rng(seed){let n=seed>>>0;return ()=>{n=(Math.imul(n,1664525)+1013904223)>>>0;return n/4294967296;};}
function canvas(w,h){const c=document.createElement('canvas');c.width=w;c.height=h;return c;}
function texture(T,c){const t=new T.CanvasTexture(c);t.encoding=T.sRGBEncoding;t.magFilter=T.LinearFilter;t.minFilter=T.LinearFilter;t.generateMipmaps=false;return t;}
function materialize(T,source,id){
 const image=source.image,w=Math.min(2048,image.width*2),h=Math.min(2048,image.height*2);
 const c=canvas(w,h),ctx=c.getContext('2d',{willReadFrequently:true});
 if(!ctx||!w||!h)return source;
 ctx.drawImage(image,0,0,w,h);
 const d=ctx.getImageData(0,0,w,h),p=d.data,rand=rng(1937+id.length*71);
 const intensity=id==='stage_road'?15:id==='stage_mountains'?5:10;
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){
   const i=(y*w+x)*4;if(p[i+3]===0)continue;
   const n=(rand()-.5)*intensity+(Math.sin(x*.083+y*.16)+Math.sin(x*.027-y*.041))*intensity*.16;
   const shade=(.5-y/h)*intensity*.32;
   for(let j=0;j<3;j++)p[i+j]=Math.max(0,Math.min(255,p[i+j]+n+shade));
 }
 ctx.putImageData(d,0,0);
 // Clip subtle weathering marks to original alpha, never add opaque silhouettes.
 ctx.globalCompositeOperation='source-atop';
 const marks=id==='stage_road'?180:id==='stage_mountains'?0:100;
 for(let k=0;k<marks;k++){
   const x=rand()*w,y=rand()*h,l=2+rand()*Math.min(20,w*.035);
   ctx.strokeStyle=k%2?'rgba(38,43,35,.095)':'rgba(229,212,176,.13)';
   ctx.lineWidth=.5+rand()*1.5;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x+l,y+(rand()-.5)*4);ctx.stroke();
 }
 return texture(T,c);
}
function soft(T,kind){
 const c=canvas(128,128),ctx=c.getContext('2d');
 const g=ctx.createRadialGradient(64,64,1,64,64,63);
 if(kind==='shadow'){g.addColorStop(0,'rgba(17,23,19,.67)');g.addColorStop(.55,'rgba(25,31,24,.34)');g.addColorStop(1,'rgba(25,31,24,0)');}
 else if(kind==='haze'){g.addColorStop(0,'rgba(207,205,180,.38)');g.addColorStop(.45,'rgba(198,201,181,.20)');g.addColorStop(1,'rgba(198,201,181,0)');}
 else{g.addColorStop(0,'rgba(106,111,100,.45)');g.addColorStop(.55,'rgba(126,127,113,.23)');g.addColorStop(1,'rgba(126,127,113,0)');}
 ctx.fillStyle=g;ctx.fillRect(0,0,128,128);return texture(T,c);
}
function create(T,parent,cache){
 const ids=['stage_road','stage_bridge','stage_village','stage_rail_depot','stage_rubble','stage_mountains'];
 let decorated=0;
 for(const id of ids){if(!cache[id])continue;try{const before=cache[id],after=materialize(T,before,id);if(after!==before){cache[id]=after;before.dispose();decorated++;}}catch(e){/* safe fallback: retain unmodified source */}}
 const root=new T.Group();root.name='ART13Atmosphere';parent.add(root);
 const geo=new T.PlaneGeometry(1,1),shadow=soft(T,'shadow'),haze=soft(T,'haze'),smoke=soft(T,'smoke');
 function plane(map,opacity,x,y,z,w,h){const m=new T.Mesh(geo,new T.MeshBasicMaterial({map,transparent:true,depthWrite:false,opacity,side:T.DoubleSide}));m.position.set(x,y,z);m.scale.set(w,h,1);root.add(m);return m;}
 const fog=Array.from({length:8},(_,i)=>plane(haze,.44,160+i*420,95+(i%3)*22,-180,480,120));
 const plumes=Array.from({length:6},(_,i)=>plane(smoke,.65,2230+(i%2)*310,220+i%3*28,-240,88,110));
 const shadows=Array.from({length:16},()=>{const m=plane(shadow,.9,0,1,10,38,9);m.visible=false;return m;});
 const specks=Array.from({length:12},(_,i)=>plane(haze,.18,0,0,-40,5+i%3*2,5+i%3*2));
 const atmosphere={decorated,root,fog,plumes,shadows,specks,quality:'high',budget:{fog:8,plumes:6,shadows:16,specks:12}};
 function setQuality(pixelRatio){
  const level=pixelRatio<.9?'low':pixelRatio<1.15?'balanced':'high';
  if(atmosphere.quality===level)return atmosphere.budget;
  const budgets={low:{fog:4,plumes:2,shadows:8,specks:4},balanced:{fog:6,plumes:4,shadows:12,specks:8},high:{fog:8,plumes:6,shadows:16,specks:12}};
  atmosphere.quality=level;atmosphere.budget=budgets[level];
  for(let i=0;i<fog.length;i++)fog[i].visible=i<atmosphere.budget.fog;
  for(let i=0;i<plumes.length;i++)plumes[i].visible=i<atmosphere.budget.plumes;
  for(let i=0;i<specks.length;i++)specks[i].visible=i<atmosphere.budget.specks;
  for(let i=atmosphere.budget.shadows;i<shadows.length;i++)shadows[i].visible=false;
  return atmosphere.budget;
 }
 atmosphere.setQuality=setQuality;setQuality(1.5);
 return atmosphere;
}
function update(a,state){
 if(!a)return;const {time,camX,player,tank,enemies,boss,crate,mission}=state,t=Number.isFinite(time)?time:0,rail=mission==='rail-fire',budget=a.budget;
 for(let i=0;i<budget.fog;i++){const m=a.fog[i];m.position.x=160+i*420+(camX-480)*.18+Math.sin(t*.25+i)*35;m.position.y=95+(i%3)*22+Math.sin(t*.32+i)*7;m.material.color.setHex(rail?0xd2ae8d:0xffffff);m.material.opacity=rail?.52:.44;}
 for(let i=0;i<budget.plumes;i++){const m=a.plumes[i],phase=(t*.22+i*.19)%1;m.position.x=(rail?[745,2120,2540][i%3]:2230+(i%2)*310)+phase*75;m.position.y=200+phase*130;m.scale.set(65+phase*80,75+phase*80,1);m.material.color.setHex(rail?0xa99587:0xffffff);m.material.opacity=(rail?.64:.52)*(1-phase);}
 const actors=[];
 if(player&&!player.mounted)actors.push([player.x,player.y,32,player.platform?player.y:0]);
 if(tank&&tank.hp>0)actors.push([tank.x,tank.y,83]);
 for(const e of enemies||[]){const feet=e.art?.motion.pose?.feet,planted=feet?.filter(f=>f.y===0),offset=planted?.length?planted.reduce((n,f)=>n+f.x+1.5,0)/planted.length:0;actors.push([e.x+offset*e.face*Math.abs(e.g.scale.x),e.y,e.type==='heavy'?48:35,e.perch?e.y:0]);}
 if(boss)actors.push([2510,0,195]);
 if(crate)actors.push([530,0,27]);
 for(let i=0;i<budget.shadows;i++){const m=a.shadows[i],actor=actors[i];m.visible=!!actor;if(!actor)continue;const [x,y,w,floor=0]=actor,alt=Math.max(0,y-floor);m.position.set(x,floor-1.5,10);m.scale.set(w*(1+Math.min(alt,180)/400),Math.min(13,Math.max(6,w*.13)),1);m.material.opacity=.88/(1+alt/65);}
 for(let i=0;i<budget.specks;i++){const m=a.specks[i];m.position.x=camX-480+((i*113+t*9)%960);m.position.y=24+((i*37+Math.sin(t*.7+i)*19+180)%180);}
}
window.ShanheEnvironment={create,update};
})();
