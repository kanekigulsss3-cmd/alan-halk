const {chromium}=require('playwright'),assert=require('node:assert/strict');
const prod='http://127.0.0.1:8766/app/', preview='http://127.0.0.1:8766/.preview-v31/app/';
(async()=>{
 const browser=await chromium.launch({headless:true,args:['--no-sandbox']});
 try{
  const c=await browser.newContext({viewport:{width:390,height:844},hasTouch:true}),p=await c.newPage();
  const errors=[];p.on('pageerror',e=>errors.push(String(e)));
  const visit=async url=>{
   await p.goto(url);await p.waitForFunction(()=>typeof setUILanguage==='function');
   await p.evaluate(()=>navigator.serviceWorker.ready);
   await p.reload();await p.waitForFunction(()=>!!navigator.serviceWorker.controller);
  };
  await visit(prod);
  await p.evaluate(()=>{state.xp=123;state.favorites=[1499];save()});
  const original=await p.evaluate(()=>localStorage.getItem('alan-progress'));
  assert.ok(original);assert.equal(await p.evaluate(()=>state.xp),123);
  await visit(preview);
  assert.equal(await p.evaluate(()=>state.xp),0);
  assert.ok(await p.locator('text=TEST 3.1').isVisible());
  assert.equal(await p.locator('meta[name=robots]').getAttribute('content'),'noindex, nofollow');
  assert.equal(await p.locator('link[rel=canonical]').count(),0);
  await p.evaluate(()=>{state.xp=42;state.favorites=[1500];save();setUILanguage('tr')});
  assert.equal(await p.evaluate(()=>localStorage.getItem('alan-progress')),original);
  assert.ok(await p.evaluate(()=>localStorage.getItem('alan-preview-progress')));
  const keys=await p.evaluate(()=>caches.keys());
  assert.ok(keys.some(k=>k.startsWith('alan-halk-v')));assert.ok(keys.some(k=>k.startsWith('preview-alan-halk-v')));
  await p.evaluate(()=>{history.replaceState(null,'','#dictionary');render()});
  await p.locator('#search').fill('İYİ');assert.ok(await p.evaluate(()=>dictionaryRows().some(r=>r.i===9)));
  await p.locator('#search').fill('SICAK');assert.ok(await p.evaluate(()=>dictionaryRows().some(r=>r.i===132)));
  await p.evaluate(()=>{history.replaceState(null,'','#roots/5');render()});
  assert.equal(await p.locator('#view .word-context').count(),2);
  assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
  await c.setOffline(true);await p.reload();await p.waitForFunction(()=>typeof setUILanguage==='function');
  assert.equal(await p.evaluate(()=>state.xp),42);
  assert.ok(await p.evaluate(()=>state.favorites.includes(1500)));
  await c.setOffline(false);await visit(prod);
  assert.equal(await p.evaluate(()=>state.xp),123);
  assert.equal(await p.evaluate(()=>localStorage.getItem('alan-progress')),original);
  assert.ok(await p.evaluate(()=>caches.keys().then(keys=>keys.some(k=>k.startsWith('preview-alan-halk-v')))));
  assert.deepEqual(errors,[]);
  console.log('PASS preview: distinct storage and caches on same origin, noindex, test label, TR search, ambiguity notes, offline reload, official XP intact');
 }finally{await browser.close()}
})().catch(err=>{console.error(err);process.exit(1)});
