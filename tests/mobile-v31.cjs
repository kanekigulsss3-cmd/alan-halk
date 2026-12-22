const {chromium,webkit}=require('playwright'),assert=require('node:assert/strict');
const base=process.env.ALAN_TEST_URL||'http://127.0.0.1:8766/app/';
(async()=>{
 const engine=process.env.ALAN_BROWSER==='webkit'?'webkit':'chromium';
 const browser=await (engine==='webkit'?webkit:chromium).launch({headless:true,...(engine==='chromium'&&process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH}:{}),...(engine==='chromium'?{args:['--no-sandbox']}: {})});
 try{
 for(const width of [320,360,390,430,768,1366]){
  const context=await browser.newContext({viewport:{width,height:800},reducedMotion:'reduce',hasTouch:width<768}),page=await context.newPage();
  const errors=[];page.on('pageerror',e=>errors.push(String(e)));
  await page.goto(base);await page.waitForFunction(()=>typeof setUILanguage==='function');
  await page.evaluate(()=>{state.xp=75;state.favorites=[1499];save()});
  for(const locale of ['ru','tr','en']){
   await page.evaluate(l=>setUILanguage(l),locale);
   for(const route of ['home','language','dictionary','roots','roots/10','progress','games','heritage','profile','history','culture','epic','heroes','install','daily','review','trainer','plan','sets','news','about','translator','phrases','practice15']){
    await page.evaluate(r=>{history.replaceState(null,'','#'+r);render()},route);
    await page.waitForFunction(()=>document.querySelector('#view')?.textContent?.trim().length>0);
    assert.equal(await page.locator('html').getAttribute('lang'),locale);
    if(route==='about'){
      assert.ok((await page.locator('#view').innerText()).includes('3.1.0'));
      assert.ok(!(await page.locator('#view').innerText()).includes('3.0.0'));
    }
    if(route==='news'&&locale!=='ru'){
      const news=await page.locator('.news-card').allTextContents();
      assert.ok(!news.some(t=>t.includes('Версия 1.4.0')||t.includes('Подборки слов, цель на день')));
    }
    if(route==='home'){
      assert.equal(await page.locator('#view .home31-course').count(),1);
      assert.equal(await page.locator('#view .home31-grid > a').count(),4);
      assert.equal(await page.locator('#bottom .navlink').count(),5);
      await page.locator('#view .home31-course').click();
      await page.waitForFunction(()=>location.hash==='#language');
      await page.locator('#view a[href="#roots"]').first().waitFor();
      await page.evaluate(()=>{history.replaceState(null,'','#home');render()});
    }
    if(route==='dictionary'){
      await page.locator('#search').fill('тулпар');
      await page.locator('.word-context').waitFor();
      assert.equal(await page.locator('#results .dictrow').count(),1);
      await page.locator('#search').fill('');
      if(width<=780){
        const boxes=await page.locator('#results .dict-actions').first().locator('button').evaluateAll(bs=>bs.map(b=>{const r=b.getBoundingClientRect();return {x:r.x,y:r.y,w:r.width,h:r.height}}));
        assert.equal(boxes.length,3);assert.ok(boxes.every(b=>b.w>=43&&b.h>=43));
        assert.ok(boxes[0].x<boxes[1].x&&boxes[1].x<boxes[2].x&&Math.abs(boxes[0].y-boxes[2].y)<2,'horizontal dictionary actions');
      }
    }
    if(route==='translator'){
      await page.locator('#dir').selectOption('0');
      await page.locator('#query').fill('сау бол');
      await page.locator('#translate').click();
      assert.match(await page.locator('.translation-pair').first().innerText(),/спасибо/);
      assert.ok(await page.locator('.translation-pair').first().locator('.translation-kb').evaluate(el=>el===el.parentElement.firstElementChild));
      await page.locator('#dir').selectOption('1');
      await page.locator('#query').fill('спасибо');
      await page.locator('#translate').click();
      assert.ok(await page.locator('.translation-pair').first().locator('.translation-ru').evaluate(el=>el===el.parentElement.firstElementChild));
      assert.ok((await page.locator('#direction-full').innerText()).includes('→'));
    }
    if(route==='culture')assert.equal(await page.locator('.felt-types>div').count(),3);
    if(route==='dictionary'&&locale!=='ru'){
      const selector=page.locator('#gloss-filter31');
      await selector.selectOption('localized');
      assert.match(await page.locator('#dictionary-count').innerText(),/1501/);
      await selector.selectOption('ru');
      assert.match(await page.locator('#dictionary-count').innerText(),/^.*\b0\b.*$/);
      await selector.selectOption('all');
      await page.locator('#search').fill(locale==='tr'?'bektaşi üzümü':'gooseberry');
      await page.locator('#results .gloss-draft').first().waitFor();
      assert.match(await page.locator('#results').innerText(),/гургум/);
      await page.locator('#search').fill('');

    }
    if(route==='history'){
      assert.deepEqual(await page.locator('[data-history-id]').evaluateAll(els=>els.map(e=>Number(e.dataset.historyId))),[0,11,3,8,18,14,15,5,6,7,16,9,10,4,13,1,2,19,12,17,20]);
      assert.equal(await page.locator('.history-overview-figure li').count(),6);
      const illustration=page.locator('.heritage-figure img');
      await illustration.scrollIntoViewIfNeeded();
      await illustration.evaluate(el=>el.decode());
      assert.ok(await illustration.evaluate(el=>el.naturalWidth>0));
    }
    if(route==='heroes'){
      assert.equal(await page.locator('#hero-results31 article').count(),16);
      const imgs=page.locator('.hero-portrait');
      assert.equal(await imgs.count(),2);
      for(const img of await imgs.all()){await img.scrollIntoViewIfNeeded();await img.evaluate(el=>el.decode());assert.ok(await img.evaluate(el=>el.naturalWidth>0));}
      await page.locator('#hero-search31').fill(locale==='ru'?'Джатдай':locale==='tr'?'Catday':'Dzhatday');
      assert.equal(await page.locator('#hero-results31 article').count(),1);
      await page.locator('#hero-search31').fill('');
      await page.locator('[data-hero-category="history"]').click();
      assert.equal(await page.locator('#hero-results31 article').count(),5);
      await page.locator('[data-hero-category="all"]').click();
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
  await page.reload();await page.waitForFunction(()=>typeof setUILanguage==='function');
  assert.equal(await page.evaluate(()=>state.xp),75);assert.ok(await page.evaluate(()=>state.favorites.includes(1499)));
  if(engine==='chromium'&&width===390){
    await page.evaluate(()=>navigator.serviceWorker.ready);
    await page.waitForFunction(()=>!!navigator.serviceWorker.controller);
    await context.setOffline(true);
    await page.reload();await page.waitForFunction(()=>typeof setUILanguage==='function');
    assert.equal(await page.evaluate(()=>state.xp),75);await context.setOffline(false);
  }
  if(width===390){
   for(const [locale,wrong,correct,saved,result,review] of [
    ['ru','Верный ответ:','Правильно!','Ответ сохранён.','Ты ответил правильно на 3 из 4 вопросов.','Разбор ошибок'],
    ['tr','Doğru cevap:','Doğru!','Cevap kaydedildi.','4 sorudan 3 tanesini doğru cevapladın.','Hata incelemesi'],
    ['en','Correct answer:','Correct!','Answer saved.','You answered 3 of 4 questions correctly.','Review mistakes']
   ]){
    await page.evaluate(l=>{setUILanguage(l);delete state.lessonDrafts[0];save();history.replaceState(null,'','#language');startLesson(0)},locale);
    if(locale!=='ru')await page.locator('.quiz-draft-notice').waitFor();
    const xp=await page.evaluate(()=>state.xp);
    await page.locator('.option').nth(await page.evaluate(()=>quiz.questions[0].choices.findIndex(c=>c!==quiz.questions[0].correct))).click();
    const feedback=await page.locator('#feedback').innerText();assert.ok(feedback.startsWith(wrong)&&feedback.endsWith(saved),locale+' '+feedback);
    await page.reload();await page.waitForFunction(()=>typeof startLesson==='function');await page.evaluate(()=>startLesson(0));
    assert.equal(await page.evaluate(()=>quiz.pos),1);
    await page.locator('.option').nth(await page.evaluate(()=>quiz.questions[1].choices.indexOf(quiz.questions[1].correct))).click();
    const second=await page.locator('#feedback').innerText();assert.ok(second.startsWith(correct)&&second.endsWith(saved),locale+' '+second);
    await page.locator('#next').click();
    await page.locator('#answer').fill(await page.evaluate(()=>quiz.questions[quiz.pos].correct));await page.locator('#submit-answer').click();await page.locator('#next').click();
    await page.locator('.option').nth(await page.evaluate(()=>quiz.questions[quiz.pos].choices.indexOf(quiz.questions[quiz.pos].correct))).click();await page.locator('#next').click();
    await page.locator('#view').getByText(result,{exact:true}).waitFor();await page.locator('#view').getByText(review,{exact:true}).waitFor();
    assert.equal(await page.evaluate(()=>state.xp),xp+6);
    assert.equal(await page.evaluate(()=>state.lessonDrafts[0]),undefined);
    assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
   }
  }
  assert.deepEqual(errors,[]);await context.close();console.log('PASS '+engine+' '+width+'px (24 routes × 3 locales)');
 }
 }finally{await browser.close()}
})().then(()=>{const result=require('node:child_process').spawnSync(process.execPath,[require('node:path').join(__dirname,'local-lexicon-browser.cjs')],{stdio:'inherit'});if(result.status!==0)throw Error('Local dictionary browser checks failed')}).catch(err=>{console.error(err);process.exit(1)});
