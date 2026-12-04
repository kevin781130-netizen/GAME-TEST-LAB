const { chromium } = require('playwright');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const http = require('node:http');
const root = __dirname, resultDir=path.resolve(root,'../test-results/shanhe-integrated');
fs.mkdirSync(resultDir,{recursive:true});
const report={status:'RUNNING',checks:[],errors:[],browser:null,mode:'keyboard + explicitly instrumented scenarios'};
const types={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.svg':'image/svg+xml','.png':'image/png','.webp':'image/webp','.json':'application/json'};
const server=http.createServer((req,res)=>{const pathname=new URL(req.url,'http://localhost').pathname;const name=pathname==='/'?'index.html':pathname.slice(1);const p=path.resolve(root,name);if(!p.startsWith(root+path.sep)||!fs.existsSync(p)||!fs.statSync(p).isFile()){res.writeHead(404);res.end();return;}res.writeHead(200,{'Content-Type':types[path.extname(p)]||'application/octet-stream'});fs.createReadStream(p).pipe(res);});
(async()=>{
 let browser,page;
 const check=async(name,fn)=>{await fn();report.checks.push({name,status:'PASS'});};
 try{
 await new Promise(r=>server.listen(0,'127.0.0.1',r));
 browser=await chromium.launch({headless:true,args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--disable-dev-shm-usage']});report.browser=browser.version();
 page=await browser.newPage({viewport:{width:1280,height:800}});
 page.on('pageerror',e=>report.errors.push(String(e)));page.on('console',m=>{if(m.type()==='error')report.errors.push(m.text());});
 page.on('response',r=>{if(r.status()>=400&&r.url().includes('/assets/'))report.errors.push(r.status()+' '+r.url());});
 // Same fixed version as Pages. Route to npm-installed Three.js to isolate CDN dependency in CI.
 await page.route('https://cdn.jsdelivr.net/npm/three@0.149.0/build/three.min.js',route=>route.fulfill({path:require.resolve('three').replace(/three\.cjs$/,'three.min.js'),contentType:'text/javascript'}));
 await page.goto('http://127.0.0.1:'+server.address().port+'/?qa=1',{waitUntil:'load'});
 const snap=()=>page.evaluate(()=>window.__shanheQA.snapshot());
 const wait=fn=>page.waitForFunction(fn,null,{timeout:15000});
 const scenario=name=>page.evaluate(n=>window.__shanheQA.scenario(n),name);
 await check('assets and WebGL startup',async()=>{await page.locator('#start:not([disabled])').waitFor();await page.click('#start');await wait(()=>window.__shanheQA.snapshot().heroArt);const s=await snap();assert.equal(s.assets,s.expectedAssets);assert.equal(s.assets,32);assert.equal(s.heroTextureHeight,256);assert.equal(s.tank.links,12);assert(s.stageArt);assert.equal(await page.locator('canvas').count(),1);});
 await check('combat composition and unobstructed road',async()=>{const s=await snap();assert.equal(s.roadTiles,9);assert(s.camera.heroHeightRatio>=.15);assert(s.camera.left>=-0.001);assert(s.p.x>=s.camera.left&&s.p.x<=s.camera.right);});
 await check('environment material and bounded atmosphere',async()=>{const s=await snap();assert.equal(s.environment.decorated,6);assert.equal(s.environment.shadowPool,16);assert(s.environment.visibleShadows>=2);assert.equal(s.environment.fog,8);assert.equal(s.environment.plumes,6);assert.equal(s.environment.specks,12);});
 await page.screenshot({path:path.join(resultDir,'01-start.png')});
 await check('keyboard movement and jump',async()=>{const before=await snap();await page.keyboard.down('KeyD');await wait(()=>window.__shanheQA.snapshot().p.motion==='run');await page.screenshot({path:path.join(resultDir,'04-run.png')});await page.waitForTimeout(350);await page.keyboard.up('KeyD');assert((await snap()).p.x>before.p.x+40);await page.keyboard.press('Space');await wait(()=>{const s=window.__shanheQA.snapshot();return s.p.y>5&&s.p.motion==='jump';});await wait(()=>window.__shanheQA.snapshot().p.y===0);});
 await check('keyboard crouch and roll',async()=>{await page.keyboard.down('KeyS');await wait(()=>window.__shanheQA.snapshot().p.motion==='crouch');await page.screenshot({path:path.join(resultDir,'05-crouch.png')});await page.keyboard.up('KeyS');await page.keyboard.down('ShiftLeft');await wait(()=>window.__shanheQA.snapshot().p.motion==='roll');await page.keyboard.up('ShiftLeft');await wait(()=>window.__shanheQA.snapshot().p.motion==='idle');});
 await check('keyboard shooting',async()=>{await page.keyboard.down('KeyJ');await wait(()=>window.__shanheQA.snapshot().shots>0);await page.screenshot({path:path.join(resultDir,'06-grip-standing.png')});await page.keyboard.up('KeyJ');});
 await check('two-hand grip and aim alignment',async()=>{const aligned=()=>page.evaluate(()=>{const p=window.__shanheQA.snapshot().grip;return p&&p.visible&&Math.hypot(p.near[0]-p.grip[0],p.near[1]-p.grip[1])<.01&&Math.hypot(p.far[0]-p.support[0],p.far[1]-p.support[1])<.01&&p.grip[1]>p.shoulder[1]-9;});assert(await aligned());await page.keyboard.down('KeyS');await page.keyboard.down('KeyJ');await wait(()=>window.__shanheQA.snapshot().p.motion==='crouch');assert(await aligned());await page.screenshot({path:path.join(resultDir,'07-grip-crouch.png')});await page.keyboard.up('KeyJ');await page.keyboard.up('KeyS');await page.keyboard.down('KeyA');await page.keyboard.down('KeyJ');await wait(()=>window.__shanheQA.snapshot().grip?.face===-1);assert(await aligned());await page.screenshot({path:path.join(resultDir,'08-grip-left.png')});await page.keyboard.up('KeyJ');await page.keyboard.up('KeyA');await page.keyboard.down('KeyW');await page.keyboard.down('KeyJ');await wait(()=>{const s=window.__shanheQA.snapshot();return s.grip?.muzzle.y>s.p.y+43;});assert(await aligned());await page.screenshot({path:path.join(resultDir,'09-grip-up.png')});await page.keyboard.up('KeyW');await page.keyboard.up('KeyJ');});
 await check('bounded combat feedback and reduced motion',async()=>{const s=await snap();assert(s.impact.events.shot>0);assert.equal(s.impact.sparks,40);assert.equal(s.impact.rings,8);assert(s.impact.amplitude<=4);await page.locator('#reducedMotion').check();let r=await snap();assert(r.impact.reduced);assert.equal(r.impact.active,0);assert(r.cameraFeedback.every(x=>x===0));await page.locator('#reducedMotion').uncheck();assert.equal((await snap()).impact.reduced,false);});
 await check('three wave scenarios',async()=>{for(let z=0;z<3;z++){await scenario('trigger');const count=[2,3,4][z];await page.waitForFunction(n=>window.__shanheQA.snapshot().spawned===n,count,{timeout:15000});const wave=await snap();assert.equal(wave.enemyArtCount,wave.enemies);await scenario('defeat_wave');await page.waitForFunction(n=>{const s=window.__shanheQA.snapshot();return n===2?s.state==='boss':s.zone===n+1;},z,{timeout:15000});}const s=await snap();assert.equal(s.defeated,9);assert(s.impact.events.hit>=9);assert(s.impact.events.blast>=9);assert(s.impact.active<=48);});
 await check('boss entrance camera composition',async()=>{const s=await snap();assert(s.camera.left<=s.p.x-20);assert(s.camera.right>=2510+100,JSON.stringify(s.camera));});
 await check('armored boss target identification',async()=>{await wait(()=>window.__shanheQA.snapshot().boss?.visibleTargets===1);assert.equal((await snap()).boss.visibleTargets,1);});
 await page.screenshot({path:path.join(resultDir,'02-boss.png')});
 await check('three boss phase scenarios and clear',async()=>{for(let i=0;i<3;i++){await scenario('break_part');await page.waitForFunction(n=>{const s=window.__shanheQA.snapshot();return n===2?s.state==='clear':s.boss.phase===n+1;},i,{timeout:15000});}assert.equal((await snap()).active,false);});
 await page.screenshot({path:path.join(resultDir,'03-clear.png')});
 await check('retry and second character',async()=>{await page.selectOption('#hero','lin_wanqing');await page.click('#start');await wait(()=>window.__shanheQA.snapshot().active);const s=await snap();assert.equal(s.hero,'lin_wanqing');assert.equal(s.heroTextureHeight,256);assert(s.grip?.visible);await page.screenshot({path:path.join(resultDir,'10-grip-lin.png')});assert.equal(s.zone,0);assert.equal(s.p.hp,100);assert(s.heroArt);});
 await check('failure scenario and retry resource bounds',async()=>{await scenario('fail');assert.equal((await snap()).state,'fail');await page.click('#start');await page.waitForTimeout(250);const baseline=await snap();for(let i=0;i<12;i++){await page.keyboard.press('KeyR');await page.waitForTimeout(75);}await page.waitForTimeout(250);const s=await snap();assert(s.geometries<=baseline.geometries+4,JSON.stringify({baseline,s}));assert(s.textures<=baseline.textures+2);assert(s.fx<=64);assert.equal(s.impact.sparks+s.impact.rings,48);assert.equal(s.impact.events.shot,0);assert.equal(s.impact.active,0);assert.equal(s.environment.shadowPool,16);assert.equal(s.environment.decorated,6);});
 await check('no uncaught browser or asset errors',async()=>assert.deepEqual(report.errors,[]));
 report.status='PASS';
 }catch(e){report.status='FAIL';report.errors.push(e.stack||String(e));if(page)await page.screenshot({path:path.join(resultDir,'failure.png')}).catch(()=>{});process.exitCode=1;}
 finally{fs.writeFileSync(path.join(resultDir,'report.json'),JSON.stringify(report,null,2));if(browser)await browser.close();server.close();}
})();
