/* ART-08: deterministic visual-only effect curves. */
window.ShanheFX={sample:function sample(kind,t){
 const u=Math.max(0,Math.min(1,t));
 const recipes={muzzle:[1,.3,0],impact:[.45,1.1,0],smoke:[.5,1.8,1],pickup:[.65,1.4,.4]};
 const [a,b,rise]=recipes[kind]||recipes.impact;
 return {scale:a+(b-a)*u,opacity:(1-u)*(kind==="smoke"?.68:1),rise:u*rise};
}};
