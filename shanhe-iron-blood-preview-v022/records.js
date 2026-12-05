/* ART-46: isolated local high-score tables and permanent mission unlock. */
(()=>{'use strict';
function createRecords(host){
 const key="shanhe.records.v1",modes=["easy","normal","hard"],tables=["mission1","mission2","campaign","practice1","practice2"];
 let data={schema:1,unlocked:1,best:{}},status="empty";
 const score=v=>Number.isSafeInteger(v)&&v>=0&&v<=1000000000;
 function load(){try{const raw=host.localStorage.getItem(key);if(raw===null){status="empty";return;}const x=JSON.parse(raw);if(!x||x.schema!==1||![1,2].includes(x.unlocked)||!x.best||typeof x.best!=="object")throw Error("invalid");const best={};for(const mode of modes){best[mode]={};for(const table of tables){const v=x.best[mode]?.[table];if(score(v))best[mode][table]=v;}}data={schema:1,unlocked:x.unlocked,best};status="saved";}catch{status="unavailable";}}
 function persist(){try{host.localStorage.setItem(key,JSON.stringify(data));status="saved";return true;}catch{status="unavailable";return false;}}
 function unlock(n){if(n===2&&data.unlocked<2){data.unlocked=2;persist();}return data.unlocked;}
 function submit(mode,table,value){if(!modes.includes(mode)||!tables.includes(table)||!score(value))return false;const bucket=data.best[mode]||(data.best[mode]={});if(value<=(bucket[table]||0))return false;bucket[table]=value;persist();return true;}
 function snapshot(){return {status,unlocked:data.unlocked,best:JSON.parse(JSON.stringify(data.best))};}
 load();return {unlock,submit,snapshot};
}
function difficulty(id){const p={easy:{label:"休閒",hp:.8,damage:.75},normal:{label:"標準",hp:1,damage:1},hard:{label:"困難",hp:1.25,damage:1.25}};return {...(Object.hasOwn(p,id)?p[id]:p.normal)};}
window.ShanheRecords={create:createRecords,difficulty};
})();
