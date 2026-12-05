/* ART-41: mission-local geometry, spawn perches and interactive locations. */
(()=>{'use strict';
function makeMap(id,base){
 const first={id:"lugou",sky:"stage_sky",ridge:"stage_mountains",road:"stage_road",zones:[{trigger:320,gate:960,perches:{0:"village-defence"}},{trigger:1120,gate:1760,perches:{0:"bridge-post"}},{trigger:1920,gate:2720,perches:{1:"rail-perch",3:"rail-deck"}}],platforms:base.platforms,props:base.props,rescues:base.rescues,weapons:base.weapons,crateX:530,tankX:420,scenery:[["stage_village",1000,270,475,100],["stage_bridge",1220,292,1440,105],["stage_rail_depot",1100,310,2470,133]],reeds:[80,280,630,930,1090,1420,1690,1830,2070,2310,2630,2850],rubble:[190,820,1790,1940,2160,2700]};
 if(id!==2)return first;
 const platform=(id,x1,x2,y,style)=>({id,x1,x2,y,style});
 const platforms=[platform("outpost-low",205,315,40,"wood"),platform("outpost-upper",340,455,88,"wood"),platform("outpost-supply",520,635,60,"sandbag"),platform("outpost-rampart",690,820,105,"sandbag"),platform("bridge-entry",955,1055,46,"stone"),platform("bridge-span",1090,1220,90,"stone"),platform("bridge-overlook",1250,1380,120,"stone"),platform("bridge-bastion",1440,1610,72,"stone"),platform("bridge-exit",1640,1685,45,"stone"),platform("rail-stair",1760,1880,42,"steel"),platform("rail-supply",1915,2040,86,"steel"),platform("rail-tower",2070,2170,116,"steel"),platform("rail-service",2200,2320,62,"steel"),platform("rail-command",2350,2460,100,"steel")];
 const prop=(id,type,x,floor,width,height,hp,extra={})=>({id,type,x,floor,width,height,hp,...extra});
 const barrel=(id,x,floor)=>prop(id,"barrel",x,floor,22,34,25,{radius:110}),crate=(id,x,floor)=>prop(id,"wood",x,floor,32,32,35),bag=(id,x,floor)=>prop(id,"sandbag",x,floor,46,38,80);
 return {id:"rail-fire",sky:"m2_sky",ridge:"m2_ridge",road:"m2_road",zones:[{trigger:300,gate:900,perches:{0:"outpost-rampart"}},{trigger:1050,gate:1700,perches:{0:"bridge-overlook",3:"bridge-bastion"}},{trigger:1840,gate:2720,perches:{0:"rail-tower",3:"rail-command"}}],platforms,props:[barrel("m2-barrel-outpost",650,0),crate("m2-crate-outpost",745,0),bag("m2-bag-outpost",835,0),crate("m2-crate-span",1150,90),barrel("m2-barrel-overlook",1320,120),bag("m2-bag-bastion",1530,72),barrel("m2-barrel-rail",1810,0),crate("m2-crate-supply",1950,86),barrel("m2-barrel-supply",2010,86),bag("m2-bag-service",2250,62),prop("m2-ammo-command","ammo",2410,100,30,36,25,{drop:120}),barrel("m2-barrel-yard",2640,0)],rescues:[{...base.rescues[0],id:"m2-rescue-outpost",name:"前線居民",x:395,platform:"outpost-upper"},{...base.rescues[1],id:"m2-rescue-bridge",name:"橋頭工人",x:1320,platform:"bridge-overlook"},{...base.rescues[2],id:"m2-rescue-rail",name:"鐵道維修員",x:2270,platform:"rail-service"}],weapons:[{id:"shotgun",x:575,platform:"outpost-supply"},{id:"flame",x:1150,platform:"bridge-span"},{id:"rocket",x:1980,platform:"rail-supply"}],crateX:480,tankX:360,scenery:[["m2_outpost",850,250,390,96],["m2_checkpoint",710,235,790,103],["m2_bridge",950,275,1310,103],["m2_fortress",1500,350,2380,147]],reeds:[90,320,890,980,1450,1735,1900,2290,2680],rubble:[150,470,705,915,1100,1570,1790,2055,2340,2570,2790]};
}
function validateMap(m){
 const fail=s=>{throw Error("map "+m.id+": "+s);},ids=new Set(),byId=new Map(m.platforms.map(p=>[p.id,p]));
 for(const p of m.platforms){if(ids.has(p.id)||p.x1<0||p.x2>2880||p.x2-p.x1<40||p.y<=0||p.y>133)fail("invalid platform "+p.id);ids.add(p.id);}
 let last=0;for(const z of m.zones){if(z.trigger<=last||z.gate<=z.trigger||z.gate>2880)fail("gate order");for(const id of Object.values(z.perches)){const p=byId.get(id);if(!p||p.x1<=last||p.x2>=z.gate)fail("invalid perch "+id);}last=z.gate;}
 for(const item of [...m.rescues,...m.weapons]){const p=byId.get(item.platform);if(!p||item.x<p.x1+10||item.x>p.x2-10||p.y>125)fail("unreachable pickup "+item.id);}
 const props=new Set();for(const q of m.props){if(props.has(q.id)||q.x-q.width/2<0||q.x+q.width/2>2880||q.hp<=0)fail("invalid prop "+q.id);props.add(q.id);if(q.floor&&!m.platforms.some(p=>p.y===q.floor&&q.x-q.width/2>=p.x1&&q.x+q.width/2<=p.x2))fail("unsupported prop "+q.id);}
 return true;
}
window.ShanheMaps={get:makeMap,validate:validateMap};
})();
