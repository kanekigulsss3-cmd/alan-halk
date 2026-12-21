const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict'),path=require('node:path');
const dir=path.join(__dirname,'../app'),read=f=>fs.readFileSync(path.join(dir,f),'utf8');
const nodes=new Map(),get=id=>{if(!nodes.has(id))nodes.set(id,{innerHTML:'',textContent:'',disabled:false,value:'',classList:{add(){},toggle(){}},addEventListener(){},showModal(){},close(){},focus(){}});return nodes.get(id)};
let stored=JSON.stringify({xp:75,completed:[0],favorites:[1,2],level:'Начинающий',lang:'ru',dialectPreference:'balkar'});
function setup(){let ctx=vm.createContext({document:{getElementById:get,querySelectorAll:()=>[]},localStorage:{getItem:()=>stored,setItem:(k,v)=>stored=v},location:{hash:'#roots'},window:{addEventListener(){},scrollTo(){}},navigator:{},Math,console});vm.runInContext(read('content.js')+'\n'+read('app.js'),ctx);return s=>vm.runInContext(s,ctx)}
let run=setup();const original=run('JSON.stringify([data,lessons,variants])'),signature=run('lessonSignature(0)');
assert.equal(run('data.length'),1501);assert.equal(run('lessons.length'),166);assert.equal(run('state.rootsCompleted.length'),0);
for(const [locale,first] of [['tr','İlk kelimeler'],['en','First words'],['ru','Первые слова']]){
 run('setUILanguage('+JSON.stringify(locale)+');rootsView()');assert.ok(get('view').innerHTML.includes(first));assert.equal((get('view').innerHTML.match(/class="root-module"/g)||[]).length,11);
 run('location.hash="#roots/0";rootsView();startRootsQuiz(0)');assert.equal(run('rootSession.questions.length'),4);
 run('answerRoots(rootSession.questions[0]);answerRoots(rootSession.questions[0])');assert.equal(run('rootSession.correct'),1);run('nextRootsQuestion();for(let j=1;j<4;j++){answerRoots(rootSession.questions[j]);nextRootsQuestion()}');
 assert.equal(run('state.rootsCompleted.length'),1);assert.equal(run('state.xp'),75);
 run('location.hash="#roots";rootsView()')
}
run('startRootsQuiz(1);answerRoots(ROOT_MODULES[1].ids.find(i=>i!==rootSession.questions[0]));nextRootsQuestion();for(let j=1;j<4;j++){answerRoots(rootSession.questions[j]);nextRootsQuestion()}');
assert.equal(run('state.rootsCompleted.length'),1);assert.ok(get('view').innerHTML.includes('3 / 4'));
run('startRootsQuiz(2);for(let j=0;j<4;j++){answerRoots(rootSession.questions[j]);nextRootsQuestion()}');
assert.equal(run('state.rootsCompleted.length'),2);
run=setup();assert.equal(run('state.rootsCompleted.length'),2);assert.equal(run('state.dialectPreference'),'balkar');assert.equal(run('state.xp'),75);assert.equal(run('lessonSignature(0)'),signature);assert.equal(run('JSON.stringify([data,lessons,variants])'),original);
assert.equal(run('parseProgressBackup(JSON.stringify({xp:75,completed:[0],rootsCompleted:[0,1,1,99,"2"]})).rootsCompleted.join(",")'),'0,1');
assert.equal(run('mergeProgressBackup(parseProgressBackup(JSON.stringify({xp:75,completed:[0],rootsCompleted:[1]}))).rootsCompleted.length'),3);
assert.equal(run('parseProgressBackup(JSON.stringify({xp:75,completed:[0]})).rootsCompleted.length'),0);
console.log('PASS: 11 localized starter modules (legacy module checks), wrong answer, duplicate guard, persistence, backup merging, unchanged original data and progress');
