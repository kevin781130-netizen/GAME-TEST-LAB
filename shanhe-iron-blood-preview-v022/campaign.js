/* ART-40: two-mission in-memory campaign, separate from game simulation. */
(()=>{'use strict';
function campaignFactory(){
 const missions=[{title:"盧溝曉月",landmarks:["近郊村落","盧溝石橋","鐵道工業區"],waves:[["rifle","charger"],["rifle","heavy","charger"],["heavy","rifle","charger","rifle"]],bossHP:[160,220,300],spawnDelay:.75},{title:"鐵道烽火",landmarks:["前線村落","封鎖石橋","鐵道要塞"],waves:[["rifle","charger","rifle"],["heavy","rifle","charger","heavy"],["heavy","rifle","charger","rifle","heavy"]],bossHP:[200,280,360],spawnDelay:.65}];
 let index=0,bank=0,result=null,hero=null,difficulty='normal',practice=false;
 function begin(id,mode='normal'){index=0;bank=0;result=null;hero=id;difficulty=['easy','normal','hard'].includes(mode)?mode:'normal';practice=false;}
 function beginPractice(id,mode,mission){begin(id,mode);index=mission===2?1:0;practice=true;}
 function restore(v){if(!v||!['zhao_tieshan','lin_wanqing'].includes(v.hero)||![1,2].includes(v.mission)||!Number.isSafeInteger(v.bank)||v.bank<0||!((v.mission===1&&v.stage==='ready'&&v.bank===0)||(v.mission===1&&v.stage==='clear'&&v.bank>0)||(v.mission===2&&v.stage==='ready'&&v.bank>0)))return false;index=v.mission-1;bank=v.bank;hero=v.hero;difficulty=['easy','normal','hard'].includes(v.difficulty)?v.difficulty:'normal';practice=false;result=v.stage==='clear'?'clear':null;return true;}
 function retry(){if(result==="clear"&&!practice)return false;result=null;return true;}
 function finish(win,score){if(result!==null)return false;result=win?"clear":"fail";if(win)bank+=Math.max(0,Number.isFinite(score)?Math.floor(score):0);return true;}
 function next(){if(practice||result!=="clear"||index>=missions.length-1)return false;index++;result=null;return true;}
 function config(){const c=missions[index];return {...c,landmarks:[...c.landmarks],waves:c.waves.map(w=>[...w]),bossHP:c.bossHP.map(hp=>Math.round(hp*window.ShanheRecords.difficulty(difficulty).hp))};}
 function stats(){return {mission:index+1,total:missions.length,bank,result,hero,difficulty,practice,canAdvance:!practice&&result==="clear"&&index<missions.length-1,complete:!practice&&result==="clear"&&index===missions.length-1};}
 return {begin,beginPractice,restore,retry,finish,next,config,stats};
}
window.ShanheCampaign={create:campaignFactory};
})();
