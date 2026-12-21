const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict'),path=require('node:path');
const dir=path.join(__dirname,'../app'),source=fs.readFileSync(path.join(dir,'content.js'),'utf8')+'\n'+fs.readFileSync(path.join(dir,'app.js'),'utf8');
let stored=JSON.stringify({xp:75,completed:[0],favorites:[1,2],review:[3],level:'Начинающий',lang:'ru'});
const nodes=new Map(),get=id=>{if(!nodes.has(id))nodes.set(id,{innerHTML:'',textContent:'',disabled:false,value:'',classList:{add(){},toggle(){}},addEventListener(){},showModal(){},close(){},setAttribute(){}});return nodes.get(id)};
let downloads=[],blob;
const ctx=vm.createContext({document:{getElementById:get,querySelectorAll:()=>[],createElement:()=>({click(){downloads.push(this.download)}})},localStorage:{getItem:()=>stored,setItem:(k,v)=>stored=v},location:{hash:'#news'},window:{addEventListener(){},scrollTo(){}},navigator:{},Math,console,Blob:class{constructor(parts){blob=parts.join('')}},URL:{createObjectURL:()=> 'blob:test',revokeObjectURL(){}},setTimeout:()=>{}});
vm.runInContext(source,ctx);const run=s=>vm.runInContext(s,ctx);
assert.match(run('APP_VERSION'),/^3\.1\.\d+$/);assert.equal(run('state.xp'),75);
assert.match(get('view').innerHTML,/Связь и новости/);assert.match(get('view').innerHTML,/Автоматическая отправка разработчику не подключена/);assert.match(get('nav').innerHTML,/#profile/);run("location.hash='#profile';render()");assert.match(get('view').innerHTML,/#news/);run("location.hash='#news';render()");
assert.equal(run("feedbackReport('invalid','test')"),null);assert.equal(run("feedbackReport('Предложение','  ')"),null);assert.equal(run("feedbackReport('Предложение','a'.repeat(1001))"),null);
get('feedback-topic').value='Предложение';get('feedback-text').value='  Улучшить поиск  ';get('feedback-form').onsubmit({preventDefault(){}});
assert.equal(downloads[0],'alan-halk-feedback.json');assert.deepEqual(JSON.parse(blob),{project:'Алан халкъ',version:'3.1.0',category:'Предложение',message:'Улучшить поиск'});assert.match(get('feedback-status').textContent,/не отправлен/);
run('startLesson(1);checkQuiz(quiz.questions[0].choices.indexOf(quiz.questions[0].correct));downloadProgress()');
const backup=JSON.parse(blob);assert.equal(backup.progress.lessonDrafts[1].answers.length,1);ctx.raw=blob;
run('state.lessonDrafts={};let copy=parseProgressBackup(raw);let merged=mergeProgressBackup(copy);');assert.equal(run('merged.lessonDrafts[1].answers.length'),1);assert.equal(run('merged.xp'),75);
assert.equal(run("Object.keys(parseProgressBackup(JSON.stringify({xp:1,completed:[],lessonDrafts:{1:{signature:'bad',answers:[true],updated:1}}})).lessonDrafts).length"),0);
console.log('PASS: news route, feedback validation and file export only, progress and draft portability');

run("location.hash='#news';render()");assert.match(get('view').innerHTML,/https:\/\/t\.me\/AlanHalqapp/);assert.match(get('view').innerHTML,/Новости, обновления, реклама и сотрудничество/);assert.match(get('view').innerHTML,/noopener noreferrer/);console.log('PASS: official public channel link');
