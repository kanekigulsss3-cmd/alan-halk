const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict'),path=require('node:path'),crypto=require('node:crypto');
const dir=path.join(__dirname,'../app'),read=f=>fs.readFileSync(path.join(dir,f),'utf8');
const make=(store=new Map(),initialHash='#roots')=>{
 const nodes=new Map(),get=id=>{if(!nodes.has(id))nodes.set(id,{innerHTML:'',textContent:'',disabled:false,value:'',classList:{add(){},toggle(){}},addEventListener(){},showModal(){},close(){},focus(){}});return nodes.get(id)};
 const ctx=vm.createContext({document:{getElementById:get,querySelectorAll:()=>[]},localStorage:{getItem:k=>store.get(k)??null,setItem:(k,v)=>store.set(k,v),removeItem:k=>store.delete(k)},location:{hash:initialHash},window:{addEventListener(){},scrollTo(){}},navigator:{},Math,console});
 vm.runInContext(['content.js','locales-content.js','app.js'].map(read).join('\n'),ctx);
 return {get,store,run:s=>vm.runInContext(s,ctx)};
};
const legacy={xp:75,completed:[0,6],favorites:[1,1499],review:[31],lang:'ru',dialectPreference:'balkar',rootsCompleted:[0,2],read:[0,20]};
const storage=new Map([['alan-progress',JSON.stringify(legacy)]]);
const a=make(storage),b=make(storage);
a.run('state.xp=90;save()');assert.equal(JSON.parse(storage.get('alan-progress')).xp,90);
assert.equal(JSON.parse(storage.get('alan-progress-last-good-v31')).xp,75);
b.run('state.xp=80;save()');assert.equal(b.run('progressConflict'),true);assert.equal(JSON.parse(storage.get('alan-progress')).xp,90);
storage.set('alan-progress','corrupted');const recovered=make(storage);
assert.equal(recovered.run('progressRecovered'),true);assert.equal(recovered.run('state.xp'),75);
assert.equal(recovered.run('state.favorites[1]'),1499);recovered.run('save()');assert.equal(JSON.parse(storage.get('alan-progress')).xp,75);
const c=make();
const hashes=Object.fromEntries(['data','lessons','articles','culture','epic','heroesExtended','legacyVariants'].map(k=>[k,crypto.createHash('sha256').update(c.run('JSON.stringify('+(k==='data'?'legacyData':k)+')')).digest('hex')]));
const lock=JSON.parse(fs.readFileSync(path.join(__dirname,'../review/v30-content-lock.json'),'utf8'));
assert.deepEqual(hashes,lock,'Existing content/index order changed; requires a deliberate data migration');
// The only allowed dictionary changes are the four explicitly reviewed IDs.
const oldData=JSON.parse(c.run('JSON.stringify(legacyData)'));
const expectedData=oldData.map(w=>[...w]);
expectedData[9]=['иги','хороший'];
expectedData[15]=['китаб','книга'];
expectedData[100]=['агъач','дерево / древесина / деревянный предмет'];
expectedData[700]=['чегет','лес / горный лес'];
expectedData.push(['тулпар','храбрый человек / сильный человек / крепкий человек / силач']);
assert.deepEqual(JSON.parse(c.run('JSON.stringify(data)')),expectedData);
assert.deepEqual(expectedData[274],['терек','дерево']);
assert.deepEqual(JSON.parse(c.run('JSON.stringify(lessons.map((_,i)=>lessonSignature(i)))')),
 JSON.parse(fs.readFileSync(path.join(__dirname,'../review/v30-draft-signatures.json'),'utf8')));
assert.ok(c.run('translateWord("лес",1).includes("чегет")&&!translateWord("лес",1).includes("агъач")'));
assert.ok(c.run('translateWord("дерево",1).includes("терек")&&translateWord("дерево",1).includes("агъач")'));
assert.ok(c.run('translateWord("древесина",1).includes("агъач")'));
const reviewed=fs.readFileSync(path.join(__dirname,'../review/first-150.tsv'),'utf8').trimEnd().split('\n').slice(1).map(row=>row.split('\t'));
assert.equal(reviewed.length,150);
for(const [id,,,,,,status,word,meaning] of reviewed){
 assert.match(status,/подтверждено пользователем/i);
 assert.deepEqual([word,meaning],expectedData[Number(id)]);
}
assert.equal(c.run('ROOT_MODULES.length'),11);
for(const locale of ['ru','tr','en']){
 c.run('setUILanguage('+JSON.stringify(locale)+')');
 for(let i=0;i<11;i++){
  c.run('location.hash="#roots/'+i+'";rootsView();startRootsQuiz('+i+')');
  assert.equal(c.run('rootSession.questions.length'),4);
  assert.equal(c.run('new Set(ROOT_MODULES['+i+'].ids.map(rootGloss)).size'),4);
  c.run('for(let j=0;j<4;j++){answerRoots(rootSession.questions[j]);nextRootsQuestion()}');
  assert.ok(c.run('state.rootsCompleted.includes('+i+')'));
 }
}
assert.equal(c.run('state.rootsCompleted.length'),11);
c.run('setUILanguage("en");startRootsQuiz(10,true)');assert.ok(c.get('view').innerHTML.includes('Choose the word in Karachay-Balkar'));assert.ok(c.run('rootSession.reverse'));c.run('for(let j=0;j<4;j++){answerRoots(rootSession.questions[j]);nextRootsQuestion()}');
for(const [query,id] of [['mountain',1],['dağ',1],['bread',13],['ekmek',13]]){c.run('dictionaryQuery='+JSON.stringify(query)+';dictionaryFilter="Все"');assert.ok(c.run('dictionaryRows().some(x=>x.i==='+id+')'))}
for(const [word,alias] of [['джол','зол'],['юч','юц'],['джаз','жаз'],['ачы','ацы'],['иги','ахшы'],['китаб','китап']])for(const mode of ['both','karachay','balkar']){
 c.run('state.dialectPreference='+JSON.stringify(mode));
 assert.ok(c.run('isTypedAnswerCorrect({correct:'+JSON.stringify(word)+',allowed:forms('+JSON.stringify(word)+')},'+JSON.stringify(alias)+')'));
}
console.log('PASS: 11 modules × 3 locales, 132 answers; 4 bilingual search cases; 18 variant cases; 150 editorial records, all 166 draft signatures; content lock, checkpoint and concurrency protection');
