const {chromium}=require('playwright'),assert=require('node:assert/strict');
const base=process.env.ALAN_TEST_URL||'http://127.0.0.1:8766/app/';
(async()=>{
 const browser=await chromium.launch({headless:true,...(process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH}:{}),args:['--no-sandbox']});
 try{
 for(const width of [320,360,390,430,768,1366]){
  const context=await browser.newContext({viewport:{width,height:800},reducedMotion:'reduce'}),page=await context.newPage();
  const errors=[];page.on('pageerror',e=>errors.push(String(e)));
  await page.goto(base);await page.waitForFunction(()=>typeof setUILanguage==='function');
  for(const locale of ['ru','tr','en']){
   await page.evaluate(l=>setUILanguage(l),locale);
   for(const route of ['home','language','dictionary','roots','roots/10','progress','games','heritage','profile','history','culture','epic','heroes','install']){
    await page.evaluate(r=>{location.hash=r;render()},route);
    await page.waitForFunction(()=>document.querySelector('#view')?.textContent?.trim().length>0);
    if(route==='home'){
      assert.equal(await page.locator('#view .home31-course').count(),1);
      assert.equal(await page.locator('#view .home31-grid > a').count(),4);
      assert.equal(await page.locator('#bottom .navlink').count(),5);
      await page.locator('#view .home31-course').click();
      await page.waitForFunction(()=>location.hash==='#language');
      await page.locator('#view a[href="#roots"]').first().waitFor();
      await page.evaluate(()=>{location.hash='home';render()});
    }
    if(route==='dictionary'){
      await page.locator('#search').fill('тулпар');
      await page.locator('.word-context').waitFor();
      assert.equal(await page.locator('#results .dictrow').count(),1);
      await page.locator('#search').fill('');
    }
    if(route==='roots/10'){
      await page.locator('#view button.primary').first().click();
      assert.equal(await page.locator('.root-option').count(),4);
      await page.evaluate(()=>answerRoots(rootSession.questions[rootSession.pos]));
      await page.locator('.root-feedback').waitFor();
    }
    const overflow=await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth+1);
    assert.ok(!overflow,width+' '+locale+' '+route+' horizontal overflow');
   }
  }
  assert.deepEqual(errors,[]);await context.close();console.log('PASS '+width+'px');
 }
 }finally{await browser.close()}
})().catch(err=>{console.error(err);process.exit(1)});
