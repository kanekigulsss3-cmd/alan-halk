const {chromium}=require('playwright');const assert=require('node:assert/strict');
(async()=>{
 const browser=await chromium.launch({executablePath:'/usr/bin/chromium',headless:true,args:['--no-sandbox','--no-proxy-server']});
 const ctx=await browser.newContext({viewport:{width:360,height:800},reducedMotion:'reduce'}),page=await ctx.newPage();const errors=[];page.on('pageerror',e=>errors.push(String(e)));
 const base='http://127.0.0.1:8766/app/';
 await page.goto(base);await page.locator('.roots-welcome').waitFor();
 await page.locator('.roots-welcome a').click();await page.locator('.roots-path').waitFor();assert.equal(await page.locator('.root-module').count(),3);
 await page.getByRole('button',{name:'Türkçe',exact:true}).click();
 await page.getByRole('heading',{name:'İlk öğrenme yolun'}).waitFor();
 await page.locator('.latin-toggle input').check();
 await page.locator('.root-module').first().click();await page.getByRole('heading',{name:'İlk kelimeler',exact:true}).waitFor();assert.equal(await page.locator('.root-word .latin-hint').count(),4);
 await page.getByRole('button',{name:'Kendini sına'}).click();
 const map={'салам':'merhaba','тил':'dil','бала':'çocuk','къол':'el'};
 for(let k=0;k<4;k++){const w=(await page.locator('.quizword').innerText()).split('\n')[0];await page.getByRole('button',{name:map[w],exact:true}).click();await page.getByRole('button',{name:'İleri',exact:true}).click()}
 await page.getByText('Harika! Ders tamamlandı.').waitFor();
 await page.goto(base+'#roots');await page.locator('.roots-path').waitFor();assert.match(await page.locator('.roots-path').innerText(),/1 \/ 3/);
 await page.getByRole('button',{name:'English',exact:true}).click();await page.getByText('Your first learning path').waitFor();
 assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth),true);
 await page.screenshot({path:'mobile-v21.png',fullPage:true});
 await page.evaluate(async()=>await navigator.serviceWorker.ready);await page.reload();await page.waitForFunction(()=>!!navigator.serviceWorker.controller);
 assert.equal(await page.evaluate(async()=> (await (await caches.open('alan-halk-v34')).keys()).length),13);
 await ctx.setOffline(true);await page.reload();await page.getByText('Your first learning path').waitFor();assert.match(await page.locator('.roots-path').innerText(),/1 \/ 3/);
 await page.locator('.root-module').nth(1).click();await page.getByRole('heading',{name:'Mountains and nature',exact:true}).waitFor();
 await ctx.setOffline(false);
 await page.goto(base+'#home');await page.evaluate(()=>{let s=JSON.parse(localStorage.getItem('alan-progress'));s.xp=75;s.completed=[0];s.favorites=[1,2];s.dialectPreference='balkar';localStorage.setItem('alan-progress',JSON.stringify(s))});await page.reload();await page.goto(base+'#language');
 assert.equal(await page.evaluate(()=>JSON.parse(localStorage.getItem('alan-progress')).xp),75);
 assert.equal(await page.evaluate(()=>JSON.parse(localStorage.getItem('alan-progress')).dialectPreference),'balkar');
 await page.setViewportSize({width:1280,height:900});await page.goto(base+'#roots');assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth),true);await page.screenshot({path:'desktop-v21.png',fullPage:true});
 for(const lang of ['','en/','tr/']){await page.goto('http://127.0.0.1:8766/'+lang);assert.equal(await page.locator('link[rel=canonical]').count(),1);assert.equal(await page.locator('link[hreflang]').count(),4);await page.locator('#roots').waitFor();assert.match(await page.locator('#news').innerText(),/2.1/)}
 assert.deepEqual(errors,[]);await browser.close();console.log('PASS: mobile onboarding, Turkish quiz, English localization, Latin hints, persistent progress, offline PWA, desktop and three site versions');
})().catch(e=>{console.error(e);process.exit(1)});
