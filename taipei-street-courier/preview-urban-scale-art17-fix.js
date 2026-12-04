/* ART-04: shared arcade presentation scale; no geographic or physics rescaling. */
(()=>{
 'use strict';
 const reference=Object.freeze({lat:25.045,lng:121.545,xPerDegree:20000,zPerDegree:22200});
 const roadFloors=Object.freeze({primary:10,primary_link:7,secondary:9,secondary_link:6.5,tertiary:8,tertiary_link:6,residential:6,unclassified:6,service:4.8,living_street:4.8});
 const roadDivisor=1.7,storey=3.4,bay=3.6;
 const project=(lat,lng)=>({x:(lng-reference.lng)*reference.xPerDegree,z:-(lat-reference.lat)*reference.zPerDegree});
 const roadWidth=encoded=>encoded/roadDivisor;
 const playableEncodedWidth=(encoded,highway)=>Math.max(encoded,(roadFloors[highway]||4.8)*roadDivisor);
 function buildingHeight(b){
  const raw=Number(b.h),metres=Number.isFinite(raw)&&raw>0?raw:18;
  const fit=Number(b.presentationScale)||1,w=Math.max(.1,Number(b.w)||12),d=Math.max(.1,Number(b.d)||12);
  const limit=Math.min(112,Math.sqrt(w*d)/fit*5.6);
  return Math.max(storey,Math.min(Math.floor(limit/storey)*storey,Math.round(metres*.9/storey)*storey));
 }
 const wallUV=(edge,height)=>({u:Math.max(.55,edge/bay),v:Math.max(.85,height/storey)});
 globalThis.TAIPEI_URBAN_SCALE=Object.freeze({reference,roadFloors,roadDivisor,storey,bay,project,roadWidth,playableEncodedWidth,buildingHeight,wallUV});
})();
