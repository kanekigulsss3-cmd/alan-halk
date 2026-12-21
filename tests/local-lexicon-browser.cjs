const {chromium,webkit}=require('playwright'),assert=require('node:assert/strict');
const base=process.env.ALAN_TEST_URL||'http://127.0.0.1:8766/app/';
const preview='http://127.0.0.1:8766/.preview-v31/app/';
const file=(name,data)=>({name,mimeType:'application/json',buffer:Buffer.from(JSON.stringify({data}))});
(async()=>{
 const engine=process.env.ALAN_BROWSER==='webkit'?'webkit':'chromium';
 const browser=await (engine==='webkit'?webkit:chromium).launch({headless:true,...(engine==='chromium'&&process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH}:{}),...(engine==='chromium'?{args:['--no-sandbox']}: {})});
 try{
  const context=await browser.newContext({viewport:{width:320,height:800},hasTouch:true}),page=await context.newPage();
  const errors=[],network=[];page.on('pageerror',err=>errors.push(String(err)));page.on('request',req=>network.push({url:req.url(),method:req.method()}));
  const waitStatus=async regex=>page.waitForFunction(re=>new RegExp(re).test(document.querySelector('#local-lexicon-status')?.textContent||''),regex.source);
  async function visit(url){await page.goto(url+'#translator');await page.waitForFunction(()=>typeof localLexicon!=='undefined');await waitStatus(/Дополнительная база|Статей на устройстве/) }
  async function lookup(query){await page.locator('#query').fill(query);await page.locator('#translate').click()}
  await visit(base);await page.evaluate(()=>{state.xp=123;state.favorites=[1499];save()});
  const original=await page.evaluate(()=>localStorage.getItem('alan-progress'));
  await page.locator('#local-lexicon-file').setInputFiles(file('kb-ru.json',[{word:'тестоваяформа',translate:'<b>test</b> <img src=x onerror=alert(1)>'}]));await waitStatus(/Статей на устройстве: 1/);
  await lookup('тестоваяформа');await page.locator('.local-lexicon-article').waitFor();assert.equal(await page.locator('.local-lexicon-article img').count(),0);assert.match(await page.locator('.local-lexicon-body').innerText(),/test/);
  await page.locator('#dir').selectOption('1');await waitStatus(/Дополнительная база/);
  await page.locator('#local-lexicon-file').setInputFiles(file('ru-kb.json',[{word:'дерево',translate:'local example'},{word:'тестоваяформа',translate:'second direction'}]));await waitStatus(/Статей на устройстве: 2/);
  await lookup('дерево');assert.ok(await page.locator('#answer .dictrow').count());assert.equal(await page.locator('#answer > h3').first().innerText(),'Словарный перевод');assert.match(await page.locator('.local-lexicon-body').innerText(),/local example/);
  await lookup('тестоваяформа');assert.match(await page.locator('.local-lexicon-body').innerText(),/second direction/);
  await page.locator('#local-lexicon-file').setInputFiles(file('ru-kb.json',[{word:'bad'}]));await waitStatus(/Не удалось импортировать/);assert.match(await page.locator('.local-lexicon-body').innerText(),/second direction/);
  assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
  assert.equal(await page.evaluate(()=>localStorage.getItem('alan-progress')),original);
  await page.evaluate(()=>navigator.serviceWorker.ready);await page.reload();await page.waitForFunction(()=>!!navigator.serviceWorker.controller);await waitStatus(/Статей на устройстве: 1/);
  if(engine==='chromium')await context.setOffline(true);
  await page.reload();await waitStatus(/Статей на устройстве: 1/);await lookup('тестоваяформа');assert.match(await page.locator('.local-lexicon-body').innerText(),/test/);
  await page.locator('#dir').selectOption('1');await waitStatus(/Статей на устройстве: 2/);await lookup('тестоваяформа');assert.match(await page.locator('.local-lexicon-body').innerText(),/second direction/);
  await page.locator('#local-lexicon-remove').click();await waitStatus(/Дополнительная база/);assert.equal(await page.locator('.local-lexicon-article').count(),0);
  if(engine==='chromium')await context.setOffline(false);
  await visit(preview);await waitStatus(/Дополнительная база/);await lookup('тестоваяформа');assert.equal(await page.locator('.local-lexicon-article').count(),0);assert.equal(await page.evaluate(()=>localStorage.getItem('alan-progress')),original);
  assert.ok(network.every(r=>r.method==='GET'&&!/\/(ru-kb|kb-ru)\.json(?:\?|$)/.test(r.url)), 'no source uploads or fetches');
  assert.deepEqual(errors,[]);await context.close();console.log('PASS '+engine+': local file imports, safe results, built-in priority, persistence/reload, deletion, preview isolation, no upload'+(engine==='chromium'?', offline':''));
 }finally{await browser.close()}
})().catch(err=>{console.error(err);process.exit(1)});
