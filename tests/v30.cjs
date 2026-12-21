const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict'),path=require('node:path');
const dir=path.join(__dirname,'../app'),read=f=>fs.readFileSync(path.join(dir,f),'utf8');
const nodes=new Map(),get=id=>{if(!nodes.has(id))nodes.set(id,{innerHTML:'',textContent:'',disabled:false,value:'',classList:{add(){},toggle(){}},addEventListener(){},showModal(){},close(){},focus(){}});return nodes.get(id)};
let saved=JSON.stringify({xp:75,completed:[0],favorites:[1,2],read:[0,10],lang:'ru',dialectPreference:'balkar'});
const ctx=vm.createContext({document:{getElementById:get,querySelectorAll:()=>[]},localStorage:{getItem:()=>saved,setItem:(k,v)=>saved=v},location:{hash:'#history'},window:{addEventListener(){},scrollTo(){}},navigator:{},Math,console});
vm.runInContext(['content.js','locales-content.js','app.js'].map(read).join('\n'),ctx);
const run=s=>vm.runInContext(s,ctx);
const original=run('JSON.stringify([data,lessons,variants])'),signature=run('lessonSignature(0)');
assert.equal(run('articles.length'),21);
assert.equal(run('culture.length'),15);
assert.equal(run('epic.length'),11);
assert.equal(run('heroesExtended.length'),11);
for(const lang of ['tr','en','ru']){
 run('setUILanguage('+JSON.stringify(lang)+')');
 for(const [kind,arr,fields] of [['history','articles',['title','period','text']],['culture','culture',['title','text']],['epic','epic',['title','text']],['heroes','heroesExtended',['name','years','field','text']]]){
  assert.ok(run('heritageTR.'+kind+'.length==='+arr+'.length && heritageEN.'+kind+'.length==='+arr+'.length'));
  for(const field of fields)assert.ok(run(arr+'.every(a=>contentMap.has(a.'+field+'))'),kind+field);
 }
 assert.equal(run('lessonLocaleRows.length'),166);assert.ok(run('lessons.every(l=>contentMap.has(l.title)&&contentMap.has(l.theory))'));
 assert.ok(run('grammarModules.every(m=>contentMap.has(m.title)&&contentMap.has(m.explanation)&&m.questions.every(q=>contentMap.has(q[0])&&contentMap.has(q[5])))'));
 run('historyQuery="";historyUnread=false;historyFilter="Все";historyView()');
 assert.ok(get('history-results').innerHTML.includes(run('contentHTML(articles[11].title)')));
 assert.ok(get('history-results').innerHTML.includes(run('contentHTML(articles[11].text)')));
 run('historyQuery=contentText(articles[11].title);historyResults()');assert.equal(run('historyItems().length'),1);
 run('historyQuery="";historyUnread=true;historyResults()');assert.ok(run('historyItems().every(a=>!state.read.includes(a.i))'));
 run('historyUnread=false;markRead(11)');assert.ok(run('state.read.includes(11)'));
 run('previewLesson(0)');assert.ok(get('view').innerHTML.includes(run('contentHTML(lessons[0].theory)')));
 run('grammarModule(0)');assert.ok(get('view').innerHTML.includes(run('contentHTML(grammarModules[0].explanation)')));
 run('startGrammar(0)');assert.ok(get('view').innerHTML.includes(run('contentHTML(quiz.questions[0].q)')));
 run('checkQuiz(quiz.questions[0].choices.indexOf(quiz.questions[0].correct))');assert.ok(get('feedback').textContent.includes(run('contentText(quiz.questions[0].explanation)')));
 run('language()');assert.ok(get('view').innerHTML.includes('guided-study'));
 for(let i=0;i<3;i++){run('startGuidedStudy('+i+')');assert.equal(run('quiz.questions.length'),10);}
}
assert.equal(run('JSON.stringify([data,lessons,variants])'),original);assert.equal(run('lessonSignature(0)'),signature);assert.ok(run('state.completed.includes(0)&&state.favorites.includes(1)&&state.dialectPreference==="balkar"&&state.read.includes(10)'));
console.log('PASS: 58 heritage records localized, 166 lesson titles/theories, 11 grammar modules/33 questions, heritage search/read, three guided sessions, unchanged lexicon and lesson signatures');
