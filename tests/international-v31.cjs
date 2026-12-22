const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict'),path=require('node:path');
const dir=path.join(__dirname,'../app'),read=f=>fs.readFileSync(path.join(dir,f),'utf8');
const nodes=new Map(),get=id=>{if(!nodes.has(id))nodes.set(id,{innerHTML:'',textContent:'',disabled:false,value:'',classList:{add(){},toggle(){}},addEventListener(){},showModal(){},close(){},focus(){}});return nodes.get(id)};
const storage=new Map([['alan-progress',JSON.stringify({xp:75,completed:[0,6],favorites:[1,1499],review:[31],lang:'ru',dialectPreference:'balkar',rootsCompleted:[0,2]})]]);
function create(){
const ctx=vm.createContext({document:{getElementById:get,querySelectorAll:()=>[]},localStorage:{getItem:k=>storage.get(k)??null,setItem:(k,v)=>storage.set(k,v)},location:{hash:'#roots'},window:{addEventListener(){},scrollTo(){}},navigator:{},Math,console});
vm.runInContext(['content.js','locales-content.js','app.js'].map(read).join('\n'),ctx);return s=>vm.runInContext(s,ctx)}
let run=create();
assert.equal(run('data.length'),1501);assert.equal(run('TULPAR_ID'),1500);assert.equal(run('lessons.length'),166);assert.equal(run('INTERNATIONAL_GLOSSES.size'),1501);
assert.ok(run('data[1500][0]==="тулпар"&&categories[1500]==="Сохраняем наследие"'));
assert.ok(run('translateWord("силач",1).includes("тулпар")'));
const localized=[['ru','тулпар','силач','Слова для повторения','Следующее занятие'],['tr','tulpar','güçlü adam','Tekrar edilecek kelimeler','Sonraki ders'],['en','strongman','strongman','Words to review','Next lesson']];
for(const [locale,query,gloss,missed,next] of localized){
 run('setUILanguage('+JSON.stringify(locale)+');dictionaryQuery='+JSON.stringify(query)+';dictionaryFilter="Все";dictionary()');
 assert.ok(run('dictionaryRows().some(r=>r.i===1500)'));assert.ok(get('results').innerHTML.includes(gloss));assert.match(get('results').innerHTML,/word-context/);
 run('location.hash="#roots";rootsView()');assert.match(get('view').innerHTML,/roots-continue/);
 run('startRootsQuiz(1,true);answerRoots(ROOT_MODULES[1].ids.find(i=>i!==rootSession.questions[0]));nextRootsQuestion();for(let j=1;j<4;j++){answerRoots(rootSession.questions[j]);nextRootsQuestion()}');
 assert.match(get('view').innerHTML,/3 \/ 4/);assert.ok(get('view').innerHTML.includes(missed));assert.ok(!run('state.rootsCompleted.includes(1)'));
 // Both directions for all 11 modules in all languages, including correct and repeat attempts.
 for(const reverse of [false,true])for(let i=0;i<11;i++){
  run('startRootsQuiz('+i+','+reverse+');for(let j=0;j<4;j++){answerRoots(rootSession.questions[j]);nextRootsQuestion()}');
  assert.match(get('view').innerHTML,/4 \/ 4/);
 }
 assert.equal(run('state.rootsCompleted.length'),11);
 // reset only the test's root state for next locale to exercise the incomplete flow
 run('state.rootsCompleted=[0,2];save()');
}
run('state.rootsCompleted=[0,2];setUILanguage("en");startRootsQuiz(1);for(let j=0;j<4;j++){answerRoots(rootSession.questions[j]);nextRootsQuestion()}');
assert.ok(get('view').innerHTML.includes('Next lesson'));assert.match(get('view').innerHTML,/#roots\/3/);
run('state.favorites.push(1500);save()');run=create();assert.ok(run('state.favorites.includes(1500)&&state.favorites.includes(1499)&&state.completed.includes(6)&&state.xp===75'));
assert.ok(run('parseProgressBackup(JSON.stringify({xp:75,completed:[0],favorites:[1499,1500]})).favorites.includes(1500)'));
assert.ok(run('dailyWordIndex("2026-12-21")===(((dayNumber("2026-12-21")*307)%1500)+1500)%1500'));
assert.ok(run('dailyPool("2026-12-21").every(i=>i<1500)'));
for(const locale of ['tr','en']){
 run('setUILanguage('+JSON.stringify(locale)+')');
 for(const term of ['Историческая библиотека','Название, событие, источник','Поиск по истории','Только непрочитанные','Добавить слово дня в избранное','Где ты?','Приветствие','Что это?','Цель дня','Например, Слова на каждый день','Сохраняем наследие'])assert.notEqual(run('translateUI('+JSON.stringify(term)+')'),term);
}
for(const locale of ['tr','en']){
 run('setUILanguage('+JSON.stringify(locale)+')');
 for(const term of ['Эмблема Алан халкъ','5 вопросов на сегодня','0 из 30 подборок','Начинающий · 0 из 5 ответов сегодня','В расписании: 0 · Интервалы после верных ответов: 1, 3, 7, 14 и 30 дней.','Версия 1.4.0 · 20 декабря 2026','Словарь из 1501 записей, 166 уроков, 11 модулей грамматики, переводчик по словарю, история, культура, эпос и игры. Установка доступна через браузер.'])assert.notEqual(run('translateUI('+JSON.stringify(term)+')'),term,locale+' '+term);
 run('aboutView()');assert.ok(get('view').innerHTML.includes('3.1.0'));assert.ok(!get('view').innerHTML.includes('3.0.0'));
 run('dailyCardHTML("2026-12-21")');assert.ok(run('INTERNATIONAL_GLOSSES.has(dailyWordIndex("2026-12-21"))||dailyCardHTML("2026-12-21").includes("(RU)")'));
}
// Review only existing Russian glosses; keep native entries, lesson IDs and grades stable.
run('setUILanguage("en")');assert.equal(run('rootGloss(12)'), 'house / home');
for(const [query,id] of [['house',12],['home',12],['İYİ',9],['SICAK',132],['KÖPEK',17],['GÖL',8],['GÜÇLÜ ADAM',1500]]){
 run('dictionaryQuery='+JSON.stringify(query)+';dictionaryFilter="Все"');
 assert.ok(run('dictionaryRows().some(r=>r.i==='+id+')'),query);
}
for(const locale of ['ru','tr','en']){
 run('setUILanguage('+JSON.stringify(locale)+');rootsModuleView(5)');
 assert.equal((get('view').innerHTML.match(/word-context/g)||[]).length,2);
 assert.ok(run('ROOT_MODULES[5].ids.join(",")==="6,19,20,21"'));
}
assert.ok(run('Array.from({length:150},(_,i)=>i).every(i=>INTERNATIONAL_GLOSSES.has(i))'));
assert.equal(run('heroProfiles31().length'),16);
assert.equal(run('new Set(heroProfiles31().map(h=>h.id)).size'),16);
for(const locale of ['ru','tr','en']){
 run('setUILanguage('+JSON.stringify(locale)+');heroes()');
 assert.match(get('hero-count31').textContent,/16/);
 assert.match(get('hero-results31').innerHTML,/portraits\/kuliev.webp/);
 assert.match(get('hero-results31').innerHTML,/3644/);
 run('heroFilter31="history";heroResults31()');
 assert.match(get('hero-count31').textContent,/5/);
 run('heroFilter31="all"');
}
assert.ok(run('Array.from({length:1501},(_,i)=>i).every(i=>INTERNATIONAL_GLOSSES.has(i))'));
assert.ok(run('DRAFT_GLOSSES_31_ROUND4.length===350&&DRAFT_GLOSSES_31_ROUND4.every(([i,tr,en],j)=>i===650+j&&tr.trim()&&en.trim())'));
assert.ok(run('DRAFT_GLOSSES_31_ROUND5.length===500&&DRAFT_GLOSSES_31_ROUND5.every(([i,tr,en],j)=>i===1000+j&&tr.trim()&&en.trim())'));
for(const [locale,query,expected] of [['tr','bektaşi üzümü','bektaşi üzümü'],['en','gooseberry','gooseberry']]){
 run('setUILanguage('+JSON.stringify(locale)+');dictionaryQuery='+JSON.stringify(query)+';dictionaryFilter="Все";dictionaryGlossFilter31="all";dictionary()');
 assert.ok(run('dictionaryRows().some(r=>r.i===1388)'));
 assert.match(get('results').innerHTML,/gloss-draft/);
 assert.equal(run('practiceGloss(1388)'),expected);
 run('dictionaryQuery='+JSON.stringify(locale==='tr'?'beş kurt':'five wolves')+';dictionaryResults()');
 assert.ok(run('dictionaryRows().some(r=>r.i===1499)'));
 // Exercise every stable ID with actual generated forward, reverse and typed prompts.
 const counts=run(`(()=>{let count=0,ambiguous=0;for(let i=0;i<data.length;i++){
  const [forward,reverse,typed]=makeQuestions([i,i,i]);
  const labels=questionGlosses(forward);
  if(labels.length!==4||new Set(labels).size!==4)throw Error('duplicate labels '+i);
  if(!labels[forward.choices.indexOf(forward.correct)])throw Error('missing correct label '+i);
  for(const q of [reverse,typed]){
   const label=reverseQuestionGloss(q);
   if(!label.startsWith(practiceGloss(q.wordIndex))||!q.allowed.includes(q.correct))throw Error('invalid reverse '+i);
   if(label.endsWith(' (RU)'))ambiguous++;
   if(!isTypedAnswerCorrect(q,q.correct))throw Error('changed native answer '+i);
  }count+=3;
 }return [count,ambiguous]})()`);
 assert.equal(counts[0],4503);assert.ok(counts[1]>0);
 console.log('PASS:',locale,counts[0],'localized generated questions;',counts[1],'reverse prompts disambiguated');
}

for(const [locale,query,expected] of [['tr','dağ geçidi','dağ geçidi'],['en','mountain pass','mountain pass']]){
 run('setUILanguage('+JSON.stringify(locale)+');dictionaryQuery='+JSON.stringify(query)+';dictionaryFilter="Все";dictionaryGlossFilter31="all";dictionary()');
 assert.ok(run('dictionaryRows().some(r=>r.i===702)'));
 assert.match(get('results').innerHTML,/gloss-draft/);
 assert.equal(run('practiceGloss(702)'),expected);
 assert.doesNotMatch(run('practiceGloss(1000)'),/\(RU\)$/);
 const labels=run('questionGlosses({choices:["горный перевал","горный хребет","степь","ледник"]})');
 assert.equal(new Set(labels).size,4);
 assert.ok(labels.includes(expected));
}

for (const locale of ['tr','en']){
 run('setUILanguage('+JSON.stringify(locale)+');dictionaryQuery='+JSON.stringify(locale==='tr'?'kitaptan':'from the book')+';dictionaryFilter="Все";dictionary()');
 assert.ok(run('dictionaryRows().some(r=>r.i===302)'));
 assert.match(get('results').innerHTML,/gloss-draft/);
 run('heroes()');
 assert.match(get('hero-results31').innerHTML,/krymshamkhalov-group.webp/);
 assert.match(get('hero-results31').innerHTML,/Public domain/);
 get('hero-search31').value='Магомет-эфенди';run('heroResults31()');
 assert.match(get('hero-count31').textContent,/1/);
 get('hero-search31').value='';run('heroResults31()');
}
for(const locale of ['tr','en']){
 run('setUILanguage('+JSON.stringify(locale)+');dictionaryQuery="";dictionaryFilter="Все";dictionaryGlossFilter31="all";dictionary()');
 assert.match(get('view').innerHTML,/gloss-filter31/);
 run('setGlossFilter31("localized")');assert.equal(run('dictionaryRows().length'),1501);
 run('setGlossFilter31("ru")');assert.equal(run('dictionaryRows().length'),0);assert.match(get('results').innerHTML,/resetDictionaryFilters/);
 run('setGlossFilter31("all")');assert.equal(run('dictionaryRows().length'),1501);
 run('dictionaryQuery='+JSON.stringify(locale==='tr'?'yirmi iki':'twenty-two')+';dictionaryResults()');
 assert.ok(run('dictionaryRows().some(r=>r.i===490)'));
 assert.match(get('results').innerHTML,/gloss-draft/);
 assert.match(run('heritageReadingRound3("history")'),/heritage\/scripts.png/);
 assert.match(run('heritageReadingRound3("culture")'),/vojlok/);
}
// Exercise localized feedback, drafts, resumed mistakes and course results without changing scoring.
for(const [locale,correct,wrong,saved,summary,review] of [
 ['ru','Правильно!','Верный ответ: ','Ответ сохранён.','Ты ответил правильно на 3 из 4 вопросов.','Разбор ошибок'],
 ['tr','Doğru!','Doğru cevap: ','Cevap kaydedildi.','4 sorudan 3 tanesini doğru cevapladın.','Разбор ошибок'],
 ['en','Correct!','Correct answer: ','Answer saved.','You answered 3 of 4 questions correctly.','Разбор ошибок']
]){
 run('setUILanguage('+JSON.stringify(locale)+');delete state.lessonDrafts[0];save();startLesson(0)');
 const initialXp=run('state.xp'),signature=run('lessonSignature(0)');
 if(locale!=='ru')assert.match(get('view').innerHTML,/quiz-draft-notice/);
 const qlabel=run('quizCorrectLabel(quiz.questions[0],quiz.type)');
 run('checkQuiz(quiz.questions[0].choices.findIndex(c=>c!==quiz.questions[0].correct))');
 assert.ok(get('feedback').textContent.startsWith(wrong+qlabel),locale+' wrong feedback');
 assert.ok(get('feedback').textContent.endsWith(saved),locale+' saved feedback');
 assert.equal(run('state.lessonDrafts[0].signature'),signature);
 assert.equal(run('state.lessonDrafts[0].answers.join(\",\")'),'false');
 // Re-enter from the persisted draft (as after a reload).
 run=create();run('startLesson(0)');assert.equal(run('quiz.pos'),1);
 assert.equal(run('quiz.missed.length'),1);assert.equal(run('quiz.missed[0].correct'),run('quizReviewEntry(quiz.questions[0],quiz.type).correct'));
 run('checkQuiz(quiz.questions[1].choices.indexOf(quiz.questions[1].correct))');
 assert.ok(get('feedback').textContent.startsWith(correct));assert.ok(get('feedback').textContent.endsWith(saved));
 run('nextQuiz()');run('finishAnswer(true,quiz.questions[quiz.pos].correct);nextQuiz();checkQuiz(quiz.questions[quiz.pos].choices.indexOf(quiz.questions[quiz.pos].correct));nextQuiz()');
 assert.ok(get('view').innerHTML.includes(summary),locale+' localized result');
 assert.ok(get('view').innerHTML.includes(review));
 assert.equal(run('state.xp'),initialXp+6);assert.equal(run('state.lessonDrafts[0]'),undefined);
}
assert.ok(run('state.xp>=75'));
console.log('PASS: 1501 stable entries, Tulpar search and note in 3 locales, 1501 draft glosses, 264 forward/reverse answers, mistakes and next lesson, backup and daily rotation');

// Editorial round 7: require the review ledger to match the actual live glosses.
const ledger=fs.readFileSync(path.join(__dirname,'../review/international-gloss-review.tsv'),'utf8').trimEnd().split('\n').slice(1).map(l=>l.split('\t'));
assert.equal(ledger.length,1501);
const live=JSON.parse(run('JSON.stringify(data.map((w,i)=>[i,w[0],w[1],...INTERNATIONAL_GLOSSES.get(i)]))'));
for(const [i,row] of ledger.entries()){
 assert.equal(Number(row[0]),i);
 assert.deepEqual(row.slice(1,5),live[i].slice(1), 'review ledger differs at ID '+i);
}
assert.equal(run('lessonLocaleRows.length'),166);
assert.equal(run('grammarLocaleRows.length'),11);
assert.equal(run('grammarQuestionRows.length'),33);
assert.ok(run('lessonLocaleRows.every(r=>r.length===4&&r.every(v=>v.trim()))'));
assert.ok(run('grammarLocaleRows.every(r=>r.length===6&&r.every(v=>v.trim()))'));
assert.ok(run('grammarQuestionRows.every(r=>r.length===4&&r.every(v=>v.trim()))'));
for(const [locale,query,id] of [['tr','mesaj',1006],['en','him',600],['tr','çevirmen',148],['en','be lying',1278]]){
 run('setUILanguage('+JSON.stringify(locale)+');dictionaryQuery='+JSON.stringify(query)+';dictionaryFilter="Все";dictionaryGlossFilter31="all"');
 assert.ok(run('dictionaryRows().some(r=>r.i==='+id+')'),query);
}
run('setUILanguage("en")');assert.match(run('interfaceSettings()'),/dictionary glosses are available in English/);
assert.match(run('interfaceSettings()'),/independent language review/);
run('setUILanguage("tr")');assert.match(run('interfaceSettings()'),/sözlük anlamları Türkçe sunulur/);
console.log('PASS: bilingual ledger matches all 1501 source IDs, 166 lesson rows, 11 grammar modules and 33 questions; revised searches and accurate language coverage');
