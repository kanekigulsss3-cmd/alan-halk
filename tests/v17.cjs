const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict'),path=require('node:path');
const dir=path.join(__dirname,'../app'),read=f=>fs.readFileSync(path.join(dir,f),'utf8');
const nodes=new Map(),get=id=>{if(!nodes.has(id))nodes.set(id,{innerHTML:'',textContent:'',disabled:false,value:'',classList:{add(){},toggle(){}},addEventListener(){},showModal(){},close(){},focus(){}});return nodes.get(id)};
let stored=JSON.stringify({xp:75,completed:[0],favorites:[1,2],level:'Начинающий',lang:'ru'});
function setup(){let ctx=vm.createContext({document:{getElementById:get,querySelectorAll:()=>[]},localStorage:{getItem:()=>stored,setItem:(k,v)=>stored=v},location:{hash:'#language'},window:{addEventListener(){},scrollTo(){}},navigator:{},Math,console});vm.runInContext(read('content.js')+'\n'+read('app.js'),ctx);return s=>vm.runInContext(s,ctx)}
let run=setup();assert.equal(run('state.dialectPreference'),'both');assert.equal(run('state.xp'),75);
assert.match(run('dialectSettings()'),/Выбор языка[\s\S]*Карачаево-балкарский[\s\S]*Предпочтительный диалект/);assert.match(run('dialectSettings()'),/Оба диалекта/);
const dataBefore=run('JSON.stringify([data,lessons,variants])'),signature=run('lessonSignature(0)');
for(const mode of ['both','karachay','balkar']){
 run("setDialectPreference('"+mode+"');practiceDialectVariants()");
 assert.equal(run('quiz.questions.length'),17);
 assert.ok(run('quiz.questions.every(q=>forms(q.correct).every(a=>isTypedAnswerCorrect(q,a.toUpperCase()+"!"))&&!isTypedAnswerCorrect(q,"неизвестное слово"))'));
 assert.ok(run('quiz.questions.every(q=>q.typed&&q.reverse)'));
}
assert.match(run('formText("джангур")'),/^жауун/);assert.match(run('translateWord("дождь",1)[0]'),/^жауун$/);
assert.equal(run('lessonSignature(0)'),signature);assert.equal(run('JSON.stringify([data,lessons,variants])'),dataBefore);
assert.equal(run('state.xp'),75);run=setup();assert.equal(run('state.dialectPreference'),'balkar');
run('practiceDialectVariants();quiz.questions.sort((a,b)=>a.correct==="джангур"?-1:b.correct==="джангур"?1:0);quizView()');get('answer').value='  ЖАУУН! ';run('checkTyped()');assert.equal(run('quiz.correct'),1);assert.match(get('dialect-answer-detail').innerHTML,/жауун/);
run('nextQuiz()');get('answer').value='неизвестное слово';run('checkTyped();reportQuizVariant()');assert.match(get('modalbody').innerHTML,/неизвестное слово/);assert.equal(run('state.corrections.length'),0);
get('variant17-value').value='неизвестное слово';get('variant17-dialect').value='Балкарский';get('variant17-form').onsubmit({preventDefault(){}});assert.equal(run('state.corrections.length'),1);assert.equal(run('quiz.correct'),1);assert.equal(run('JSON.stringify([data,lessons,variants])'),dataBefore);
assert.ok(run('state.completed.includes(0)&&state.favorites.includes(1)'));
console.log('PASS: all 17 variant groups in three preference modes; exact grading, local report, preserved drafts, progress and data, persisted setting');
