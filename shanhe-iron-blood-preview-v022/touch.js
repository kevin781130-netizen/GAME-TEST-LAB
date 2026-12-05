/* ART-48: independent multi-pointer input state. */
(()=>{'use strict';
function createTouch(onChange,onRetry){
 const valid=new Set(["KeyA","KeyD","KeyW","KeyS","Space","KeyJ","KeyL","KeyF","KeyE","KeyQ","ShiftLeft","ControlLeft","KeyR"]);
 const pointers=new Map();
 function snapshot(){return {pointers:pointers.size,held:[...new Set([...pointers.values()].filter(k=>k!=="KeyR"))]};}
 function emit(){onChange(snapshot().held);}
 function down(id,key){if(!valid.has(key)||pointers.has(id))return false;pointers.set(id,key);if(key==="KeyR"){onRetry();return true;}emit();return true;}
 function up(id){if(!pointers.delete(id))return false;emit();return true;}
 function clear(){pointers.clear();emit();}
 return {down,up,clear,snapshot};
}
window.ShanheTouch={create:createTouch};
})();
