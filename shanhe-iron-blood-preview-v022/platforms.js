/* ART-22: fixed one-way platform layout. Infantry only; vehicles retain the ground lane. */
(() => {
'use strict';
const layout=[{"id":"village-low","x1":210,"x2":310,"y":44,"style":"wood"},{"id":"village-upper","x1":330,"x2":410,"y":90,"style":"wood"},{"id":"village-watch","x1":565,"x2":685,"y":62,"style":"sandbag"},{"id":"village-defence","x1":755,"x2":910,"y":48,"style":"sandbag"},{"id":"bridge-step","x1":1000,"x2":1100,"y":42,"style":"stone"},{"id":"bridge-mid","x1":1125,"x2":1280,"y":87,"style":"stone"},{"id":"bridge-high","x1":1305,"x2":1435,"y":132,"style":"stone"},{"id":"bridge-post","x1":1510,"x2":1710,"y":64,"style":"stone"},{"id":"rail-step","x1":1810,"x2":1900,"y":46,"style":"steel"},{"id":"rail-catwalk","x1":1930,"x2":2070,"y":98,"style":"steel"},{"id":"rail-perch","x1":2130,"x2":2250,"y":56,"style":"steel"},{"id":"rail-deck","x1":2290,"x2":2430,"y":92,"style":"steel"}];
const landing=function landing(x,prev,next,vy,dropId,platforms){
 if(vy>0)return null;
 let best=null;
 for(const p of platforms){if(p.id===dropId||x<p.x1-5||x>p.x2+5||prev<p.y-.05||next>p.y+.05)continue;if(!best||p.y>best.y)best=p;}
 return best;
};
const advance=function advance(o,dt,platforms){
 const prev=o.y;o.vy-=2100*dt;const next=prev+o.vy*dt;
 if(o.dropId){const ignored=platforms.find(p=>p.id===o.dropId);if(!ignored||prev<ignored.y-1)o.dropId=null;}
 const hit=landing(o.x,prev,next,o.vy,o.dropId,platforms);
 if(hit){o.y=hit.y;o.vy=0;o.grounded=true;o.platform=hit.id;}
 else if(next<=0){o.y=0;o.vy=0;o.grounded=true;o.platform=null;o.dropId=null;}
 else{o.y=next;o.grounded=false;o.platform=null;}
};
function build(parent,box,group,items=layout){
 for(const p of items){
  const width=p.x2-p.x1,g=group(parent,(p.x1+p.x2)/2,0,0),style=p.style;
  const palette=style==='wood'?[0x534838,0x927952,0xc8ab74]:style==='stone'?[0x5d6255,0x969781,0xc7bea0]:style==='sandbag'?[0x555344,0x878168,0xbdb28c]:[0x414b46,0x6b776c,0xa8ad93];
  const [dark,mid,light]=palette,deck=style==='stone'?14:10;
  // Open underpass keeps one-way behavior visually credible.
  for(const x of [-width*.40,width*.40]){
   box(g,x,(p.y-deck)/2,0,style==='stone'?13:7,p.y-deck,1,dark);
   box(g,x-2,(p.y-deck)/2,1,2,p.y-deck,1,mid);
   box(g,x,2,2,style==='stone'?19:12,4,1,mid);
  }
  box(g,0,p.y-deck/2,3,width,deck,1,dark);
  box(g,0,p.y-deck/2+1,4,width-2,deck-3,1,mid);
  box(g,0,p.y-1,5,width,2,1,light);
  const count=Math.ceil(width/16);for(let i=0;i<count;i++){const x=-width/2+(i+.5)*width/count;
   box(g,x,p.y-deck/2,5,1,deck-3,1,dark);
   if(style==='steel'||style==='wood')box(g,x+3,p.y-4,6,1.7,1.7,1,light);
  }
  if(style==='sandbag'){for(let i=0;i<count;i++){const x=-width/2+(i+.5)*width/count;box(g,x,p.y-5,6,width/count-1,8,1,mid);box(g,x,p.y-2,7,width/count-3,1.5,1,light);}}
  if(style==='steel'){for(const x of [-width*.30,width*.30]){const brace=box(g,x,p.y*.38,2,3,p.y*.63,1,mid);brace.rotation.z=x<0?-.35:.35;}}
 }
}
const api={layout,landing,advance,build};
if(typeof window!=='undefined')window.ShanhePlatforms=api;
if(typeof module!=='undefined'&&module.exports)module.exports=api;
})();
