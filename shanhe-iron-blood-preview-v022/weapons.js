/* ART-26: fictional arcade weapon profiles and optional supply pickups. */
(() => {
'use strict';
const specs={
 default:{name:'預設武器',damage:25,speed:900,delay:.33,count:1,spread:0,life:1.25},
 machine_gun:{name:'機槍',damage:14,speed:1050,delay:.08,count:1,spread:0,life:1.25},
 shotgun:{name:'散彈槍',damage:17,speed:720,delay:.58,count:5,spread:.17,life:.24,amount:24,color:0xc9a36b,code:'S'},
 flame:{name:'火焰槍',damage:9,speed:410,delay:.095,count:2,spread:.105,life:.23,amount:100,color:0xc27643,code:'F'},
 rocket:{name:'火箭炮',damage:95,speed:540,delay:.85,count:1,spread:0,life:1.1,amount:12,color:0x91a680,code:'R',radius:75}
};
const locations=[{id:'shotgun',x:600,platform:'village-watch'},{id:'flame',x:1200,platform:'bridge-mid'},{id:'rocket',x:1980,platform:'rail-catwalk'}];
function current(p){return p.special?.[p.selectedWeapon]>0?p.selectedWeapon:p.ammo>0?'machine_gun':'default';}
function ammo(p){const id=current(p);return id==='default'?-1:id==='machine_gun'?p.ammo:p.special[id];}
function consume(p,id){if(id==='machine_gun'){if(--p.ammo<=0)p.ammo=-1;}else if(id!=='default'){p.special[id]=Math.max(0,p.special[id]-1);if(!p.special[id])p.selectedWeapon='base';}}
function cycle(p){const options=['base',...['shotgun','flame','rocket'].filter(id=>p.special[id]>0)];p.selectedWeapon=options[(options.indexOf(p.selectedWeapon)+1)%options.length];return current(p);}
function build(world,box,group,platforms,items=locations){
 return items.map(s=>{const floor=platforms.find(p=>p.id===s.platform),w=specs[s.id],root=group(world,s.x,floor.y,17);
  box(root,0,10,0,27,20,4,0x393a30);box(root,0,10,3,23,16,2,w.color);box(root,0,3,4,23,3,1,0x34392f);
  const marker=group(root,0,27,4);box(marker,0,0,0,14,14,1,0x30392e);
  if(s.id==='shotgun'){box(marker,0,0,2,10,3,1,0xf4ddb0);box(marker,0,5,2,10,2,1,0xf4ddb0);}
  else if(s.id==='flame'){const m=box(marker,0,0,2,6,9,1,0xf5a24d);m.rotation.z=.4;box(marker,0,-2,3,3,5,1,0xffd49c);}
  else {box(marker,0,0,2,4,10,1,0xe7dfb6);box(marker,0,-3,2,9,3,1,0xe7dfb6);}
  return {...s,y:floor.y,root,marker,taken:false};});
}
function collect(items,p,time,{remove,announce,fx}){
 for(const q of items){if(q.taken)continue;q.marker.position.y=27+Math.sin(time*5+q.x)*2;
  if(!p.mounted&&p.grounded&&p.platform===q.platform&&Math.abs(p.x-q.x)<24&&Math.abs(p.y-q.y)<2){
   q.taken=true;p.special[q.id]+=specs[q.id].amount;p.selectedWeapon=q.id;remove(q.root);
   announce('取得 '+specs[q.id].name+' · '+specs[q.id].amount+' 發');fx('pickup',p.x,p.y+28,48,.55);
  }}
}
window.ShanheWeapons={specs,locations,current,ammo,consume,cycle,build,collect};
})();
