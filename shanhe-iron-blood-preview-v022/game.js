/* Independent browser greybox. No private Godot code or media distributed. */
(() => {
'use strict';
const $=id=>document.getElementById(id), overlay=$('overlay'), start=$('start'), stage=$('gameStage'), fullscreenButton=$('fullscreenBtn'), displayStatus=$('displayStatus'), rotateHint=$('rotateHint');
function unavailable(msg){$('title').textContent='無法啟動';$('message').textContent=msg;start.disabled=true;start.textContent='請重新整理';}
if(!window.THREE){unavailable('Three.js CDN 載入失敗，請確認網路。');return;}
const T=window.THREE, screen=$('screen'), W=960,H=540,L=2880,coarsePointer=matchMedia('(pointer: coarse)').matches;
const quality=window.ShanheQuality.create({dpr:devicePixelRatio||1,max:coarsePointer?1.25:1.5,min:.75});
let renderer;
try{renderer=new T.WebGLRenderer({antialias:!coarsePointer,alpha:false,powerPreference:coarsePointer?'low-power':'high-performance'});}catch(e){unavailable('WebGL 無法使用，請確認瀏覽器硬體加速。');return;}
renderer.setPixelRatio(quality.snapshot().ratio);renderer.setClearColor(0x283936);screen.prepend(renderer.domElement);
renderer.outputEncoding=T.sRGBEncoding;
const scene=new T.Scene(), world=new T.Group(), background=new T.Group();scene.add(background,world);
let viewWidth=W;const camera=new T.OrthographicCamera(-viewWidth/2,viewWidth/2,H/2,-H/2,1,4000);
const NORMAL_ZOOM=1.5, CAMERA_Y=150;
let roadTiles=0;
camera.position.set(viewWidth/2,CAMERA_Y,1500);camera.lookAt(viewWidth/2,CAMERA_Y,0);camera.zoom=NORMAL_ZOOM;camera.updateProjectionMatrix();
scene.add(new T.HemisphereLight(0xffefd0,0x53665b,1.7));const light=new T.DirectionalLight(0xffe3bb,2.0);light.position.set(-400,600,1000);scene.add(light);
const boxGeo=new T.BoxGeometry(1,1,1), ballGeo=new T.SphereGeometry(1,10,8), mats=new Map();
function mat(color){if(!mats.has(color))mats.set(color,new T.MeshStandardMaterial({color,roughness:.85}));return mats.get(color);}
function box(parent,x,y,z,w,h,d,color){const o=new T.Mesh(boxGeo,mat(color));o.position.set(x,y,z);o.scale.set(w,h,d);parent.add(o);return o;}
function ball(parent,x,y,z,r,color){const o=new T.Mesh(ballGeo,mat(color));o.position.set(x,y,z);o.scale.setScalar(r);parent.add(o);return o;}
function group(parent,x=0,y=0,z=0){const g=new T.Group();g.position.set(x,y,z);parent.add(g);return g;}
function remove(o){if(!o)return;if(o.parent)o.parent.remove(o);o.traverse(n=>{if(!n.isMesh)return;if(n.geometry!==boxGeo&&n.geometry!==ballGeo)n.geometry.dispose();const materials=Array.isArray(n.material)?n.material:[n.material];for(const m of materials)if(m&&!Array.from(mats.values()).includes(m))m.dispose();});}
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)), dist=(x,y)=>Math.hypot(x,y);
const layers=[.72,.44,.15].map((factor,i)=>{const g=group(background,0,0,-460+i*110);for(let x=-1800;x<L+2000;x+=220){const n=Math.abs(Math.sin(x*0.013+i*2));box(g,x,60+n*(125-i*25),0,225,120+n*(250-i*50),25,[0x435650,0x596554,0x797761][i]);}return {g,factor};});
const moon=ball(background,720,420,-650,37,0xe6d9b1);
const campaign=window.ShanheCampaign.create(),checkpoint=window.ShanheCheckpoint.create(window),nextMission=$('nextMission'),continueCampaign=$('continueCampaign');
const records=window.ShanheRecords.create(window),difficultySelect=$('difficultySelect'),missionSelect=$('missionSelect'),practiceStart=$('practiceStart');
let startupMenu=true;checkpoint.load();records.unlock(checkpoint.snapshot().unlocked);
function renderRecords(){const r=records.snapshot(),mode=difficultySelect.value,table=r.best[mode]||{};missionSelect.options[1].disabled=r.unlocked<2;practiceStart.disabled=start.disabled;$('recordStatus').textContent='已解鎖 '+r.unlocked+'/2 · '+window.ShanheRecords.difficulty(mode).label+'最高分：戰役 '+(table.campaign||0)+'／關卡一 '+(table.mission1||0)+'／關卡二 '+(table.mission2||0)+'／練習一 '+(table.practice1||0)+'／練習二 '+(table.practice2||0);$('playOptions').hidden=!startupMenu;}
function beginPractice(){if(!startupMenu||start.disabled||Number(missionSelect.value)>records.snapshot().unlocked)return false;campaign.beginPractice($('hero').value,difficultySelect.value,Number(missionSelect.value));startupMenu=false;renderRecords();reset();focusPlayfield();return true;}
function saveCampaign(){if(!campaign.stats().practice)checkpoint.save(campaign.stats());renderCheckpoint();renderRecords();}
function renderCheckpoint(){const s=checkpoint.snapshot(),r=s.record;continueCampaign.hidden=!startupMenu||!s.canResume;continueCampaign.disabled=start.disabled;continueCampaign.textContent=r?.stage==='clear'?'續玩 · 第二關 鐵道烽火':'續玩 · 第 '+(r?.mission||1)+' 關';$('saveStatus').textContent=s.status==='unavailable'?'本機存檔不可用，仍可遊玩':s.status==='invalid'?'存檔無效，請開始新戰役':r?r.stage==='complete'?'已完成戰役 · '+r.bank+' 分':'本機存檔 · 第 '+s.unlocked+' 關已解鎖 · '+r.bank+' 分':'尚無本機存檔';}
function beginPlay(resume=false){if(start.disabled)return false;if(!startupMenu&&campaign.stats().practice&&!resume){startupMenu=true;active=false;touch.clear();cinema.clear();renderCinema();victoryMedal.hidden=true;overlay.hidden=false;nextMission.hidden=true;$('hero').disabled=false;$('title').textContent='山河鐵血';$('message').textContent='選擇戰役或練習關卡';start.textContent=checkpoint.snapshot().canResume?'開始新戰役（覆蓋進度）':'開始試玩';renderCheckpoint();renderRecords();return true;}if(resume){const r=checkpoint.load();if(!r||!campaign.restore(r)){renderCheckpoint();return false;}if(r.stage==='clear'&&!campaign.next())return false;$('hero').value=campaign.stats().hero;difficultySelect.value=campaign.stats().difficulty;}else if(!startupMenu&&campaign.stats().result==='fail'){campaign.retry();$('hero').value=campaign.stats().hero;}else campaign.begin($('hero').value,difficultySelect.value);startupMenu=false;saveCampaign();reset();focusPlayfield();return true;}
let mission=campaign.config(),map=null;
const zones=[];
function loadMission(){mission=campaign.config();const next=window.ShanheMaps.get(campaign.stats().mission,{platforms:window.ShanhePlatforms.layout,props:window.ShanheProps.layout,rescues:window.ShanheRescue.layout,weapons:window.ShanheWeapons.locations});if(next.id==='rail-fire')window.ShanheMaps.validate(next);if(map&&map.id!==next.id&&stageArt){remove(stageArt.root);stageArt=null;}map=next;zones.splice(0,zones.length,...map.zones.map((z,i)=>({...z,types:mission.waves[i]})));}
const spec={rifle:{hp:50,speed:85,range:270,damage:10,wind:.55,recover:1.1,color:0x80634d},charger:{hp:35,speed:150,range:35,damage:15,wind:.35,recover:.9,color:0x935647},heavy:{hp:140,speed:45,range:340,damage:20,wind:.85,recover:1.6,color:0x6a4e45}};
let fallenEnemies=[];
let civilians=[],rescueScore=0,rescuePrompt=null,weaponPickups=[];
let props=[],drops=[],debris=[],propsDestroyed=0,chainBlasts=0;
let p,tank,crate,gates,zone,spawned,defeated,enemies,shots,grenades,bursts,boss,elapsed,spawnTimer,state,active,edge=new Set(),keys=new Set(),camX=viewWidth/2;
const keyboardHeld=new Set(),pad=window.ShanheGamepad.create(window);let padHeld=new Set(),touchHeld=new Set();
const touch=window.ShanheTouch.create(held=>{touchHeld=new Set(held);mergeInputs();renderTouch();},()=>retryGame());
const touchPanel=$('touchPanel'),touchToggle=$('touchEnabled');
touchToggle.checked=matchMedia('(pointer: coarse)').matches;
function renderTouch(){const visible=touchToggle.checked&&!startupMenu;touchPanel.hidden=!visible;for(const b of touchPanel.querySelectorAll('[data-key]'))b.classList.toggle('pressed',touchHeld.has(b.dataset.key));renderDisplay();}
function initTouch(){for(const b of touchPanel.querySelectorAll('[data-key]')){b.addEventListener('pointerdown',e=>{if(!touchToggle.checked||startupMenu||(!active&&b.dataset.key!=='KeyR')||e.button!==0)return;e.preventDefault();focusPlayfield();try{b.setPointerCapture(e.pointerId);}catch{}if(audio.stats().state!=='running')unlockAudio();touch.down(e.pointerId,b.dataset.key);});for(const type of ['pointerup','pointercancel','lostpointercapture'])b.addEventListener(type,e=>touch.up(e.pointerId));b.addEventListener('contextmenu',e=>e.preventDefault());}addEventListener('pointerup',e=>touch.up(e.pointerId));addEventListener('pointercancel',e=>touch.up(e.pointerId));touchToggle.addEventListener('change',()=>{touch.clear();renderTouch();});renderTouch();}
function mergeInputs(){const next=new Set([...keyboardHeld,...padHeld,...touchHeld].filter(k=>k!=='KeyR'));for(const k of next)if(!keys.has(k))edge.add(k);keys=next;}
function clearInputs(){keyboardHeld.clear();padHeld.clear();touch.clear();keys.clear();edge.clear();pad.reset();}
function pollPad(){const s=pad.poll(!startupMenu&&!document.hidden&&document.hasFocus());padHeld=new Set(s.held);mergeInputs();const label={ready:'手把已連接',release:'請放開手把按鍵',standby:'手把待命',unsupported:'非標準手把映射',disconnected:'未連接手把'}[s.status];if($('padStatus').textContent!==label)$('padStatus').textContent=label;if(s.pressed.includes('KeyR'))retryGame();}
function human(color){const g=group(world);box(g,0,29,0,19,23,15,color);box(g,0,44,0,15,15,15,0xc29b75);box(g,1,52,0,20,5,19,color);const leg1=box(g,-5,9,0,8,18,10,0x393a2d),leg2=box(g,5,9,0,8,18,10,0x454837);box(g,13,30,7,17,7,8,color);box(g,25,32,8,22,5,6,0x343831);return {g,leg1,leg2};}
const heroTextures={};
function loadHero(id){return loadTexture(id,'webp',heroTextures,T.LinearFilter);}
const heroHeadgearTextures={};
function nationalistCapTexture(id){
 if(heroHeadgearTextures[id])return heroHeadgearTextures[id];
 const canvas=document.createElement('canvas');canvas.width=192;canvas.height=64;
 const c=canvas.getContext('2d');c.clearRect(0,0,192,64);c.lineJoin='round';c.lineCap='round';
 const clean=id==='lin_wanqing';
 const cloth=c.createLinearGradient(0,8,0,58);
 cloth.addColorStop(0,clean?'#718087':'#68777a');cloth.addColorStop(.48,clean?'#53666e':'#4c6065');cloth.addColorStop(1,clean?'#35464d':'#303f44');
 c.beginPath();c.moveTo(35,47);c.quadraticCurveTo(29,31,44,19);c.bezierCurveTo(64,5,111,7,141,23);c.quadraticCurveTo(157,32,154,44);c.lineTo(38,49);c.closePath();
 c.fillStyle=cloth;c.fill();c.strokeStyle='#26353a';c.lineWidth=3;c.stroke();
 c.beginPath();c.moveTo(40,43);c.lineTo(157,43);c.quadraticCurveTo(177,42,184,51);c.quadraticCurveTo(160,58,118,54);c.lineTo(38,49);c.quadraticCurveTo(30,47,34,43);c.closePath();
 const brim=c.createLinearGradient(0,42,0,58);brim.addColorStop(0,'#43565d');brim.addColorStop(1,'#26383e');c.fillStyle=brim;c.fill();c.strokeStyle='#26353a';c.lineWidth=2;c.stroke();
 c.beginPath();c.moveTo(40,43);c.quadraticCurveTo(93,34,153,43);c.strokeStyle='rgba(174,181,166,.52)';c.lineWidth=1.4;c.stroke();
 c.beginPath();c.moveTo(52,17);c.quadraticCurveTo(91,5,129,20);c.strokeStyle='rgba(193,197,178,.28)';c.lineWidth=1.2;c.stroke();
 // Shared, deliberately small Blue Sky with a White Sun badge.
 const bx=133,by=31,br=11.5;
 c.beginPath();c.arc(bx,by,br+1.4,0,Math.PI*2);c.fillStyle='#b7b6a5';c.fill();
 c.beginPath();c.arc(bx,by,br,0,Math.PI*2);c.fillStyle='#425f78';c.fill();
 c.strokeStyle='#e7e4d7';c.lineWidth=1.6;
 for(let i=0;i<12;i++){const a=i*Math.PI/6;c.beginPath();c.moveTo(bx+Math.cos(a)*3.2,by+Math.sin(a)*3.2);c.lineTo(bx+Math.cos(a)*8.4,by+Math.sin(a)*8.4);c.stroke();}
 c.beginPath();c.arc(bx,by,3.2,0,Math.PI*2);c.fillStyle='#f0eee2';c.fill();
 c.beginPath();c.arc(45,37,2.1,0,Math.PI*2);c.fillStyle='#a18b62';c.fill();
 if(!clean){
  c.strokeStyle='rgba(214,205,177,.42)';c.lineWidth=1;
  for(const p of [[78,16,84,14],[103,13,108,14],[119,46,125,45],[32,47,37,48]]){c.beginPath();c.moveTo(p[0],p[1]);c.lineTo(p[2],p[3]);c.stroke();}
  c.fillStyle='rgba(28,38,40,.35)';c.fillRect(92,43,4,1);c.fillRect(134,30,2,1);
 }
 const tex=new T.CanvasTexture(canvas);tex.encoding=T.sRGBEncoding;tex.minFilter=T.LinearFilter;tex.magFilter=T.LinearFilter;tex.generateMipmaps=false;heroHeadgearTextures[id]=tex;return tex;
}
function nationalistCapEvidence(id){const canvas=heroHeadgearTextures[id]?.image;if(!canvas)return null;const p=canvas.getContext('2d').getImageData(133,31,1,1).data;return {width:canvas.width,height:canvas.height,center:[p[0],p[1],p[2],p[3]],radius:11.5};}
function attachNationalistCap(head,rollFull,width,headH,id){
 const texture=nationalistCapTexture(id),w=width*.70,h=headH*.30;
 const make=()=>new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:texture,transparent:true,alphaTest:.05,side:T.DoubleSide,depthWrite:false,depthTest:false}));
 const cap=make();cap.position.set(.25,headH*.88,2.6);cap.rotation.z=-.012;cap.renderOrder=12;cap.frustumCulled=false;head.add(cap);
 const capRoll=make();capRoll.position.set(.25,26,2.6);capRoll.rotation.z=-.012;capRoll.renderOrder=12;capRoll.frustumCulled=false;rollFull.add(capRoll);
 return {cap,capRoll};
}
// Pixel cuts share the approved side-view texture. Limbs are approximate duplicated strips.
function section(tex,top,bottom,width,height,z,tint=0xffffff){
 const geo=new T.PlaneGeometry(width,height);const uv=geo.attributes.uv;
 for(let i=0;i<uv.count;i++)uv.setY(i,1-bottom+uv.getY(i)*(bottom-top));
 const m=new T.Mesh(geo,new T.MeshBasicMaterial({map:tex,color:tint,transparent:true,alphaTest:.12,side:T.DoubleSide,depthWrite:false}));m.position.z=z;return m;
}
function heroVisual(actor,id){
 const tex=heroTextures[id];if(!tex)return;
 actor.g.children.forEach(c=>c.visible=false);
 const width=56*tex.image.width/tex.image.height,rig=group(actor.g,0,0,12),grip=window.ShanheGrip.create(T,rig,tex,id),full=section(grip.body,0,1,width,56,0);
 const rollFull=section(tex,0,1,width,56,0);rig.add(rollFull);rollFull.visible=false;
 full.position.y=28;rig.add(full);actor.spritePlane=full;
 const split=group(rig),top=id==='lin_wanqing'?.53:.57,knee=id==='lin_wanqing'?.75:.76,upperH=56*top,thighH=56*(knee-top),shinH=56*(1-knee);
 const upper=group(split),neck=id==='lin_wanqing'?.235:.225,headH=56*neck,torsoH=upperH-headH;
 const torso=section(grip.body,neck,top,width,torsoH,2);torso.position.y=torsoH/2-.6;upper.add(torso);
 const head=group(upper,0,torsoH-.6,3),headMesh=section(grip.body,0,neck,width,headH,0);headMesh.position.y=headH/2;head.add(headMesh);const headgear=(id==='zhao_tieshan'||id==='lin_wanqing')?attachNationalistCap(head,rollFull,width,headH,id):null;
 const lower=group(rig),lowerH=56-upperH,lowerMesh=section(grip.body,top,1,width,lowerH,0);lowerMesh.position.y=lowerH/2;lower.add(lowerMesh);
 function leg(z,tint){const hip=group(split,0,0,z),thigh=section(grip.body,top,knee,width,thighH,0,tint);thigh.position.y=-thighH/2;hip.add(thigh);const joint=group(hip,0,-thighH,0);const shin=section(grip.body,knee,1,width,shinH,0,tint);shin.position.y=-shinH/2;joint.add(shin);return {hip,joint};}
 const rear=leg(-1,0xb2b2b2),front=leg(1,0xffffff);split.visible=false;
 const crouchRig=window.ShanheCrouch.create(T,rig,grip.body,id,width,top,section);
 const weapon=group(rig,5,31,4);box(weapon,12,0,0,24,5,3,0x3c4037);box(weapon,27,0,0,10,2.8,2,0x5d6456);
 actor.motionRig={rig,full,rollFull,split,upper,head,lower,front,rear,crouchRig,weapon,cap:headgear?.cap||null,capRoll:headgear?.capRoll||null,thighH,shinH,width,grip,id,upperH,torsoH,lowerH,aimPose:{torso:0,head:0,shift:0,compression:1},aimTime:null,art:heroWeapon(weapon)};actor.motionState='idle';
}
function applyHeroPose(actor,input,ax,ay){
 const r=actor.motionRig;if(!r)return;
 const v=window.ShanheMotion.pose(input);actor.motionState=v.state;
 r.rig.position.y=0;r.rig.rotation.z=0;r.rig.scale.y=1;r.split.position.y=0;
 const rolling=v.state==='roll',a=Math.atan2(ay,ax*actor.face);
 const crouching=v.state==='crouch';
 const goal=window.ShanheAim.target(a,v.upperAngle,rolling,crouching);
 const dt=r.aimTime===null?1/60:Math.max(0,input.time-r.aimTime);r.aimTime=input.time;
 r.aimPose=rolling?goal:window.ShanheAim.blend(r.aimPose,goal,dt);
 const action=window.ShanheActions.sample(actor.shotVisual,actor.meleeVisual,actor.hitVisual,0);actor.actionState=rolling?'none':action.action;
 const body={...r.aimPose};if(!rolling){body.torso+=action.torso;body.head+=action.head;body.shift+=action.shift;}
 const weaponAngle=actor.meleeVisual>0&&!rolling?action.meleeAngle:a;
 r.full.visible=false;r.rollFull.visible=rolling;r.split.visible=!rolling;r.lower.visible=!rolling&&!v.split;
 r.front.hip.visible=r.rear.hip.visible=v.split&&!rolling&&!crouching;
 const crouchLayout=window.ShanheCrouch.draw(r.crouchRig,crouching);
 r.full.scale.set(1,v.scaleY,1);
 r.full.rotation.z=v.state==='roll'?v.bodyAngle:v.upperAngle;
 const extent=(Math.abs(Math.cos(r.full.rotation.z))*56*v.scaleY+Math.abs(Math.sin(r.full.rotation.z))*r.width)/2;
 r.full.position.y=extent+v.bodyY;r.rollFull.position.copy(r.full.position);r.rollFull.rotation.copy(r.full.rotation);r.rollFull.scale.copy(r.full.scale);
 const hip=crouchLayout?crouchLayout.hip:v.split?window.ShanheMotion.support(v,r.thighH,r.shinH):r.lowerH;
 r.upper.position.set(body.shift,hip+(v.split?0:v.bodyY),0);r.upper.rotation.z=body.torso;r.upper.scale.y=body.compression;r.head.rotation.z=body.head;
 for(const [leg,angle,knee] of [[r.front,v.front,v.frontKnee],[r.rear,v.back,v.backKnee]]){leg.hip.position.y=hip;leg.hip.rotation.z=angle;leg.joint.rotation.z=knee;}
 const id=actor.meleeVisual>0?'melee':window.ShanheWeapons.current(actor);
 const sx=-r.width*.05,sy=((r.id==='lin_wanqing'?43.5:43)-r.lowerH-.6)*body.compression;
 // The torso, head, and arm roots use the same actual shoulder transformation.
 const shoulder=[r.upper.position.x+sx*Math.cos(body.torso)-sy*Math.sin(body.torso),r.upper.position.y+sx*Math.sin(body.torso)+sy*Math.cos(body.torso)];
 const g=window.ShanheGrip.solve(id,shoulder,weaponAngle,v.recoil+(actor.meleeVisual>0?0:action.recoil));
 r.weapon.position.set(g.origin[0],g.origin[1],4);r.weapon.rotation.z=weaponAngle;r.weapon.visible=v.state!=='roll';
 setWeapon(r.art,id);
 const m=r.art.variants[id];if(m){const oldWidth=m.geometry.parameters.width,oldHeight=m.geometry.parameters.height;m.scale.set(g.size[0]/oldWidth,g.size[1]/oldHeight,1);m.position.set(g.center[0],g.center[1],6);m.renderOrder=3;}
 window.ShanheGrip.draw(r.grip,g,v.state!=='roll');
 actor.visualMuzzle={x:actor.x+actor.face*g.muzzle[0],y:actor.y+g.muzzle[1]};
 r.activeWeapon=id;r.poseHip=hip;r.crouching=crouching;
 const tint=rolling?0:action.hitTint;for(const mesh of r.upper.children){mesh.traverse(n=>{if(n.isMesh)n.material.color.setRGB(1,1-tint*.30,1-tint*.42);});}

}
// ART-05: original vector combat-art candidates, isolated from gameplay statistics.
const combatTextures={};
const combatIds=['enemy_rifle','enemy_charger','enemy_heavy','weapon_default','weapon_bayonet','weapon_machine_gun','weapon_heavy','weapon_melee','weapon_shotgun','weapon_flame','weapon_rocket','tank_hull','tank_wheel','tank_turret','tank_barrel','boss_hull','boss_turret','boss_engine','boss_core','boss_damage','m2_boss_hull','m2_boss_turret','m2_boss_engine','m2_boss_core','burst','stage_sky','stage_mountains','stage_village','stage_bridge','stage_reeds','stage_road','stage_rail_depot','stage_rubble','stage_gate','m2_sky','m2_ridge','m2_outpost','m2_checkpoint','m2_bridge','m2_fortress','m2_road','fx_muzzle','fx_impact','fx_smoke','fx_pickup'];
function loadTexture(id,ext,cache,mag){return new Promise(resolve=>{let done=false;const end=(ok)=>{if(done)return;done=true;clearTimeout(timer);resolve(ok);};const timer=setTimeout(()=>end(false),12000);new T.TextureLoader().load('./assets/'+id+'.'+ext,tex=>{if(done){tex.dispose();return;}tex.encoding=T.sRGBEncoding;tex.minFilter=T.LinearFilter;tex.magFilter=mag;cache[id]=tex;end(true);},undefined,()=>end(false));});}
function loadCombat(id){return loadTexture(id,id.startsWith('enemy_')?'webp':'svg',combatTextures,T.LinearFilter);}
function artPlane(tex,w,h,z){const m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:tex,transparent:true,alphaTest:.08,side:T.DoubleSide,depthWrite:false}));m.position.z=z;return m;}
function weaponArt(holder,id,width){if(!combatTextures['weapon_'+id])return null;const m=artPlane(combatTextures['weapon_'+id],width,width*36/112,6);m.position.x=width*.39;holder.add(m);return m;}
function heroWeapon(holder){const variants={};for(const [id,w] of [['default',27],['machine_gun',42],['melee',29],['shotgun',34],['flame',36],['rocket',42]])variants[id]=weaponArt(holder,id,w);const fallback=holder.children.filter(c=>!Object.values(variants).includes(c));return {variants,fallback};}
function setWeapon(art,id){if(!art)return;for(const [k,m] of Object.entries(art.variants))if(m)m.visible=k===id;for(const o of art.fallback)o.visible=!art.variants[id];}
function enemyVisual(e){
 const tex=combatTextures['enemy_'+e.type];if(!tex)return;
 const motion=window.ShanheEnemy.create(T,e.g,tex,e.type);e.g.children.forEach(c=>{if(c!==motion.root)c.visible=false;});
 const holder=group(motion.body,9,7,4),id=e.type==='charger'?'bayonet':e.type==='heavy'?'heavy':'default';
 const weapon=weaponArt(holder,id,e.type==='heavy'?35:30)||box(holder,0,0,0,24,5,3,0x3c4037);weapon.position.x=0;weapon.visible=true;weapon.renderOrder=3; // ART-31: unarmed infantry sprites use independent weapon overlays.
 const alert=group(e.g,0,62,16);box(alert,0,0,0,3,9,2,0xffc17a);box(alert,0,-7,0,3,3,2,0xffc17a);alert.visible=false;
 e.art={motion,holder,weapon,weaponId:id,alert,hit:0,attack:0};animateEnemy(e,0);
}
function animateEnemy(e,dt=1/60){
 if(!e.art)return;const a=e.art;a.hit=Math.max(0,a.hit-dt);a.attack=Math.max(0,a.attack-dt);
 const visualMode=e.visualMode||e.mode;const v=window.ShanheEnemy.draw(a.motion,e.type,visualMode,elapsed+e.x*.002,a.hit,a.attack);
 a.holder.position.x=9-v.recoil;a.holder.position.y=7;
 const aim=Math.atan2(e.aim[1],e.aim[0]*e.face);
 a.holder.rotation.z=(visualMode==='move'?-.12:aim)-v.lean+(e.type==='charger'&&a.attack>0?.65-1.2*(1-v.attack):0);
 a.alert.visible=e.mode==='wind';
}
function retireEnemy(e){
 if(!e.art){remove(e.g);return;}
 e.art.alert.visible=false;e.art.holder.visible=false;fallenEnemies.push({e,age:0});
 window.ShanheEnemy.death(e.art.motion,0);
 while(fallenEnemies.length>12)remove(fallenEnemies.shift().e.g);
}
function updateFallen(dt){for(let i=fallenEnemies.length-1;i>=0;i--){const f=fallenEnemies[i];f.age+=dt;if(f.age>=.68){remove(f.e.g);fallenEnemies.splice(i,1);}else window.ShanheEnemy.death(f.e.art.motion,f.age);}}
function machinePlane(parent,id,w,h,x,y,z){const tex=combatTextures[id];if(!tex)return null;const m=artPlane(tex,w,h,z);m.position.set(x,y,z);parent.add(m);return m;}
function tankMesh(){
 const g=group(world);box(g,0,20,0,82,31,34,0x66734b);box(g,0,8,0,85,16,37,0x333b31);for(let x=-32;x<=32;x+=16)ball(g,x,9,21,7,0x818770);box(g,4,42,0,37,20,26,0x889467);const barrel=box(g,37,44,0,44,6,7,0x78805d);
 if(!['tank_hull','tank_wheel','tank_turret','tank_barrel'].every(id=>combatTextures[id]))return {g,barrel};
 g.children.forEach(c=>c.visible=false);
 const chassis=group(g,0,0,22),upper=group(g,0,0,25),wheels=[];
 const shape=new T.Shape();shape.moveTo(-32,1);shape.lineTo(32,1);shape.absarc(32,9.5,8.5,-Math.PI/2,Math.PI/2,false);shape.lineTo(-32,18);shape.absarc(-32,9.5,8.5,Math.PI/2,Math.PI*1.5,false);shape.closePath();
 const backing=new T.Mesh(new T.ShapeGeometry(shape,16),new T.MeshBasicMaterial({color:0x35382f,side:T.DoubleSide}));chassis.add(backing);
 for(let x=-32;x<=32;x+=16)wheels.push(machinePlane(chassis,'tank_wheel',15,15,x,9.5,1));
 const links=[];for(let i=0;i<24;i++){const link=flatBox(chassis,0,0,2,6.1,2,1,i%2?0x8d8b73:0x666b59);links.push(link);}
 const hull=section(combatTextures.tank_hull,0,.60,90,41*.60,0);hull.position.y=41-41*.60/2;upper.add(hull);
 const turret=machinePlane(upper,'tank_turret',45,21,1,41,1),pivot=group(upper,7,44,3);
 machinePlane(pivot,'tank_barrel',49,9.8,23,0,0);
 return {g,barrel,machine:{upper,hull,wheels,links,turret,pivot,lastX:null,lastY:0,lastVy:0,angle:0,treadOffset:0,landing:0,recoil:0,muzzle:null}};
}
function updateTankArt(t,ax,ay,dt=1/60){
 if(!t.machine)return;const a=t.machine,dx=a.lastX===null?0:t.x-a.lastX;a.lastX=t.x;
 if(t.y===0&&a.lastY>0)a.landing=Math.min(1,Math.abs(a.lastVy)/400);
 a.lastY=t.y;a.lastVy=t.vy;
 a.landing=Math.max(0,a.landing-dt*5);a.recoil=Math.max(0,a.recoil-dt*7);
 a.angle+=dx/(7.5*(t.face||1));for(const wheel of a.wheels)wheel.rotation.z=-a.angle;
 const total=window.ShanheMachine.track(0).total;
 a.treadOffset=((a.treadOffset+dx*(t.face||1))%total+total)%total;
 for(let i=0;i<a.links.length;i++){const q=window.ShanheMachine.track(a.treadOffset+i*total/a.links.length);a.links[i].position.set(q.x,q.y,2);a.links[i].rotation.z=q.angle;}
 const v=window.ShanheMachine.suspension(elapsed,dx,a.landing,a.recoil);
 a.upper.position.y=v.y;a.upper.rotation.z=v.tilt;
 const localAngle=Math.atan2(ay,ax*(t.face||1))-v.tilt;
 a.pivot.rotation.z=localAngle;a.pivot.position.set(7-Math.cos(localAngle)*v.recoil,44-Math.sin(localAngle)*v.recoil,3);
 t.g.updateWorldMatrix(true,true);const muzzle=a.pivot.localToWorld(new T.Vector3(46.7,0,0));a.muzzle={x:muzzle.x,y:muzzle.y};
 const tint=t.hp<100?0x9b6954:t.hp<200?0xc3b28a:0xffffff;
 a.hull.material.color.setHex(tint);a.turret.material.color.setHex(tint);
}
// ART-07: visual-only stage dressing, no changes to collision bounds or zone triggers.
let stageArt=null,environment=null;
// A fixed pool for non-gameplay visual effects. No physics bodies, no hitstop.
const FX_CAP=64,fxRoot=group(scene),fxGeo=new T.PlaneGeometry(1,1),fxPool=[];
const impactFeedback=window.ShanheImpact.create(T,scene);
const arcadeFX=window.ShanheArcade.create(T,scene);let streak=window.ShanheArcade.createScore();
const cinema=window.ShanheCinematics.create(),cinemaBanner=$('cinemaBanner'),victoryMedal=$('victoryMedal');
function renderCinema(){const c=cinema.snapshot();cinemaBanner.hidden=!c.visible||c.kind==='victory';if(c.visible&&c.kind!=='victory'){cinemaBanner.dataset.kind=c.kind;$('cinemaTitle').textContent=c.title;$('cinemaDetail').textContent=c.detail;cinemaBanner.style.opacity=String(c.opacity);cinemaBanner.style.transform='translate(-50%,'+c.offset+'px)';}victoryMedal.classList.toggle('animated',c.kind==='victory'&&!c.reduced);}
function cue(kind,title,detail){cinema.trigger(kind,title,detail);renderCinema();}
const reducedMotion=$('reducedMotion');reducedMotion.checked=impactFeedback.stats().reduced;arcadeFX.setReduced(reducedMotion.checked);cinema.setReduced(reducedMotion.checked);reducedMotion.addEventListener('change',()=>{impactFeedback.setReduced(reducedMotion.checked);arcadeFX.setReduced(reducedMotion.checked);cinema.setReduced(reducedMotion.checked);renderCinema();});
const audio=window.ShanheAudio;
const mute=$('audioMute'),volume=$('audioVolume'),audioState=$('audioState'),ambientToggle=$('ambientEnabled');
ambientToggle.addEventListener('change',()=>{audio.setAmbientEnabled(ambientToggle.checked);if(ambientToggle.checked)unlockAudio();});
const musicToggle=$('musicEnabled'),musicVolume=$('musicVolume');
musicToggle.addEventListener('change',()=>{audio.setMusicEnabled(musicToggle.checked);if(musicToggle.checked)unlockAudio();});
musicVolume.addEventListener('input',()=>{audio.setMusicVolume(Number(musicVolume.value)/100);unlockAudio();});
function syncAudio(){const s=audio.stats();audioState.textContent=s.muted?'已靜音':s.state==='running'?'音效啟用':!s.supported||s.state==='error'?'音效不可用':'音效待啟用';}
function unlockAudio(){audio.unlock().then(syncAudio);}
mute.addEventListener('change',()=>{audio.setMuted(mute.checked);if(!mute.checked)unlockAudio();syncAudio();});volume.addEventListener('input',()=>{audio.setVolume(Number(volume.value)/100);unlockAudio();syncAudio();});
document.addEventListener('visibilitychange',()=>{if(document.hidden){audio.clear();clearInputs();}});
// Return keyboard focus to the playfield when a settings change is committed.
function focusPlayfield(){screen.focus({preventScroll:true});}
for(const control of [reducedMotion,mute,volume,ambientToggle,musicToggle,musicVolume])control.addEventListener('change',()=>{if(active)focusPlayfield();});
let noticeTime=0,damageTime=0;
function announce(message,seconds=1.8){$('notice').textContent=message;noticeTime=seconds;}
function fx(kind,x,y,size,life,angle=0){
 if(kind==='pickup')audio.play('pickup');
 const tex=combatTextures['fx_'+kind];if(!tex)return;
 let slot=fxPool.find(s=>s.life<=0);
 if(!slot){if(fxPool.length>=FX_CAP)return;const mesh=new T.Mesh(fxGeo,new T.MeshBasicMaterial({transparent:true,depthWrite:false,depthTest:false,side:T.DoubleSide}));mesh.renderOrder=100;fxRoot.add(mesh);slot={mesh,life:0};fxPool.push(slot);}
 Object.assign(slot,{kind,x,y,size,total:life,life,angle});
 const m=slot.mesh;m.material.map=tex;m.material.needsUpdate=true;m.material.opacity=1;m.position.set(x,y,50);m.rotation.z=angle;m.scale.setScalar(size);m.visible=true;
}
function clearFX(){cinema.clear();victoryMedal.hidden=true;renderCinema();impactFeedback.clear();arcadeFX.clear();streak=window.ShanheArcade.createScore();for(const s of fxPool){s.life=0;s.mesh.visible=false;}noticeTime=0;damageTime=0;$('notice').textContent='';$('screen').classList.remove('damaged');}
function updateFX(dt){
 impactFeedback.update(dt);arcadeFX.update(dt);
 for(const s of fxPool){if(s.life<=0)continue;s.life=Math.max(0,s.life-dt);const v=window.ShanheFX.sample(s.kind,1-s.life/s.total);s.mesh.scale.setScalar(s.size*v.scale);s.mesh.position.y=s.y+s.size*.5*v.rise;s.mesh.material.opacity=v.opacity;s.mesh.visible=s.life>0;}
 noticeTime=Math.max(0,noticeTime-dt);if(!noticeTime)$('notice').textContent='';
 damageTime=Math.max(0,damageTime-dt);$('screen').classList.toggle('damaged',damageTime>0);
}

function stagePlane(parent,id,w,h,x,y,z){return machinePlane(parent,id,w,h,x,y,z);}
function initStageArt(){
 if(stageArt)return true;
 if(![map.sky,map.ridge,map.road,...map.scenery.map(s=>s[0]),'stage_reeds','stage_rubble','stage_gate'].every(id=>combatTextures[id]))return false;
 for(const l of layers)l.g.visible=false;moon.visible=false;
 if(!environment){environment=window.ShanheEnvironment.create(T,scene,combatTextures);environment.setQuality(quality.snapshot().ratio);}
 const root=group(background),sky=group(root,0,0,-760),far=group(root,0,0,-520),mid=group(root,0,0,-290),near=group(root,0,0,-95);
 const skyMesh=stagePlane(sky,map.sky,1000,565,480,240,0);
 for(let x=-1920;x<=4800;x+=960)stagePlane(far,map.ridge,961,300,x+480,160,0);
 // Set dressing anchored to world coordinates: village -> stone bridge -> rail depot.
 for(const [id,w,h,x,y] of map.scenery)stagePlane(mid,id,w,h,x,y,0);
 for(const x of map.reeds)stagePlane(near,'stage_reeds',132,62,x,20,0);
 for(const x of map.rubble)stagePlane(near,'stage_rubble',106,44,x,12,2);
 stageArt={root,sky,far,mid,near,skyMesh};return true;
}
function updateStageArt(){
 if(!stageArt)return;
 stageArt.sky.position.x=camX-viewWidth/2;
 stageArt.far.position.x=(camX-viewWidth/2)*.72;
 stageArt.mid.position.x=(camX-viewWidth/2)*.12;
 stageArt.near.position.x=(camX-viewWidth/2)*.04;
 // Gentle dawn color progression. Gameplay objects and UI keep their own colors.
 const t=clamp((camX-viewWidth/2)/(L-viewWidth),0,1);
 if(map.id==='rail-fire')stageArt.skyMesh.material.color.setRGB(1,.98-.035*t,.96-.045*t);else stageArt.skyMesh.material.color.setRGB(1,1-.055*t,1-.12*t);
 window.ShanheEnvironment.update(environment,{time:elapsed,camX,player:p,tank,enemies,boss,crate,mission:map.id});
}
function drawTerrain(){
 const ready=initStageArt();roadTiles=0;
 // The old lit cuboid extended in front of the road texture. Remove its visual only.
 if(ready){for(let x=0;x<L;x+=320){stagePlane(world,map.road,321,72,x+160,-36,4).userData.stageRoad=true;roadTiles++;}}
 else{flatBox(world,L/2,-36,4,L,72,1,0x766b51);for(let x=0;x<L;x+=90){if(x%270===0)box(world,x,19,-60,85,38,20,0x837f6b);}}
 window.ShanhePlatforms.build(world,flatBox,group,map.platforms);
 props=window.ShanheProps.build(T,world,flatBox,group,map.props);
 civilians=window.ShanheRescue.create(world,flatBox,group,map.platforms,map.rescues);
 weaponPickups=window.ShanheWeapons.build(world,flatBox,group,map.platforms,map.weapons);
 gates=zones.map(z=>{const g=group(world,z.gate,0,0);if(ready)stagePlane(g,'stage_gate',30,136,0,68,18);else{box(g,0,68,0,8,136,28,0xa97741);box(g,0,103,0,36,7,31,0xe1b06c);}return g;});
 updateStageArt();
}
function flatBox(parent,x,y,z,w,h,d,color){const m=new T.Mesh(boxGeo,new T.MeshBasicMaterial({color}));m.position.set(x,y,z);m.scale.set(w,h,d);parent.add(m);return m;}
function supplyCrate(){const g=group(world,map.crateX,0,0);flatBox(g,0,11,10,26,22,16,0x535b39);flatBox(g,0,11,19,22,18,1,0x849465);flatBox(g,-8,11,20,3,18,1,0x505c3c);flatBox(g,8,11,20,3,18,1,0x505c3c);flatBox(g,0,11,21,10,3,1,0xdac594);flatBox(g,0,11,21,3,10,1,0xdac594);return g;}
function spawnPropDrop(prop){const g=group(world,prop.x,prop.floor+20,18);flatBox(g,0,0,0,18,14,10,0x536d47);flatBox(g,0,0,6,13,9,2,0x9ba77c);flatBox(g,0,0,8,3,7,2,0xe1d0a3);drops.push({g,x:prop.x,floor:prop.floor,amount:prop.drop,life:14,age:0});}
function spawnPropDebris(prop){for(let i=0;i<6;i++){if(debris.length>=60)remove(debris.shift().mesh);const m=flatBox(world,prop.x,prop.centerY,20,3+i%3,3+i%2,2,prop.type==='barrel'?0x777d67:prop.type==='sandbag'?0x93866b:0x9b7952);m.material.transparent=true;debris.push({mesh:m,x:prop.x,y:prop.centerY,vx:(i-2.5)*55,vy:105+i*13,spin:(i%2?1:-1)*(2+i*.4),life:.55+(i%3)*.08,age:0});}}
function detonateProp(prop,depth=0){if(depth>=6)return;chainBlasts++;const y=prop.centerY;explosion(prop.x,y,prop.radius);for(const q of [...props])if(!q.dead&&q!==prop&&window.ShanheProps.within(prop,q,prop.radius))damageProp(q,100,depth+1);for(const e of [...enemies])if(dist(e.x-prop.x,e.y+28-y)<prop.radius)damageEnemy(e,90);if(boss&&!boss.done&&dist(activePart().x-prop.x,activePart().y-y)<prop.radius)damageBoss(90);if(!p.mounted&&dist(p.x-prop.x,p.y+25-y)<prop.radius*.55)hurt(12);}
function damageProp(prop,n,depth=0){if(!prop||prop.dead)return;prop.hp=Math.max(0,prop.hp-n);prop.flash=.1;if(prop.hp>0)return;prop.dead=true;propsDestroyed++;remove(prop.root);spawnPropDebris(prop);if(prop.drop)spawnPropDrop(prop);if(prop.type==='barrel')detonateProp(prop,depth);}
function updateProps(dt){for(const q of props){if(q.dead)continue;q.flash=Math.max(0,q.flash-dt);q.root.traverse(m=>{if(m.isMesh&&m.material?.color&&m.userData.artBase!==undefined)m.material.color.setHex(q.flash>0?0xffffff:m.userData.artBase);});}for(let i=drops.length-1;i>=0;i--){const d=drops[i];d.life-=dt;d.age+=dt;d.g.position.y=d.floor+20+Math.sin(d.age*5)*2;if(d.life<=0){remove(d.g);drops.splice(i,1);continue;}if(Math.abs(p.x-d.x)<27&&Math.abs(p.y-d.floor)<30&&!p.mounted){p.ammo=Math.max(0,p.ammo)+d.amount;announce('取得補給 · '+d.amount+' 發');fx('pickup',p.x,p.y+28,48,.55);remove(d.g);drops.splice(i,1);}}for(let i=debris.length-1;i>=0;i--){const d=debris[i];d.life-=dt;d.age+=dt;d.vy-=650*dt;d.x+=d.vx*dt;d.y=Math.max(0,d.y+d.vy*dt);d.mesh.position.set(d.x,d.y,20);d.mesh.rotation.z+=d.spin*dt;d.mesh.material.opacity=Math.max(0,d.life/.65);if(d.life<=0){remove(d.mesh);debris.splice(i,1);}}}
function frameCamera(){let zoom=NORMAL_ZOOM,target=p.x+95;const gap=boss&&!boss.done?Math.abs(2510-p.x):Infinity;if(gap<=680){zoom=Math.min(NORMAL_ZOOM,W/(gap+240));target=(p.x+2510)/2+15;}const half=viewWidth/(2*zoom);camX=clamp(target,half,L-half);camera.zoom=zoom;camera.updateProjectionMatrix();camera.position.x=camX;const cy=CAMERA_Y+Math.max(0,p.y-70)*.55;camera.position.y=cy;camera.lookAt(camX,cy,0);}
let qaPoseLab=false,qaPlatformLab=false;
function infantryPlatforms(){return qaPoseLab&&!qaPlatformLab?[]:map.platforms;}
function reset(){audio.clear();loadMission();nextMission.hidden=true;continueCampaign.hidden=true;$('hero').disabled=false;qaPoseLab=false;qaPlatformLab=false;clearFX();while(world.children.length)remove(world.children[0]);zone=0;spawned=0;defeated=0;civilians=[];rescueScore=0;rescuePrompt=null;enemies=[];fallenEnemies=[];shots=[];grenades=[];bursts=[];props=[];drops=[];debris=[];propsDestroyed=0;chainBlasts=0;boss=null;elapsed=0;spawnTimer=0;state='advance';camX=viewWidth/(2*NORMAL_ZOOM);camera.zoom=NORMAL_ZOOM;camera.updateProjectionMatrix();camera.position.x=camX;camera.lookAt(camX,CAMERA_Y,0);drawTerrain();p={...human(0x84966a),x:160,y:0,vy:0,grounded:true,platform:null,dropId:null,hp:100,face:1,ammo:-1,special:{shotgun:0,flame:0,rocket:0},selectedWeapon:'base',gren:10,fire:0,shotVisual:0,meleeVisual:0,hitVisual:0,deathAge:0,actionState:'none',roll:0,cool:0,protect:0,mounted:false};heroVisual(p,$('hero').value);p.g.position.set(p.x,p.y,0);applyHeroPose(p,{time:0},1,0);tank={...tankMesh(),x:map.tankX,y:0,vy:0,hp:300,face:1,fire:0,secondary:0};tank.g.position.x=tank.x;updateTankArt(tank,1,0,0);crate=supplyCrate();updateStageArt();clearInputs();active=true;overlay.hidden=true;renderTouch();updateHud();}
function enemy(type,x,perchId=null){const base=spec[type],d=window.ShanheRecords.difficulty(campaign.stats().difficulty),s={...base,hp:Math.round(base.hp*d.hp),damage:Math.round(base.damage*d.damage)},perch=map.platforms.find(p=>p.id===perchId);const e={...human(s.color),type,s,x:perch?(perch.x1+perch.x2)/2:x,y:perch?.y||0,perch,platform:perchId,hp:s.hp,face:-1,timer:0,mode:'move',aim:[-1,0],vy:0,grounded:true,dropId:null,nav:window.ShanheEnemyNavigation.createState(),shotsFired:0};enemyVisual(e);e.g.position.set(e.x,e.y,0);enemies.push(e);}
function shoot(x,y,dx,dy,damage,speed,hostile,visualMuzzle=null,opt={}){
 const kind=opt.kind||'bullet',flame=kind==='flame',rocket=kind==='rocket',pellet=kind==='shotgun';
 const m=flatBox(world,x,y,12,rocket?24:flame?13:pellet?8:hostile?10:16,rocket?8:flame?9:pellet?2:hostile?3:2.5,1,hostile?0xf08b63:flame?0xf59c45:rocket?0xafa778:0xf6d389);
 m.rotation.z=Math.atan2(dy,dx);const ox=visualMuzzle?visualMuzzle.x-x:0,oy=visualMuzzle?visualMuzzle.y-y:0;m.position.set(x+ox,y+oy,12);
 shots.push({m,x,y,dx,dy,damage,speed,hostile,life:opt.life??1.25,ox,oy,visualAge:0,kind,radius:opt.radius||0,trail:0});
 if(!opt.quiet){audio.play(hostile?'enemy':p.mounted?(damage>=60?'tank':'machine_gun'):kind==='bullet'?'default':kind,hostile?.55:1,hostile?x:undefined,hostile?y:undefined);const size=rocket?46:flame?34:pellet?38:damage>=60?42:24,mx=visualMuzzle?visualMuzzle.x:x+dx*18,my=visualMuzzle?visualMuzzle.y:y+dy*18;
 fx('muzzle',mx,my,size,flame?.13:.09,Math.atan2(dy,dx));if(!hostile)impactFeedback.emit('shot',mx,my,size,dx,dy);}
}
function fireInfantry(x,y,ax,ay){
 const w=window.ShanheWeapons,id=w.current(p),s=w.specs[id],a=Math.atan2(ay,ax);
 for(let i=0;i<s.count;i++){const b=a+(i-(s.count-1)/2)*s.spread;shoot(x,y,Math.cos(b),Math.sin(b),s.damage,s.speed,false,p.visualMuzzle||null,{kind:id,life:s.life,radius:s.radius,quiet:i>0});}
 p.fire=s.delay;w.consume(p,id);
}
function rocketBlast(s){
 const x=clamp(s.x,0,limit()),y=Math.max(0,s.y),r=s.radius;explosion(x,y,r);
 for(const q of [...props])if(!q.dead&&dist(q.x-x,q.centerY-y)<r)damageProp(q,s.damage);
 for(const e of [...enemies])if(enemies.includes(e)&&dist(e.x-x,e.y+25-y)<r)damageEnemy(e,s.damage);
 if(boss&&!boss.done&&activePart()&&dist(activePart().x-x,activePart().y-y)<r)damageBoss(s.damage);
}
function explosion(x,y,r){if(r>=40)audio.play('blast',Math.min(1,r/90),x,y);impactFeedback.emit('blast',x,y,r);arcadeFX.burst(x,y,r);const m=combatTextures.burst?machinePlane(world,'burst',2,2,x,y,40):ball(world,x,y,24,1,0xe0a363);bursts.push({m,life:.28,r,art:!!combatTextures.burst});for(let i=0;i<3;i++)fx('smoke',x+(i-1)*r*.4,y+i*r*.1,r*.8,.55+i*.13,i*.6);}
function hurt(n){if(!active)return;if(p.mounted&&tank.hp>0){tank.hp=Math.max(0,tank.hp-n);audio.play('hurt');damageTime=.13;fx('impact',tank.x,tank.y+30,28,.16);impactFeedback.emit('hit',tank.x,tank.y+30);if(!tank.hp){explosion(tank.x,tank.y+25,45);remove(tank.g);p.mounted=false;p.x=clamp(tank.x-50,15,limit()-15);p.y=tank.y+5;p.vy=tank.vy;p.grounded=false;p.platform=null;p.dropId=null;p.g.visible=true;p.protect=.6;}return;}if(p.roll>0||p.protect>0)return;p.hp=Math.max(0,p.hp-n);audio.play('hurt');p.hitVisual=.22;damageTime=.13;fx('impact',p.x,p.y+27,22,.16);impactFeedback.emit('hit',p.x,p.y+27);if(!p.hp)finish(false);}
function damageEnemy(e,n){if(!enemies.includes(e))return;if(active)streak.hit=.25;audio.play('hit',1,e.x,e.y+28);if(e.art)e.art.hit=.14;e.hp-=n;fx('impact',e.x,e.y+28,23,.16);impactFeedback.emit('hit',e.x,e.y+28);if(e.hp<=0){explosion(e.x,e.y+23,20);retireEnemy(e);enemies.splice(enemies.indexOf(e),1);defeated++;if(active)window.ShanheArcade.kill(streak);}}
function activePart(){return boss?.parts[boss.phase];}
function damageBoss(n){if(!active||!boss||boss.transition>0||boss.done)return;const part=activePart();audio.play('hit',1,part.x,part.y);streak.hit=.25;part.hp=Math.max(0,part.hp-n);fx('impact',part.x,part.y,32,.2);impactFeedback.emit('hit',part.x,part.y);if(!part.hp){part.breakAt=elapsed;cue('break',part.name+' 摧毀',boss.phase===2?'最後部件 · 戰鬥結束':'準備迎接下一階段');if(part.art){part.art.material.color.setHex(0x797263);part.damage.visible=true;}else{part.mesh.material=mat(0x393b34);}explosion(part.x,part.y,55);boss.transition=.8;for(const s of shots)if(s.hostile){s.life=0;s.m.visible=false;}}}
function lockHeavyAim(b){const part=b.parts[b.phase];b.lockedAim=Math.atan2(p.y+30-part.y,p.x-part.x);b.profile=window.ShanheHeavyBoss.profile(b.phase,b.cycle);}
function spawnBoss(){audio.play('boss');state='boss';const heavy=map.id==='rail-fire';const g=group(world,2510,0,0);box(g,0,26,0,195,48,39,0x515a43);for(let x=-80;x<=80;x+=26)ball(g,x,8,25,11,0x343c32);const parts=[[-65,40,mission.bossHP[0],0xb9975c,'砲塔'],[-8,44,mission.bossHP[1],0x889966,'動力艙'],[55,38,mission.bossHP[2],0xb96047,'核心']].map(([x,y,hp,c,name])=>({x:2510+x,y,hp,max:hp,name,mesh:box(g,x,y,23,39,35,23,c)}));boss={g,parts,phase:0,timer:.9,wind:true,transition:0,done:false,aim:[-1,0],variant:heavy?'heavy':'classic',cycle:0,volleys:0,lastSalvo:0,lockedAim:null,profile:null};if(heavy){for(let i=0;i<3;i++)parts[i].name=window.ShanheHeavyBoss.profile(i).name;lockHeavyAim(boss);boss.timer=boss.profile.wind;}attachBossArt(boss);cue('entrance',heavy?'重型裝甲列車':'裝甲列車','BOSS ENCOUNTER · 三階段決戰');announce(heavy?'重型裝甲列車來襲':'裝甲列車來襲',2.4);}
function attachBossArt(b){const heavy=b.variant==='heavy',prefix=heavy?'m2_boss_':'boss_',ids=['hull','turret','engine','core'].map(id=>prefix+id);if(![...ids,'boss_damage'].every(id=>combatTextures[id]))return;b.g.children.forEach(c=>c.visible=false);const gap=window.ShanheMachine.groundOffset(combatTextures[ids[0]],55);b.hullArt=machinePlane(b.g,ids[0],heavy?224:200,55,0,27.5-gap,26);b.artIds=ids;b.hullGap=gap;b.recoil=0;b.lastSmoke=0;for(const [i,id] of ids.slice(1).entries()){const part=b.parts[i],x=part.x-2510;part.art=machinePlane(b.g,id,45,40,x,part.y,28);part.damage=machinePlane(b.g,'boss_damage',45,40,x,part.y,30);part.damage.visible=false;part.alert=group(b.g,x,part.y,32);for(const side of [-1,1]){flatBox(part.alert,side*24,21,0,8,2,1,0xe8c387);flatBox(part.alert,side*27,17,0,2,9,1,0xe8c387);flatBox(part.alert,side*24,-21,0,8,2,1,0xe8c387);flatBox(part.alert,side*27,-17,0,2,9,1,0xe8c387);}part.alert.visible=false;}
 const turret=b.parts[0],engine=b.parts[1],core=b.parts[2];
 b.cannon=group(b.g,turret.x-2510-10,turret.y+1,29);machinePlane(b.cannon,'tank_barrel',39,8,18,0,0);if(heavy)machinePlane(b.cannon,'tank_barrel',39,7,18,-8,0);
 b.pistons=[];for(const x of [-13,0,13]){const m=flatBox(b.g,engine.x-2510+x,engine.y-3,29,3.5,10,1,0xc0a779);b.pistons.push(m);}
 const ring=new T.Mesh(new T.RingGeometry(7.8,10.2,32),new T.MeshBasicMaterial({color:0xe9b26f,transparent:true,opacity:.4,depthWrite:false,side:T.DoubleSide}));ring.position.set(core.x-2510,core.y,29.5);b.g.add(ring);b.coreRing=ring;}
function updateBossArt(b){if(b.cannon){b.recoil=Math.max(0,b.recoil-1/60*5);const turret=b.parts[0],engine=b.parts[1],core=b.parts[2],aim=b.variant==='heavy'&&b.phase===0?b.lockedAim:Math.atan2(p.y+30-turret.y,p.x-turret.x);b.cannon.visible=turret.hp>0;b.cannon.rotation.z=aim;b.cannon.position.set(turret.x-2510-10-Math.cos(aim)*b.recoil*4,turret.y+1-Math.sin(aim)*b.recoil*4,29);for(const [i,m] of b.pistons.entries()){m.visible=engine.hp>0;m.position.y=engine.y-3+Math.sin(elapsed*19+i*2)*(b.phase===1?3:1);}b.coreRing.visible=core.hp>0;b.coreRing.material.opacity=b.phase===2&&b.wind?.32+.24*(1+Math.sin(elapsed*17))/2:.16;b.coreRing.scale.setScalar(b.phase===2?1+.08*Math.sin(elapsed*13):1);if(!b.done&&elapsed-b.lastSmoke>.4&&b.parts.some(q=>q.hp<q.max*.4)){b.lastSmoke=elapsed;const q=b.parts.find(q=>q.hp<q.max*.4);fx('smoke',q.x,q.y+12,34,.85);}}for(let i=0;i<b.parts.length;i++){const q=b.parts[i];if(!q.art)continue;const active=i===b.phase&&!b.done&&b.transition<=0&&q.hp>0;q.alert.visible=active;q.alert.scale.setScalar(b.wind?1+.035*Math.sin(elapsed*25):1);q.art.material.color.setHex(q.hp<=0?0x797263:active?(b.wind?0xffe6b2:0xffffff):0x9b9e90);if(q.hp<=0&&Number.isFinite(q.breakAt)){const v=cinema.partPose(elapsed-q.breakAt);for(const m of [q.art,q.damage]){m.position.y=q.y-v.drop;m.rotation.z=v.tilt;m.scale.setScalar(v.scale);}}if(q.hp>0&&q.hp<q.max*.4){q.damage.visible=true;q.damage.material.transparent=true;q.damage.material.opacity=.46;}else if(q.hp<=0){q.damage.visible=true;q.damage.material.opacity=1;}}}
function limit(){return zone<zones.length?zones[zone].gate: L;}
function aim(){let x=Number(keys.has('KeyD'))-Number(keys.has('KeyA')),y=Number(keys.has('KeyW'))-Number(keys.has('KeyS'));if((p.mounted?tank.y<1:p.grounded)&&y<0)y=0;if(!x&&!y)x=p.face;const a=Math.round(Math.atan2(y,x)/(Math.PI/4))*Math.PI/4;return [Math.cos(a),Math.sin(a)];}
function land(o,dt){o.vy-=2100*dt;o.y=Math.max(0,o.y+o.vy*dt);if(!o.y)o.vy=0;}
function missionScore(win){return defeated*100+propsDestroyed*50+rescueScore+streak.bonus+(win?1500:0);}
function finish(win){if(!active)return;campaign.finish(win,missionScore(win));const result=campaign.stats();if(win){records.submit(result.difficulty,(result.practice?'practice':'mission')+result.mission,missionScore(true));if(!result.practice){if(result.canAdvance)records.unlock(2);if(result.complete)records.submit(result.difficulty,'campaign',result.bank);}}saveCampaign();audio.stopAmbient();audio.stopMusic();audio.play(win?'win':'fail');active=false;touch.clear();state=win?'clear':'fail';if(!win){p.deathAge=0;p.actionState='death';p.motionState='death';}const cs=campaign.stats();$('title').textContent=win?(cs.practice?'PRACTICE COMPLETE':cs.complete?'CAMPAIGN COMPLETE':'MISSION COMPLETE'):'MISSION FAILED';nextMission.hidden=!cs.canAdvance;$('hero').disabled=!win;$('message').textContent='擊倒敵兵 '+defeated+' 名 · 救援 '+civilians.filter(c=>c.rescued).length+'/'+civilians.length+' · 得分 '+(defeated*100+propsDestroyed*50+rescueScore+streak.bonus+(win?1500:0))+' · 最高連殺 '+streak.best+' · 時間 '+elapsed.toFixed(1)+' 秒';$('message').textContent+=' · 戰役累計 '+cs.bank;start.textContent=cs.practice?'返回選關':win?'重新開始戰役':'重試本關';overlay.hidden=!win&&!!p.motionRig;victoryMedal.hidden=!win;if(win){$('victoryRank').textContent=cs.complete?'戰役完成':'關卡完成';$('victoryScore').textContent='本關 '+missionScore(true)+' · 戰役 '+cs.bank;cue('victory',cs.complete?'戰役完成':'關卡完成','VICTORY');}else{cinema.clear();renderCinema();}updateHud();}
function updateBursts(dt){for(let i=bursts.length-1;i>=0;i--){const b=bursts[i];b.life-=dt;b.m.scale.setScalar(Math.max(1,b.r*(1-b.life/.28)));if(b.art)b.m.material.opacity=Math.max(0,b.life/.28);if(b.life<=0){remove(b.m);bursts.splice(i,1);}}}
function updateDeath(dt){
 if(state!=='fail'||!p)return;
 p.deathAge=Math.min(.42,p.deathAge+dt);p.actionState='death';p.motionState='death';
 const r=p.motionRig;if(!r){overlay.hidden=false;return;}
 const a=window.ShanheActions.sample(0,0,0,p.deathAge),m=r.rollFull;
 p.g.visible=true;r.rig.position.y=0;r.rig.rotation.z=0;r.rig.scale.y=1;r.full.visible=false;r.split.visible=false;r.lower.visible=false;r.crouchRig.root.visible=false;r.weapon.visible=false;
 for(const arm of [r.grip.near,r.grip.far])for(const mesh of Object.values(arm))mesh.visible=false;
 m.visible=true;m.rotation.z=a.fallAngle;m.scale.set(1,a.fallScale,1);
 const extent=(Math.abs(Math.cos(m.rotation.z))*56*a.fallScale+Math.abs(Math.sin(m.rotation.z))*r.width)/2;
 m.position.y=extent;m.material.color.setRGB(1,.91,.83);
 // Settle the visual corpse onto the floor without modifying simulation position.
 r.rig.position.y=-p.y*Math.min(1,p.deathAge/.42);
 if(p.deathAge>=.42)overlay.hidden=false;
}
function step(dt){pollPad();cinema.tick(dt);renderCinema();if(p)audio.setListener(p.x,p.y+28);audio.updateAmbient(zone,active,state==='combat',state==='boss');audio.updateMusic(active,state==='boss'?'boss':state==='combat'?'combat':'explore');if(!active){updateDeath(dt);updateFallen(dt);if(bursts)updateBursts(dt);updateFX(dt);return;}elapsed+=dt;window.ShanheArcade.tick(streak,dt);p.fire=Math.max(0,p.fire-dt);p.shotVisual=Math.max(0,p.shotVisual-dt);p.meleeVisual=Math.max(0,p.meleeVisual-dt);p.hitVisual=Math.max(0,p.hitVisual-dt);p.roll=Math.max(0,p.roll-dt);p.cool=Math.max(0,p.cool-dt);p.protect=Math.max(0,p.protect-dt);tank.fire=Math.max(0,tank.fire-dt);tank.secondary=Math.max(0,tank.secondary-dt);
const move=Number(keys.has('KeyD'))-Number(keys.has('KeyA')),locked=keys.has('ControlLeft')||keys.has('ControlRight'),duck=keys.has('KeyS')&&p.grounded&&!p.mounted;
if(move&&!p.roll)p.face=move;
if(edge.has('KeyF')&&tank.hp>0){if(p.mounted){p.mounted=false;p.x=clamp(tank.x-60,15,limit()-15);p.y=tank.y;p.vy=tank.vy;p.grounded=tank.y===0;p.platform=null;p.dropId=null;p.protect=.5;}else if(dist(p.x-tank.x,p.y-tank.y)<=70&&!p.roll){p.mounted=true;tank.face=p.face;p.vy=0;p.platform=null;p.dropId=null;}}
if(p.mounted){tank.face=p.face;if(!locked)tank.x=clamp(tank.x+move*210*dt,42,limit()-45);if(edge.has('Space')&&tank.y===0)tank.vy=460;land(tank,dt);p.x=tank.x;p.y=tank.y;p.grounded=tank.y===0;p.platform=null;p.g.visible=false;tank.g.position.set(tank.x,tank.y,0);tank.g.scale.x=p.face;const [ax,ay]=aim();const mainFire=keys.has('KeyJ')&&!tank.fire;if(mainFire&&tank.machine)tank.machine.recoil=1;updateTankArt(tank,ax,ay,dt);if(mainFire){shoot(p.x,p.y+44,ax,ay,65,850,false,tank.machine?.muzzle||null);tank.fire=.5;}if(keys.has('KeyL')&&!tank.secondary){shoot(p.x,p.y+36,ax,ay,14,1000,false);tank.secondary=.12;}}
else{p.g.visible=true;if(edge.has('KeyQ')){const id=window.ShanheWeapons.cycle(p);audio.play('switch');announce('切換 · '+window.ShanheWeapons.specs[id].name,1);}if((edge.has('ShiftLeft')||edge.has('ShiftRight'))&&!p.cool&&p.grounded){p.roll=.25;p.cool=1.2;}if(edge.has('Space')&&p.grounded&&!p.roll){if(duck&&p.platform){p.dropId=p.platform;p.grounded=false;p.platform=null;p.vy=-60;}else if(!duck){p.vy=725;p.grounded=false;}}if(!locked||p.roll){const next=clamp(p.x+(p.roll?p.face*520:move*(duck?110:300))*dt,15,limit()-15);p.x=window.ShanheProps.resolveX(p,next,props);}window.ShanhePlatforms.advance(p,dt,infantryPlatforms());p.g.position.set(p.x,p.y,0);p.g.scale.set(p.face,p.motionRig?1:((duck||p.roll)?0.56:1),1);p.leg1.rotation.z=move?Math.sin(elapsed*18)*.45:0;p.leg2.rotation.z=-p.leg1.rotation.z;const [ax,ay]=aim();if(keys.has('KeyJ')&&!p.fire&&!p.roll){p.shotVisual=.16;let e=enemies.find(e=>Math.abs(e.x-p.x)<40&&Math.abs(e.y-p.y)<32&&(e.x-p.x)*p.face>=0);if(e&&Math.abs(ay)<.001){p.meleeVisual=.16;audio.play('melee');damageEnemy(e,100);p.fire=.25;}else{applyHeroPose(p,{time:elapsed,moving:!!move&&!locked,airborne:!p.grounded,crouch:duck&&p.grounded,roll:p.roll,shot:p.shotVisual,vy:p.vy},ax,ay);fireInfantry(p.x,p.y+(duck?15:32),ax,ay);}}applyHeroPose(p,{time:elapsed,moving:!!move&&!locked,airborne:!p.grounded,crouch:duck&&p.grounded,roll:p.roll,shot:p.shotVisual,vy:p.vy},ax,ay);if(edge.has('KeyL')&&p.gren>0&&!p.roll){p.gren--;const m=ball(world,p.x,p.y+30,12,5,0x77804f);grenades.push({m,x:p.x,y:p.y+30,vx:p.face*360,vy:430,life:.6});}}
if(!qaPoseLab)window.ShanheWeapons.collect(weaponPickups,p,elapsed,{remove,announce,fx});
if(crate&&Math.abs(p.x-map.crateX)<25&&p.y<40&&!p.mounted){remove(crate);crate=null;p.ammo=200;fx('pickup',p.x,p.y+28,48,.55);announce('取得機槍 · 200 發');}
if(!qaPoseLab&&zone<zones.length&&!boss){const z=zones[zone];if(state==='advance'&&p.x>=z.trigger){state='combat';spawned=0;spawnTimer=0;}if(state==='combat'){spawnTimer-=dt;if(spawned<z.types.length&&spawnTimer<=0){const perch=z.perches[spawned]||null;enemy(z.types[spawned],z.gate-100-(spawned%2)*85,perch);spawned++;spawnTimer=mission.spawnDelay;}if(spawned===z.types.length&&!enemies.length){if(zone===zones.length-1)spawnBoss();else{remove(gates[zone]);zone++;state='advance';announce('戰區清除 · 前進');}}}}
for(const e of [...enemies]){const dx=p.x-e.x,dy=p.y-e.y,eDistance=dist(dx,dy),platforms=infantryPlatforms(),clearShot=window.ShanheEnemyNavigation.canFire(e,p,platforms,e.s.range);e.timer-=dt;if(e.mode==='move'){if(clearShot){e.face=dx<0?-1:1;const m=eDistance||1;e.aim=[dx/m,dy/m];e.mode='wind';e.timer=e.s.wind;}else window.ShanheEnemyNavigation.update(e,p,platforms,dt,{speed:e.s.speed,gravity:2100,jumpVelocity:725});}else if(e.timer<=0){if(e.mode==='wind'){if(window.ShanheEnemyNavigation.canFire(e,p,platforms,e.s.range)){if(e.art)e.art.attack=.18;if(e.type==='charger'){if(eDistance<=45)hurt(e.s.damage);}else{shoot(e.x,e.y+30,...e.aim,e.s.damage,330,true);e.shotsFired++;}}e.mode='recover';e.timer=e.s.recover;}else e.mode='move';}window.ShanhePlatforms.advance(e,dt,platforms);e.visualMode=e.mode==='wind'?'wind':e.mode==='recover'?'recover':e.grounded?'move':'jump';e.g.position.set(e.x,e.y,0);e.g.scale.x=Math.abs(e.g.scale.x)*e.face;e.g.rotation.z=!e.art&&e.mode==='wind'?Math.sin(elapsed*24)*.07:0;animateEnemy(e,dt);}
if(boss&&!boss.done){if(boss.transition>0){boss.transition-=dt;if(boss.transition<=0){if(boss.phase===2){boss.done=true;explosion(2510,45,100);remove(gates[2]);finish(true);}else{boss.phase++;audio.play('phase');boss.wind=true;boss.timer=.8;if(boss.variant==='heavy'){boss.cycle=0;lockHeavyAim(boss);boss.timer=boss.profile.wind;}announce('部件摧毀 · 下一階段');}}}else{boss.timer-=dt;const part=activePart();if(boss.timer<=0){if(boss.wind){const heavy=boss.variant==='heavy',profile=boss.profile,a=heavy?boss.lockedAim:Math.atan2(p.y+30-part.y,p.x-part.x),n=heavy?profile.count:1+boss.phase*2;if(boss.phase===0&&boss.cannon)boss.recoil=1;for(let i=0;i<n;i++){const b=a+(heavy?profile.offsets[i]:(i-(n-1)/2)*.18);const visual=boss.phase===0&&boss.cannon?{x:part.x-10+Math.cos(a)*37,y:part.y+1+Math.sin(a)*37}:null;shoot(part.x,part.y,Math.cos(b),Math.sin(b),Math.round((heavy?profile.damage:12+boss.phase*2)*window.ShanheRecords.difficulty(campaign.stats().difficulty).damage),heavy?profile.speed:320,true,visual);}boss.lastSalvo=n;boss.volleys++;boss.wind=false;boss.timer=heavy?profile.recover:1.5-boss.phase*.2;if(heavy)boss.cycle++;}else{boss.wind=true;if(boss.variant==='heavy'){lockHeavyAim(boss);boss.timer=boss.profile.wind;}else boss.timer=.9-boss.phase*.12;}}if(!part.art)part.mesh.scale.z=boss.wind?23+Math.sin(elapsed*25)*5:23;}}if(boss)updateBossArt(boss);
for(let i=shots.length-1;i>=0;i--){const s=shots[i],prevX=s.x,prevY=s.y;s.life-=dt;s.x+=s.dx*s.speed*dt;s.y+=s.dy*s.speed*dt;s.visualAge+=dt;const visualBlend=Math.max(0,1-s.visualAge/.10);s.m.position.set(s.x+s.ox*visualBlend,s.y+s.oy*visualBlend,12);if(s.kind==='rocket'){s.trail-=dt;if(s.trail<=0){fx('smoke',s.x-s.dx*8,s.y-s.dy*8,15,.27);s.trail=.065;}}if(s.kind==='flame'){const a=Math.max(.1,s.life/.23);s.m.scale.set(12+14*(1-a),7+11*(1-a),1);s.m.material.color.setRGB(1,.35+.35*a,.12);}let hit=s.life<=0||s.y<0||s.x<0||s.x>limit();if(!hit&&window.ShanheEnemyNavigation.blocksShot(prevX,prevY,s.x,s.y,infantryPlatforms()))hit=true;if(!hit){const prop=window.ShanheProps.hit(props,s.x,s.y);if(prop){if(s.kind!=='rocket')damageProp(prop,s.damage);hit=true;}}if(!hit&&s.hostile){if(Math.abs(s.x-p.x)<(p.mounted?42:13)&&s.y>=p.y&&s.y<=p.y+(p.mounted?55:52)){hurt(s.damage);hit=true;}}else if(!hit){const e=enemies.find(e=>Math.abs(s.x-e.x)<19&&s.y>=e.y&&s.y<=e.y+58);if(e){if(s.kind!=='rocket')damageEnemy(e,s.damage);hit=true;}else if(boss&&!boss.done&&boss.transition<=0){const q=activePart();if(Math.abs(s.x-q.x)<27&&Math.abs(s.y-q.y)<25){if(s.kind!=='rocket')damageBoss(s.damage);hit=true;}}}if(hit){if(s.kind==='rocket')rocketBlast(s);remove(s.m);shots.splice(i,1);}}
for(let i=grenades.length-1;i>=0;i--){const g=grenades[i];g.life-=dt;g.vy-=900*dt;g.x=clamp(g.x+g.vx*dt,5,limit()-5);g.y+=g.vy*dt;if(g.y<5){g.y=5;g.vy=Math.abs(g.vy)*.4;g.vx*=.4;}g.m.position.set(g.x,g.y,12);if(g.life<=0){explosion(g.x,g.y,95);for(const q of [...props])if(!q.dead&&dist(q.x-g.x,q.centerY-g.y)<95)damageProp(q,120);for(const e of [...enemies])if(dist(e.x-g.x,e.y+25-g.y)<95)damageEnemy(e,120);if(boss&&!boss.done&&dist(activePart().x-g.x,activePart().y-g.y)<95)damageBoss(120);remove(g.m);grenades.splice(i,1);}}
updateProps(dt);if(active&&!qaPoseLab){const r=window.ShanheRescue.update(civilians,p,dt,elapsed,edge.has('KeyE'),{remove,announce,fx});if(r.points>0)audio.play('rescue');rescueScore+=r.points;rescuePrompt=r.candidate;}else rescuePrompt=null;updateFallen(dt);updateBursts(dt);updateFX(dt);
if(!p.mounted&&tank.hp>0){land(tank,dt);tank.g.position.set(tank.x,tank.y,0);updateTankArt(tank,tank.face,0,dt);}
frameCamera();for(const l of layers)l.g.position.x=camX*l.factor;moon.position.x=720+camX*.8;updateStageArt();edge.clear();updateHud();}
function updateHud(){
 if(!p)return;
 $('heroname').textContent=$('hero').value==='lin_wanqing'?'林婉清':'趙鐵山';
 $('weaponstate').textContent=p.mounted?'戰車':window.ShanheWeapons.specs[window.ShanheWeapons.current(p)].name;
 const cs=campaign.stats();$('missionLabel').textContent='MISSION 0'+cs.mission+' / 0'+cs.total+' · '+mission.title+' · '+window.ShanheRecords.difficulty(cs.difficulty).label+(cs.practice?' · 練習':'');$('campaignScore').textContent=String(cs.bank+(state==='clear'?0:missionScore(false)));$('landmark').textContent=mission.landmarks[p.x<zones[0].gate?0:p.x<zones[1].gate?1:2];
 $('motionstate').textContent=(p.mounted?'VEHICLE':(p.motionState||'greybox').toUpperCase());
 $('stats').textContent=p.hp+' / 100';$('hp').firstElementChild.style.width=p.hp+'%';
 $('armor').hidden=!p.mounted;$('armorvalue').textContent=tank.hp+' / 300';$('armorbar').firstElementChild.style.width=(tank.hp/300*100)+'%';
 const weaponAmmo=window.ShanheWeapons.ammo(p);$('inventory').textContent=p.mounted||weaponAmmo<0?'∞':String(weaponAmmo);$('weaponReserve').textContent=['shotgun','flame','rocket'].map(id=>window.ShanheWeapons.specs[id].code+':'+p.special[id]).join('  ');$('grenades').textContent=String(p.gren);
 $('status').textContent=state==='advance'?'前進 → 戰區 '+(zone+1)+'/3':state==='combat'?'交戰 · '+(zone+1)+'/3':state==='boss'?(boss?.variant==='heavy'?'重型裝甲列車':'裝甲列車'):state==='clear'?'MISSION COMPLETE':'MISSION FAILED';
 $('time').textContent=Math.floor(elapsed/60).toString().padStart(2,'0')+':'+Math.floor(elapsed%60).toString().padStart(2,'0');
 $('kills').textContent=String(defeated);$('rescued').textContent=civilians.filter(c=>c.rescued).length+'/'+civilians.length;$('score').textContent=String(defeated*100+propsDestroyed*50+rescueScore+streak.bonus+(state==='clear'?1500:0));$('combo').textContent=streak.chain>1?'連殺 ×'+streak.chain+' · BONUS '+streak.bonus:'最高連殺 '+streak.best;$('combo').classList.toggle('hot',active&&streak.chain>1);$('hitConfirm').textContent=active&&streak.hit>0?'HIT':'';$('rescuePrompt').textContent=active&&rescuePrompt?'E · 救援 '+rescuePrompt.name:'';for(let i=0;i<3;i++){const bar=$('zone'+i);bar.classList.toggle('done',i<zone||state==='clear');bar.classList.toggle('current',i===zone&&state!=='clear');}
 $('boss').style.display=state==='boss'?'block':'none';
 if(state==='boss'&&boss){const q=activePart();$('bossname').textContent='PHASE '+(boss.phase+1)+'/3 · '+q.name+' '+q.hp+'/'+q.max+(boss.variant==='heavy'?(boss.transition>0?' · 部件摧毀':boss.wind?' · '+boss.profile.warning:' · 攻擊間歇'):'');$('bossbar').firstElementChild.style.width=(q.hp/q.max*100)+'%';for(let i=0;i<3;i++){const cell=$('part'+i);cell.classList.toggle('done',boss.parts[i].hp<=0);cell.classList.toggle('current',i===boss.phase&&boss.parts[i].hp>0);cell.textContent=boss.parts[i].name+(boss.parts[i].hp<=0?' ×':'');}}
}
const controls=new Set(['KeyA','KeyD','KeyW','KeyS','Space','KeyJ','KeyL','KeyF','KeyE','KeyQ','ShiftLeft','ShiftRight','ControlLeft','ControlRight','KeyR']);
function retryGame(){if(!start.disabled&&!startupMenu){if(campaign.stats().result==='clear'&&!campaign.stats().practice)campaign.begin($('hero').value,campaign.stats().difficulty);else if(campaign.stats().practice){const s=campaign.stats();campaign.beginPractice(s.hero,s.difficulty,s.mission);}else campaign.retry();if(campaign.stats().hero)$('hero').value=campaign.stats().hero;saveCampaign();reset();focusPlayfield();}}
addEventListener('keydown',e=>{if(e.target instanceof HTMLSelectElement)return;if(e.target instanceof HTMLInputElement&&e.code==='Space')return;if(!controls.has(e.code))return;e.preventDefault();if(!e.repeat&&audio.stats().state!=='running')unlockAudio();if(e.code==='KeyR'){if(!e.repeat)retryGame();return;}keyboardHeld.add(e.code);mergeInputs();});addEventListener('keyup',e=>{keyboardHeld.delete(e.code);mergeInputs();});addEventListener('blur',clearInputs);
function renderDisplay(){const full=document.fullscreenElement===stage,portrait=matchMedia('(orientation: portrait)').matches;fullscreenButton.textContent=full?'退出全螢幕':'全螢幕';rotateHint.hidden=!(touchToggle.checked&&active&&portrait);displayStatus.textContent=(portrait?'直屏':'橫屏')+' · DPR '+quality.snapshot().ratio.toFixed(2)+'×';}
async function toggleFullscreen(){if(document.fullscreenElement===stage){try{await document.exitFullscreen();window.screen.orientation?.unlock?.();}catch{}return;}if(!stage.requestFullscreen){displayStatus.textContent='此瀏覽器不支援全螢幕';return;}try{await stage.requestFullscreen({navigationUI:'hide'});}catch{try{await stage.requestFullscreen();}catch{displayStatus.textContent='全螢幕請求被瀏覽器拒絕';return;}}try{await window.screen.orientation?.lock?.('landscape');}catch{}renderDisplay();}
function resize(){const width=Math.max(1,screen.clientWidth),height=Math.max(1,screen.clientHeight);viewWidth=H*width/height;camera.left=-viewWidth/2;camera.right=viewWidth/2;camera.top=H/2;camera.bottom=-H/2;camera.updateProjectionMatrix();renderer.setPixelRatio(quality.snapshot().ratio);renderer.setSize(width,height,false);renderDisplay();}
function sampleQualityFrame(frameMs){if(!quality.sample(frameMs))return false;const ratio=quality.snapshot().ratio;resize();environment?.setQuality(ratio);return true;}
addEventListener('resize',resize);addEventListener('orientationchange',resize);window.visualViewport?.addEventListener('resize',resize);if(window.ResizeObserver){const observer=new ResizeObserver(resize);observer.observe(screen);}document.addEventListener('fullscreenchange',()=>{if(!document.fullscreenElement)try{window.screen.orientation?.unlock?.();}catch{}resize();});document.addEventListener('fullscreenerror',()=>{displayStatus.textContent='全螢幕請求被瀏覽器拒絕';});fullscreenButton.addEventListener('click',toggleFullscreen);resize();start.addEventListener('click',()=>{unlockAudio();beginPlay();});continueCampaign.addEventListener('click',()=>{unlockAudio();beginPlay(true);});practiceStart.addEventListener('click',()=>{unlockAudio();beginPractice();});difficultySelect.addEventListener('change',renderRecords);nextMission.addEventListener('click',()=>{if(!campaign.next())return;unlockAudio();$('hero').value=campaign.stats().hero;saveCampaign();reset();focusPlayfield();});initTouch();syncAudio();reset();active=false;overlay.hidden=false;renderTouch();Promise.all([loadHero('zhao_tieshan'),loadHero('lin_wanqing'),...combatIds.map(loadCombat)]).then(results=>{start.disabled=false;start.textContent=checkpoint.snapshot().canResume?'開始新戰役（覆蓋進度）':'開始試玩';renderCheckpoint();renderRecords();if(!results.every(Boolean))$('message').textContent+='（部分美術載入失敗，使用白模。）';});
// Test hooks are exposed only in an explicit QA session, never during normal play.
function gripEvidence(actor){
 const r=actor.motionRig;if(!r?.grip.pose)return null;const g=r.grip.pose,m=r.art.variants[r.activeWeapon];
 let meshError=null;
 if(m){
  actor.g.updateWorldMatrix(true,true);
  const w=m.geometry.parameters.width,h=m.geometry.parameters.height;
  const at=([x,y])=>m.localToWorld(new T.Vector3((x/112-.5)*w,(.5-y/36)*h,0));
  const near=r.grip.near.hand.getWorldPosition(new T.Vector3()),far=r.grip.far.hand.getWorldPosition(new T.Vector3()),a=at(g.svgGrip),b=at(g.svgSupport);
  meshError={near:Math.hypot(near.x-a.x,near.y-a.y),far:Math.hypot(far.x-b.x,far.y-b.y),nearFront:near.z>a.z,farFront:far.z>b.z};
 }
 return {state:actor.motionState,face:actor.face,near:g.near.hand,far:g.far.hand,grip:g.grip,support:g.support,shoulder:g.near.shoulder,muzzle:actor.visualMuzzle,aim:{...r.aimPose},visible:r.grip.near.hand.visible,meshError,hip:r.poseHip,crouching:r.crouching,bootAngles:[r.crouchRig.front.foot.rotation.z,r.crouchRig.rear.foot.rotation.z],headTop:r.upper.position.y+(r.upperH-.6)*r.upper.scale.y,weapon:r.activeWeapon};
}

if(new URLSearchParams(location.search).get('qa')==='1')window.__shanheQA={enemyTextureEvidence:()=>['enemy_rifle','enemy_charger','enemy_heavy'].map(id=>{const image=combatTextures[id]?.image;if(!image)return {id,loaded:false};const canvas=document.createElement('canvas');canvas.width=image.width;canvas.height=image.height;const ctx=canvas.getContext('2d',{willReadFrequently:true});ctx.drawImage(image,0,0);const pixels=ctx.getImageData(0,0,canvas.width,canvas.height).data;let transparent=0,opaque=0;for(let i=3;i<pixels.length;i+=4){if(pixels[i]===0)transparent++;if(pixels[i]>=240)opaque++;}return {id,loaded:true,source:image.currentSrc||image.src,width:image.width,height:image.height,transparent,opaque};}),snapshot:()=>({touch:{...touch.snapshot(),enabled:touchToggle.checked,visible:!touchPanel.hidden},gamepad:{...pad.snapshot(),keyboard:[...keyboardHeld],combined:[...keys]},records:records.snapshot(),checkpoint:checkpoint.snapshot(),cinematic:cinema.snapshot(),campaign:campaign.stats(),active,state,zone,spawned,defeated,hero:$('hero').value,p:{x:p.x,y:p.y,grounded:p.grounded,platform:p.platform,hp:p.hp,mounted:p.mounted,ammo:p.ammo,motion:p.motionState,action:p.actionState,deathAge:p.deathAge,deathAngle:p.motionRig?.rollFull.rotation.z||0,weaponVisible:!!p.motionRig?.weapon.visible},tank:{x:tank.x,y:tank.y,hp:tank.hp,links:tank.machine?.links.length||0,mechanical:window.ShanheMachine.trackEvidence(T,tank)},enemyWeapons:enemies.map(e=>({type:e.type,id:e.art?.weaponId||null,visible:!!e.art?.weapon?.visible,texture:e.art?.weapon?.material?.map?.image?.currentSrc||e.art?.weapon?.material?.map?.image?.src||null,width:e.art?.weapon?.geometry?.parameters?.width||0,holderAngle:e.art?.holder?.rotation?.z||0,holderX:e.art?.holder?.position?.x||0,attack:e.art?.attack||0})),enemyVisualScale:enemies.map(e=>{const v=window.ShanheEnemy.evidence(T,e);return {type:e.type,groupScale:e.g.scale.toArray(),height:v?.standingHeight||0,upperHeight:v?.upperHeight||0,upperRatio:v?.upperRatio||0,hipHeight:v?.hipHeight||0};}),enemyArtCount:enemies.filter(e=>!!e.art).length,enemyGround:enemies.map(e=>window.ShanheEnemy.evidence(T,e)),destructibles:props.filter(q=>!q.dead).map(q=>({id:q.id,type:q.type,x:q.x,floor:q.floor,hp:q.hp})),propsDestroyed,chainBlasts,arcade:{...streak,effects:arcadeFX.stats()},weapons:{current:window.ShanheWeapons.current(p),ammo:window.ShanheWeapons.ammo(p),reserve:{...p.special},remaining:weaponPickups.filter(q=>!q.taken).map(q=>q.id)},rescue:{count:civilians.filter(c=>c.rescued).length,total:civilians.length,score:rescueScore,remaining:civilians.filter(c=>!c.rescued).map(c=>({id:c.id,x:c.x,y:c.y,platform:c.platform}))},drops:drops.length,debris:debris.length,enemyPerches:enemies.filter(e=>e.perch).map(e=>({type:e.type,y:e.perch.y,currentY:e.y,platform:e.perch.id})),enemyNavigation:enemies.map(e=>({type:e.type,x:e.x,y:e.y,grounded:e.grounded,platform:e.platform,vy:e.vy,mode:e.mode,shotsFired:e.shotsFired,nav:e.nav?{state:e.nav.state,route:e.nav.route,nextSurface:e.nav.nextSurface,airTarget:e.nav.airTarget,jumps:e.nav.jumps,falls:e.nav.falls}:null})),map:{id:map.id,gates:zones.map(z=>z.gate),scenery:map.scenery.length,art:{sky:map.sky,ridge:map.ridge,road:map.road,scenery:map.scenery.map(s=>s[0]),bound:!!stageArt&&stageArt.skyMesh.material.map===combatTextures[map.sky]&&stageArt.far.children.every(m=>m.material.map===combatTextures[map.ridge])&&stageArt.mid.children.every((m,i)=>m.material.map===combatTextures[map.scenery[i][0]])&&world.children.filter(m=>m.userData.stageRoad).length===9&&world.children.filter(m=>m.userData.stageRoad).every(m=>m.material.map===combatTextures[map.road])}},platforms:map.platforms.map(p=>({id:p.id,x1:p.x1,x2:p.x2,y:p.y})),fallen:fallenEnemies.length,enemies:enemies.length,shots:shots.length,boss:boss?{variant:boss.variant,phase:boss.phase,volleys:boss.volleys,lastSalvo:boss.lastSalvo,wind:boss.wind,warning:boss.profile?.warning||null,artIds:boss.artIds||[],brokenParts:boss.parts.map(q=>({destroyed:q.hp<=0,drop:q.art?q.y-q.art.position.y:0,tilt:q.art?.rotation.z||0})),artBound:!!boss.hullArt&&boss.hullArt.material.map===combatTextures[boss.artIds[0]]&&boss.parts.every((part,i)=>part.art?.material.map===combatTextures[boss.artIds[i+1]]),hp:boss.parts.map(q=>q.hp),transition:boss.transition,visibleTargets:boss.parts.filter(q=>q.alert?.visible).length,mechanical:boss.cannon?{ground:boss.hullArt.position.y-27.5+boss.hullGap,cannon:boss.cannon.visible,pistons:boss.pistons.filter(m=>m.visible).length,core:boss.coreRing.visible,recoil:boss.recoil}:null}:null,assets:Object.keys(combatTextures).length+Object.keys(heroTextures).length,expectedAssets:combatIds.length+2,stageArt:!!stageArt,heroArt:!!p.motionRig,heroHeadgear:{id:p.motionRig?.id,attached:!!p.motionRig?.cap,visible:!!p.motionRig?.cap?.visible,rollAttached:!!p.motionRig?.capRoll,emblem:p.motionRig?.cap?'nationalist-blue-sun-v2':null,emblemEvidence:nationalistCapEvidence(p.motionRig?.id)},grip:gripEvidence(p),heroTextureHeight:heroTextures[$('hero').value]?.image?.height||0,environment:environment?{decorated:environment.decorated,shadowPool:environment.shadows.length,visibleShadows:environment.shadows.filter(m=>m.visible).length,fog:environment.fog.length,plumes:environment.plumes.length,specks:environment.specks.length,quality:environment.quality,budget:{...environment.budget},visibleFog:environment.fog.filter(m=>m.visible).length,visiblePlumes:environment.plumes.filter(m=>m.visible).length,visibleSpecks:environment.specks.filter(m=>m.visible).length}:null,renderCalls:renderer.info.render.calls,roadTiles,camera:{zoom:camera.zoom,left:camX-viewWidth/(2*camera.zoom),right:camX+viewWidth/(2*camera.zoom),heroHeightRatio:56*camera.zoom/H},fx:fxPool.length,impact:impactFeedback.stats(),cameraFeedback:impactFeedback.offset(),geometries:renderer.info.memory.geometries,textures:renderer.info.memory.textures,quality:quality.snapshot(),viewport:{width:screen.clientWidth,height:screen.clientHeight,aspect:screen.clientWidth/Math.max(1,screen.clientHeight),pixelRatio:renderer.getPixelRatio(),fullscreen:document.fullscreenElement===stage}}),sampleQualityFrame:frameMs=>sampleQualityFrame(frameMs),setVisualQuality:ratio=>environment?.setQuality(ratio),scenario:(name)=>{if(!active)throw Error('inactive session');if(name==='heavy_boss_lab'){if(!boss||boss.variant!=='heavy')throw Error('heavy boss required');p.protect=30;}else if(name==='mission2_platform_lab'){if(map.id!=='rail-fire')throw Error('mission 2 required');qaPoseLab=true;qaPlatformLab=true;const surface=map.platforms[0];p.x=(surface.x1+surface.x2)/2;p.y=0;p.vy=0;p.grounded=true;p.platform=null;p.dropId=null;p.g.position.set(p.x,0,0);}else if(name==='pose_lab'){qaPoseLab=true;}else if(name==='prop_lab'){qaPoseLab=true;qaPlatformLab=true;p.x=610;p.y=0;p.vy=0;p.grounded=true;p.platform=null;p.dropId=null;p.face=1;p.ammo=-1;p.fire=0;p.g.position.set(p.x,0,0);}else if(name==='prop_chain_lab'){qaPoseLab=true;qaPlatformLab=true;p.x=2060;p.y=99;p.vy=0;p.grounded=true;p.platform='rail-catwalk';p.dropId=null;p.face=-1;p.ammo=-1;p.fire=0;p.g.position.set(p.x,p.y,0);}else if(name==='ammo_prop_lab'){zone=2;qaPoseLab=true;qaPlatformLab=true;p.x=2320;p.y=93;p.vy=0;p.grounded=true;p.platform='rail-deck';p.dropId=null;p.face=1;p.ammo=-1;p.fire=0;p.g.position.set(p.x,p.y,0);}else if(name==='grenade_prop_lab'){zone=2;qaPoseLab=true;qaPlatformLab=true;p.x=2290;p.y=92;p.vy=0;p.grounded=true;p.platform='rail-deck';p.g.position.set(p.x,p.y,0);const m=ball(world,2035,115,12,5,0x77804f);grenades.push({m,x:2035,y:115,vx:0,vy:0,life:.01});}else if(name==='platform_lab'){if(!qaPoseLab)throw Error('pose lab required');qaPlatformLab=true;p.x=260;p.y=0;p.vy=0;p.grounded=true;p.platform=null;p.dropId=null;p.g.position.set(p.x,0,0);}else if(name==='tank_lab'){if(!qaPoseLab)throw Error('pose lab required');p.x=tank.x-35;p.y=0;p.vy=0;p.grounded=true;p.platform=null;p.dropId=null;p.g.position.set(p.x,0,0);}else if(name==='enemy_pose_lab'){if(!qaPoseLab)throw Error('pose lab required');p.x=220;p.protect=30;for(const [i,type] of ['rifle','charger','heavy'].entries()){enemy(type,p.x+95+i*65);const e=enemies[enemies.length-1];e.mode='move';e.visualMode='idle';animateEnemy(e,0);e.g.position.set(e.x,e.y,0);}}else if(name==='enemy_nav_up_lab'){qaPoseLab=true;qaPlatformLab=true;p.x=375;p.y=90;p.vy=0;p.grounded=true;p.platform='village-upper';p.dropId=null;p.protect=30;p.g.position.set(p.x,p.y,0);enemy('rifle',230);}else if(name==='enemy_nav_cross_lab'){qaPoseLab=true;qaPlatformLab=true;p.x=370;p.y=90;p.vy=0;p.grounded=true;p.platform='village-upper';p.dropId=null;p.protect=30;p.g.position.set(p.x,p.y,0);enemy('rifle',260,'village-low');const crossEnemy=enemies[enemies.length-1];crossEnemy.x=308;crossEnemy.g.position.set(crossEnemy.x,crossEnemy.y,0);}else if(name==='enemy_nav_drop_lab'){qaPoseLab=true;qaPlatformLab=true;p.x=180;p.y=0;p.vy=0;p.grounded=true;p.platform=null;p.dropId=null;p.protect=30;p.g.position.set(p.x,p.y,0);enemy('rifle',370,'village-upper');const dropEnemy=enemies[enemies.length-1];dropEnemy.s={...dropEnemy.s,range:0};}else if(name==='enemy_nav_fire_lab'){zone=2;qaPoseLab=true;qaPlatformLab=true;p.x=2360;p.y=0;p.vy=0;p.grounded=true;p.platform=null;p.dropId=null;p.protect=0;p.hp=100;p.g.position.set(p.x,p.y,0);enemy('heavy',2000,'rail-catwalk');const fireEnemy=enemies[enemies.length-1];fireEnemy.x=2060;fireEnemy.g.position.set(fireEnemy.x,fireEnemy.y,0);}else if(name==='enemy_nav_block_lab'){zone=2;qaPoseLab=true;qaPlatformLab=true;p.x=2160;p.y=0;p.vy=0;p.grounded=true;p.platform=null;p.dropId=null;p.protect=0;p.hp=100;p.g.position.set(p.x,p.y,0);enemy('heavy',2000,'rail-catwalk');}else if(name==='enemy_wind'){if(!qaPoseLab)throw Error('pose lab required');for(const e of enemies){e.mode='wind';e.timer=.8;e.aim=[-Math.SQRT1_2,Math.SQRT1_2];}}else if(name==='enemy_hit'){if(!qaPoseLab)throw Error('pose lab required');for(const e of [...enemies])damageEnemy(e,1);}else if(name==='melee_target'){if(!qaPoseLab)throw Error('pose lab required');p.fire=0;enemy('rifle',p.x+p.face*26);}else if(name==='hit_pose'){if(!qaPoseLab)throw Error('pose lab required');p.protect=0;p.roll=0;hurt(10);}else if(name==='trigger'){p.mounted=false;p.x=zones[zone].trigger+1;p.y=0;p.vy=0;p.grounded=true;p.platform=null;p.dropId=null;}else if(name==='defeat_wave'){for(const e of [...enemies])damageEnemy(e,100000);}else if(name==='break_part'){if(!boss||boss.transition>0)throw Error('boss unavailable');damageBoss(activePart().hp);}else if(name==='fail'){if(p.mounted)p.mounted=false;p.protect=0;p.roll=0;hurt(p.hp);}else throw Error('unknown scenario');}};
let last=performance.now(),acc=0;function frame(now){const frameMs=Math.max(0,now-last),dt=Math.min(.1,frameMs/1000);last=now;if(document.hidden){acc=0;requestAnimationFrame(frame);return;}sampleQualityFrame(frameMs);acc+=dt;while(acc>=1/60){step(1/60);acc-=1/60;}const [sx,sy]=impactFeedback.offset();camera.position.x+=sx;camera.position.y+=sy;try{renderer.render(scene,camera);}finally{camera.position.x-=sx;camera.position.y-=sy;}requestAnimationFrame(frame);}
requestAnimationFrame(frame);
})();