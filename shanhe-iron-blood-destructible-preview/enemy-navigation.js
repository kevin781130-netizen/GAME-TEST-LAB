/* ART-24: lightweight A* navigation over the existing one-way platform graph. */
(() => {
'use strict';
const GROUND='ground';
const DEFAULTS={gravity:2100,jumpVelocity:725,horizontalMargin:12,edgeInset:3,landingInset:8};
const byId=(id,platforms)=>platforms.find(p=>p.id===id)||null;
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const surfaceOf=(actor,platforms)=>{
 if(actor?.platform&&byId(actor.platform,platforms))return actor.platform;
 return GROUND;
};
function jumpTime(deltaY,velocity=DEFAULTS.jumpVelocity,gravity=DEFAULTS.gravity){
 const d=velocity*velocity-2*gravity*deltaY;
 if(d<0)return null;
 return (velocity+Math.sqrt(d))/gravity;
}
function intervalGap(a,b){
 if(a.x2<b.x1)return b.x1-a.x2;
 if(b.x2<a.x1)return a.x1-b.x2;
 return 0;
}
function canTransition(from,to,speed,options={}){
 const o={...DEFAULTS,...options};
 if(from.id===GROUND)return to.id!==GROUND&&to.y<=o.jumpVelocity*o.jumpVelocity/(2*o.gravity)+.001;
 if(to.id===GROUND)return true;
 const time=jumpTime(to.y-from.y,o.jumpVelocity,o.gravity);
 return time!==null&&intervalGap(from,to)<=speed*time+o.horizontalMargin;
}
function route(startId,targetId,platforms,speed=85,options={}){
 if(startId===targetId)return [startId];
 const nodes=[{id:GROUND,x1:-Infinity,x2:Infinity,y:0},...platforms];
 const nodeById=new Map(nodes.map(n=>[n.id,n]));
 if(!nodeById.has(startId)||!nodeById.has(targetId))return [];
 const distances=new Map(nodes.map(n=>[n.id,Infinity])),previous=new Map(),open=new Set(nodes.map(n=>n.id));
 distances.set(startId,0);
 while(open.size){
  let current=null,best=Infinity;
  for(const id of open){const d=distances.get(id);if(d<best){best=d;current=id;}}
  if(current===null||best===Infinity)break;
  if(current===targetId)break;
  open.delete(current);
  const from=nodeById.get(current);
  for(const to of nodes){
   if(!open.has(to.id)||to.id===current||!canTransition(from,to,speed,options))continue;
   const gap=from.id===GROUND||to.id===GROUND?0:intervalGap(from,to);
   const cost=from.id===GROUND?1+to.y/300:to.id===GROUND?1.35+from.y/250:1+gap/Math.max(40,speed*.75)+Math.abs(to.y-from.y)/300;
   const next=best+cost;
   if(next<distances.get(to.id)){distances.set(to.id,next);previous.set(to.id,current);}
  }
 }
 if(distances.get(targetId)===Infinity)return [];
 const path=[targetId];let cursor=targetId;
 while(cursor!==startId){cursor=previous.get(cursor);if(!cursor)return [];path.unshift(cursor);}
 return path;
}
function segmentRect(x0,y0,x1,y1,left,bottom,right,top){
 let t0=0,t1=1;const dx=x1-x0,dy=y1-y0;
 const p=[-dx,dx,-dy,dy],q=[x0-left,right-x0,y0-bottom,top-y0];
 for(let i=0;i<4;i++){
  if(Math.abs(p[i])<1e-9){if(q[i]<0)return false;continue;}
  const r=q[i]/p[i];
  if(p[i]<0){if(r>t1)return false;if(r>t0)t0=r;}
  else{if(r<t0)return false;if(r<t1)t1=r;}
 }
 return t0<=t1;
}
function blocksShot(x0,y0,x1,y1,platforms){
 for(const p of platforms){
  const thickness=p.style==='stone'?14:10;
  if(segmentRect(x0,y0,x1,y1,p.x1,p.y-thickness,p.x2,p.y+1))return true;
 }
 return false;
}
function canFire(actor,target,platforms,range){
 if(actor.grounded===false)return false;
 const x0=actor.x,y0=actor.y+30,x1=target.x,y1=target.y+30;
 return Math.hypot(x1-x0,y1-y0)<=range&&!blocksShot(x0,y0,x1,y1,platforms);
}
function moveToward(actor,x,speed,dt){
 const dx=x-actor.x,step=speed*dt;
 if(Math.abs(dx)<=step){actor.x=x;return true;}
 actor.x+=Math.sign(dx)*step;actor.face=Math.sign(dx)||actor.face||1;return false;
}
function createState(){
 return {state:'idle',route:[],nextSurface:null,airTarget:null,airTargetX:null,launchX:null,landingX:null,jumps:0,falls:0};
}
function update(actor,target,platforms,dt,options={}){
 const o={...DEFAULTS,...options},speed=Math.max(1,o.speed||85);
 const nav=actor.nav||(actor.nav=createState()),current=surfaceOf(actor,platforms),goal=surfaceOf(target,platforms);
 if(!actor.grounded){
  if(nav.airTarget===GROUND)nav.airTargetX=target.x;
  else if(nav.airTarget){
   const landing=byId(nav.airTarget,platforms);
   if(landing){nav.airTargetX=clamp(nav.airTargetX??((landing.x1+landing.x2)/2),landing.x1+o.landingInset,landing.x2-o.landingInset);}
  }
  if(nav.airTargetX!==null&&nav.airTargetX!==undefined)moveToward(actor,nav.airTargetX,speed,dt);
  else moveToward(actor,target.x,speed,dt);
  nav.state=nav.airTarget===GROUND?'fall':'jump';
  return nav;
 }
 if(nav.airTarget){
  if(current===nav.airTarget&&nav.airTarget===GROUND)nav.falls++;
  nav.airTarget=null;nav.airTargetX=null;
 }
 if(current===goal){
  nav.state='chase';nav.route=[current];nav.nextSurface=null;nav.launchX=null;nav.landingX=null;
  moveToward(actor,target.x,speed,dt);
  return nav;
 }
 const path=route(current,goal,platforms,speed,o);
 nav.route=path;nav.nextSurface=path[1]||null;
 if(path.length<2){nav.state='unreachable';moveToward(actor,target.x,speed,dt);return nav;}
 const next=path[1];
 if(current===GROUND){
  const to=byId(next,platforms);if(!to){nav.state='unreachable';return nav;}
  const side=Math.sign(target.x-actor.x)||1,landingX=clamp(target.x-side*32,to.x1+o.landingInset,to.x2-o.landingInset);
  nav.launchX=landingX;nav.landingX=landingX;nav.state='approach_jump';
  if(moveToward(actor,landingX,speed,dt)){
   actor.vy=o.jumpVelocity;actor.grounded=false;actor.platform=null;actor.dropId=null;
   nav.airTarget=next;nav.airTargetX=landingX;nav.state='jump';nav.jumps++;
  }
  return nav;
 }
 const from=byId(current,platforms);
 if(!from){nav.state='unreachable';return nav;}
 if(next===GROUND){
  const exitX=target.x<(from.x1+from.x2)/2?from.x1-o.edgeInset*2:from.x2+o.edgeInset*2;
  nav.launchX=exitX;nav.landingX=target.x;nav.state='approach_drop';
  moveToward(actor,exitX,speed,dt);
  if(actor.x<from.x1||actor.x>from.x2){nav.airTarget=GROUND;nav.airTargetX=target.x;nav.state='fall';}
  return nav;
 }
 const to=byId(next,platforms);if(!to){nav.state='unreachable';return nav;}
 const overlapLeft=Math.max(from.x1+o.edgeInset,to.x1+o.edgeInset);
 const overlapRight=Math.min(from.x2-o.edgeInset,to.x2-o.edgeInset);
 let launchX,landingX;
 if(overlapLeft<=overlapRight){
  launchX=clamp(actor.x,overlapLeft,overlapRight);
  landingX=clamp(target.x-(Math.sign(target.x-actor.x)||1)*32,overlapLeft,overlapRight);
 }else if(to.x1>from.x2){
  launchX=from.x2-o.edgeInset;landingX=to.x1+o.edgeInset;
 }else{
  launchX=from.x1+o.edgeInset;landingX=to.x2-o.edgeInset;
 }
 nav.launchX=launchX;nav.landingX=landingX;nav.state='approach_jump';
 if(moveToward(actor,launchX,speed,dt)){
  actor.vy=o.jumpVelocity;actor.grounded=false;actor.platform=null;actor.dropId=null;
  nav.airTarget=next;nav.airTargetX=landingX;nav.state='jump';nav.jumps++;
 }
 return nav;
}
const api={GROUND,DEFAULTS,jumpTime,intervalGap,canTransition,route,blocksShot,canFire,createState,update,surfaceOf};
if(typeof window!=='undefined')window.ShanheEnemyNavigation=api;
if(typeof module!=='undefined'&&module.exports)module.exports=api;
})();
