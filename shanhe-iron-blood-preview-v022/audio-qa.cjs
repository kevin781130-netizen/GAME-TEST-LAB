/* ART-37: native Chromium Web Audio graph and real game-event acceptance. */
const { chromium }=require('playwright');
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),http=require('node:http');
const root=__dirname,out=path.resolve(root,'../test-results/shanhe-audio');fs.mkdirSync(out,{recursive:true});
const report={status:'RUNNING',checks:[],errors:[],browser:null,signalPeak:0,scope:'real Chromium AudioContext; no speaker/listening acceptance'};
const types={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.svg':'image/svg+xml','.webp':'image/webp','.json':'application/json'};
const server=http.createServer((req,res)=>{const name=new URL(req.url,'http://localhost').pathname.slice(1)||'index.html',p=path.resolve(root,name);if(!p.startsWith(root+path.sep)||!fs.existsSync(p)||!fs.statSync(p).isFile()){res.writeHead(404);res.end();return;}res.writeHead(200,{'Content-Type':types[path.extname(p)]||'application/octet-stream'});fs.createReadStream(p).pipe(res);});
(async()=>{let browser,page;const check=async(name,fn)=>{await fn();report.checks.push({name,status:'PASS'});console.log('PASS '+name);};
try{
 await new Promise(r=>server.listen(0,'127.0.0.1',r));
 browser=await chromium.launch({headless:true,args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--disable-dev-shm-usage']});report.browser=browser.version();
 page=await browser.newPage({viewport:{width:1280,height:800}});
 page.on('pageerror',e=>report.errors.push(String(e)));page.on('console',m=>{if(m.type()==='error')report.errors.push(m.text());});
 page.on('response',r=>{if(r.status()>=400&&r.url().includes('/assets/'))report.errors.push(r.status()+' '+r.url());});
 await page.addInitScript(()=>{
  const Native=window.AudioContext||window.webkitAudioContext,live=new Set();let contexts=0,started=0,ended=0,analyser=null;
  if(!Native)return;
  function track(node){const start=node.start.bind(node);node.start=(...args)=>{const result=start(...args);started++;live.add(node);return result;};node.addEventListener('ended',()=>{if(live.delete(node))ended++;},{once:true});return node;}
  class ProbedContext extends Native{
   constructor(...args){super(...args);contexts++;}
   createOscillator(){return track(super.createOscillator());}
   createBufferSource(){return track(super.createBufferSource());}
   createDynamicsCompressor(){const n=super.createDynamicsCompressor();analyser=super.createAnalyser();analyser.fftSize=1024;const quiet=super.createGain();quiet.gain.value=0;n.connect(analyser);analyser.connect(quiet);quiet.connect(this.destination);return n;}
  }
  window.AudioContext=ProbedContext;
  window.__audioProbe={stats:()=>({contexts,started,ended,live:live.size}),peak:()=>{if(!analyser)return 0;const v=new Float32Array(analyser.fftSize);analyser.getFloatTimeDomainData(v);let peak=0;for(const n of v)peak=Math.max(peak,Math.abs(n));return peak;}};
 });
 await page.route('https://cdn.jsdelivr.net/npm/three@0.149.0/build/three.min.js',r=>r.fulfill({path:require.resolve('three').replace(/three\.cjs$/,'three.min.js'),contentType:'text/javascript'}));
 await page.goto('http://127.0.0.1:'+server.address().port+'/?qa=1',{waitUntil:'load'});
 const stats=()=>page.evaluate(()=>window.ShanheAudio.stats()),probe=()=>page.evaluate(()=>window.__audioProbe.stats()),snap=()=>page.evaluate(()=>window.__shanheQA.snapshot());
 const wait=(fn,arg)=>page.waitForFunction(fn,arg,{timeout:15000});
 const scenario=n=>page.evaluate(n=>window.__shanheQA.scenario(n),n);
 await check('no autoplay before gesture',async()=>{await page.locator('#start:not([disabled])').waitFor();assert.equal((await stats()).state,'locked');assert.equal((await probe()).contexts,0);});
 await check('native context and explore mix after Start',async()=>{await page.click('#start');await wait(()=>{const a=window.ShanheAudio.stats();return a.state==='running'&&a.ambientSources===2&&a.music.mode==='explore'&&a.music.notes>0;});assert.equal((await probe()).contexts,1);assert((await snap()).active);});
 await check('nonzero bounded output signal',async()=>{await wait(()=>window.__audioProbe.peak()>.0001);report.signalPeak=await page.evaluate(()=>window.__audioProbe.peak());assert(Number.isFinite(report.signalPeak)&&report.signalPeak<=1);});
 await check('independent ambience and BGM controls',async()=>{await page.locator('#ambientEnabled').uncheck();await page.locator('#musicEnabled').uncheck();await wait(()=>{const a=window.ShanheAudio.stats();return a.ambientSources===0&&a.music.active===0;});await wait(()=>window.__audioProbe.stats().live===0);await page.locator('#musicEnabled').check();await wait(()=>window.ShanheAudio.stats().music.active>0);assert.equal((await stats()).ambientSources,0);await page.locator('#musicEnabled').uncheck();});
 await check('keyboard firing after checkbox interaction and isolated SFX output',async()=>{const n=(await stats()).played;await page.keyboard.down('KeyJ');try{await wait(n=>window.ShanheAudio.stats().played>n,n);await wait(()=>window.__audioProbe.peak()>.0001);}finally{await page.keyboard.up('KeyJ');}assert.equal((await stats()).ambientSources,0);assert.equal((await stats()).music.active,0);await wait(()=>window.__audioProbe.stats().live===0);});
 await check('spatial attenuation and left-right positioning',async()=>{const s=await page.evaluate(()=>{const a=window.ShanheAudio,p=window.__shanheQA.snapshot().p;return [a.spatial(p.x-320,p.y+28),a.spatial(p.x+320,p.y+28),a.spatial(p.x+640,p.y+28)];});assert(s[0].pan<0&&s[1].pan>0&&Math.abs(s[0].gain-.5)<.01&&s[2].gain<s[1].gain);});
 await check('all 18 SFX profiles use real Web Audio nodes',async()=>{const result=await page.evaluate(()=>{const a=window.ShanheAudio;return ['default','machine_gun','shotgun','flame','rocket','tank','enemy','hit','hurt','melee','blast','pickup','rescue','boss','phase','win','fail','switch'].map(id=>[id,a.play(id)]);});assert(result.every(x=>x[1]),JSON.stringify(result));assert((await stats()).active<=24);await wait(()=>window.__audioProbe.stats().live===0);});
 await check('master mute cancels real sources and unmute restores music',async()=>{await page.locator('#ambientEnabled').check();await page.locator('#musicEnabled').check();await wait(()=>window.ShanheAudio.stats().music.active>0);await page.locator('#audioMute').check();await wait(()=>window.__audioProbe.stats().live===0);const s=await stats();assert(s.muted&&s.active===0&&s.ambientSources===0&&s.music.active===0);await page.locator('#audioMute').uncheck();await wait(()=>window.ShanheAudio.stats().music.mode==='explore'&&window.ShanheAudio.stats().ambientSources===2);assert.equal((await probe()).contexts,1);});
 await check('independent BGM zero and master zero',async()=>{const set=async(id,value)=>page.locator(id).evaluate((e,v)=>{e.value=String(v);e.dispatchEvent(new Event('input',{bubbles:true}));},value);await set('#musicVolume',0);await wait(()=>window.ShanheAudio.stats().music.active===0);assert.equal((await stats()).ambientSources,2);await set('#musicVolume',34);await wait(()=>window.ShanheAudio.stats().music.active>0);await set('#audioVolume',0);await wait(()=>window.__audioProbe.stats().live===0);assert.equal((await stats()).volume,0);await set('#audioVolume',45);await wait(()=>window.ShanheAudio.stats().ambientSources===2);});
 await check('combat mode and transient ducking on real event',async()=>{await scenario('trigger');await wait(()=>window.ShanheAudio.stats().music.mode==='combat');await scenario('hit_pose');await wait(()=>window.ShanheAudio.stats().music.ducked);assert((await stats()).ambientLevel<=.65);});
 await check('Boss mode and clear stop sustained sources',async()=>{for(let z=0;z<3;z++){if(z>0)await scenario('trigger');await wait(n=>window.__shanheQA.snapshot().spawned===n,[2,3,4][z]);await scenario('defeat_wave');await wait(n=>{const s=window.__shanheQA.snapshot();return n===2?s.state==='boss':s.zone===n+1;},z);}await wait(()=>window.ShanheAudio.stats().music.mode==='boss');for(let i=0;i<3;i++){await scenario('break_part');await wait(n=>{const s=window.__shanheQA.snapshot();return n===2?s.state==='clear':s.boss.phase===n+1;},i);}await wait(()=>window.__audioProbe.stats().live===0);assert.equal((await stats()).music.mode,null);assert.equal((await stats()).ambientSources,0);});
 await check('twelve retries retain one context and release all actual sources',async()=>{await page.click('#start');for(let i=0;i<12;i++){await page.keyboard.press('KeyR');await page.waitForTimeout(80);}await wait(()=>window.ShanheAudio.stats().music.mode==='explore');let a=await stats();assert(a.active<=24&&a.music.active<=12&&a.ambientSources===2);await page.locator('#audioMute').check();await wait(()=>window.__audioProbe.stats().live===0);const p=await probe();assert.equal(p.contexts,1);assert.equal(p.started,p.ended);report.sourceCounts=p;await page.locator('#audioMute').uncheck();});
 await check('failure stops ambience and music',async()=>{await scenario('fail');await wait(()=>window.__audioProbe.stats().live===0);const a=await stats();assert.equal(a.ambientSources,0);assert.equal(a.music.active,0);assert.equal((await snap()).state,'fail');});
 await check('no audio errors',async()=>{const a=await stats();assert.notEqual(a.state,'error');assert.equal(a.music.failed,false);assert.deepEqual(report.errors,[]);});
 report.status='PASS';
}catch(e){report.status='FAIL';report.errors.push(e.stack||String(e));console.error(e.stack||String(e));if(page)await page.screenshot({path:path.join(out,'failure.png')}).catch(()=>{});process.exitCode=1;}
finally{fs.writeFileSync(path.join(out,'report.json'),JSON.stringify(report,null,2));if(browser)await browser.close();server.close();}
})();
