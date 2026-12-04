/* ART-21: grounded closed-loop tracks and bounded mechanical presentation. */
(() => {
'use strict';
const track=function track(s){
 const r=8.5,c=32,y=9.5,straight=2*c,arc=Math.PI*r,total=2*straight+2*arc;
 let u=((s%total)+total)%total,x,yy,a;
 if(u<straight){x=c-u;yy=y-r;a=Math.PI;}
 else if((u-=straight)<arc){const q=-Math.PI/2-u/r;x=-c+r*Math.cos(q);yy=y+r*Math.sin(q);a=q-Math.PI/2;}
 else if((u-=arc)<straight){x=-c+u;yy=y+r;a=0;}
 else {u-=straight;const q=Math.PI/2-u/r;x=c+r*Math.cos(q);yy=y+r*Math.sin(q);a=q-Math.PI/2;}
 const support=Math.abs(Math.sin(a))*3.05+Math.abs(Math.cos(a));
 return {x,y:Math.max(yy,support),angle:a,total};
};
const suspension=function suspension(t,travel,landing,recoil){
 const amount=Math.min(1,Math.abs(travel)/3.5);
 return {y:Math.sin(t*28)*.65*amount-1.6*Math.max(0,Math.min(1,landing)),tilt:Math.sin(t*17)*.027*amount,recoil:4.4*Math.max(0,Math.min(1,recoil))};
};
const bounds=new WeakMap();
function groundOffset(tex,height){
 if(!bounds.has(tex)){
  const c=document.createElement('canvas');c.width=tex.image.width;c.height=tex.image.height;const g=c.getContext('2d',{willReadFrequently:true});g.drawImage(tex.image,0,0);
  const p=g.getImageData(0,0,c.width,c.height).data;let row=-1;
  for(let y=c.height-1;y>=0&&row<0;y--)for(let x=0;x<c.width;x++)if(p[(y*c.width+x)*4+3]>=21){row=y;break;}
  bounds.set(tex,row<0?0:(c.height-1-row)/c.height);
 }
 return bounds.get(tex)*height;
}
function trackEvidence(T,t){
 const a=t.machine;if(!a)return null;t.g.updateWorldMatrix(true,true);
 let min=Infinity;
 for(const m of a.links){for(const x of [-.5,.5])for(const y of [-.5,.5])min=Math.min(min,m.localToWorld(new T.Vector3(x,y,0)).y-t.y);}
 return {minGround:min,offset:a.treadOffset,barrelAngle:a.pivot.rotation.z,recoil:a.recoil,suspension:a.upper.position.y,links:a.links.length,muzzle:a.muzzle};
}
window.ShanheMachine={track,suspension,groundOffset,trackEvidence};
})();
