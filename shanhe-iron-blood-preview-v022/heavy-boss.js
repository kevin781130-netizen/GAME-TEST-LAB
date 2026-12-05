/* ART-43: original fictional arcade encounter profiles. */
(()=>{'use strict';
function bossProfile(phase,cycle=0){
 const stages=[
 {name:"雙聯砲塔",warning:"雙聯砲擊 · 躲避鎖定方向",count:2,spread:.11,damage:15,speed:340,wind:1.05,recover:1.55},
 {name:"重裝動力艙",warning:"扇形彈幕 · 尋找空隙",count:5,spread:.22,damage:13,speed:300,wind:1.15,recover:1.35},
 {name:"裝甲核心",warning:cycle%2===0?"廣角彈幕 · 注意預警":"集中彈幕 · 離開鎖定方向",count:cycle%2===0?7:3,spread:cycle%2===0?.25:.09,damage:16,speed:330,wind:cycle%2===0?1.25:.85,recover:1.25}
 ];
 const s=stages[phase];if(!s)throw Error("invalid boss phase");
 return {...s,offsets:Array.from({length:s.count},(_,i)=>(i-(s.count-1)/2)*s.spread)};
}
window.ShanheHeavyBoss={profile:bossProfile};
})();
