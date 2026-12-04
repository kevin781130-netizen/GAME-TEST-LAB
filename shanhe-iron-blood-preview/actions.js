/* ART-19: presentation-only action envelopes. No combat state mutations. */
window.ShanheActions={sample:function sample(shot=0,melee=0,hit=0,death=0){
 const clamp=x=>Math.max(0,Math.min(1,x));
 const s=clamp(shot/.16),m=clamp(melee/.16),h=clamp(hit/.22),d=clamp(death/.42);
 const strike=m>0?Math.sin(Math.PI*(1-m)):0;
 const hurt=h*h,fire=s*s,fall=d*d*(3-2*d);
 return {action:death>0?'death':melee>0?'melee':hit>0?'hit':shot>0?'fire':'none',torso:fire*.055+strike*(-.19)+hurt*.14,head:fire*.025+hurt*.10,shift:-fire*.8+strike*2.3-hurt*1.5,meleeAngle:melee>0?(.70-1.15*(1-m)):0,recoil:fire*.9,fallAngle:fall*Math.PI/2,fallScale:1-fall*.10,hitTint:hurt};
}};
