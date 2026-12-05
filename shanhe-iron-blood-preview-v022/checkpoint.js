/* ART-45: versioned local campaign checkpoints; no mid-mission state or network. */
(()=>{'use strict';
function createCheckpoint(host){
 const key="shanhe.campaign.v1",heroes=["zhao_tieshan","lin_wanqing"];
 let status="empty",record=null;
 function valid(v){return !!v&&v.schema===1&&heroes.includes(v.hero)&&(v.difficulty===undefined||['easy','normal','hard'].includes(v.difficulty))&&[1,2].includes(v.mission)&&["ready","clear","complete"].includes(v.stage)&&Number.isSafeInteger(v.bank)&&v.bank>=0&&v.bank<=1000000000&&((v.mission===1&&v.stage==="ready"&&v.bank===0)||(v.mission===1&&v.stage==="clear"&&v.bank>0)||(v.mission===2&&v.stage==="ready"&&v.bank>0)||(v.mission===2&&v.stage==="complete"&&v.bank>0));}
 function load(){try{const raw=host.localStorage.getItem(key);if(raw===null){record=null;status="empty";return null;}let data;try{data=JSON.parse(raw);}catch{record=null;status="invalid";return null;}if(!valid(data)){record=null;status="invalid";return null;}record={schema:1,hero:data.hero,mission:data.mission,stage:data.stage,bank:data.bank,difficulty:data.difficulty||'normal'};status="saved";return {...record};}catch{record=null;status="unavailable";return null;}}
 function save(s){const v={schema:1,hero:s.hero,mission:s.mission,stage:s.complete?"complete":s.canAdvance?"clear":"ready",bank:s.bank,difficulty:s.difficulty||'normal'};if(!valid(v)){status="invalid";return false;}try{host.localStorage.setItem(key,JSON.stringify(v));record=v;status="saved";return true;}catch{status="unavailable";return false;}}
 function snapshot(){return {status,record:record?{...record}:null,canResume:!!record&&record.stage!=="complete",unlocked:record&&(record.mission===2||record.stage==="clear")?2:1};}
 return {load,save,snapshot,valid};
}
window.ShanheCheckpoint={create:createCheckpoint};
})();
