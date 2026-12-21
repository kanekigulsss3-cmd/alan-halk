const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const engine=require('../app/local-lexicon.js');
const fake=(name,data)=>{const raw=JSON.stringify({data});return {name,size:Buffer.byteLength(raw),text:async()=>raw}};
(async()=>{
 const synthetic=[{word:'ПРОБА',translate:'<b>example</b>\n<i>label</i>'},{word:'съёмка',translate:'test'},{word:'проба',translate:'variant'}];
 const index=engine.makeIndex({data:synthetic},1);
 assert.equal(index.count,3);assert.equal(index.lookup('  Проба! ').length,2);assert.equal(index.lookup('съемка').length,1);assert.deepEqual(index.suggest('проб'),['ПРОБА']);
 assert.equal(engine.makeIndex({data:[{word:'кёл',translate:'a'},{word:'кел',translate:'b'}]},0).lookup('кёл')[0].translate,'a');
 assert.throws(()=>engine.makeIndex({data:[{word:'',translate:'a'}]},0));assert.throws(()=>engine.makeIndex({data:[{word:'a',translate:1}]},1));
 const unsafe=engine.articleHTML('<b>test</b><img src=x onerror=alert(1)><script>alert(1)</script><i>label');
 assert.ok(!unsafe.includes('<img')&&!unsafe.includes('<script'));assert.match(unsafe,/&lt;img/);assert.match(unsafe,/<b>test<\/b>/);
 const session=engine.createSession('test',null);await session.ensure(0);assert.equal(session.slot(0).status,'unavailable');
 await session.importFile(1,fake('ru-kb.json',synthetic));assert.equal(session.slot(1).status,'session');assert.equal(session.lookup('проба',1).length,2);
 await assert.rejects(session.importFile(1,fake('kb-ru.json',synthetic)));await assert.rejects(session.importFile(1,fake('ru-kb.json',[{word:'x'}])));assert.equal(session.lookup('проба',1).length,2);
 await session.importFile(0,fake('kb-ru.json',[{word:'пример',translate:'sample'}]));assert.equal(session.lookup('пример',0).length,1);assert.equal(session.lookup('пример',1).length,0);
 await session.remove(1);assert.equal(session.slot(1).index,null);assert.equal(session.slot(0).index.count,1);
 // The real source files are optional and must remain outside the repo. CI only uses synthetic fixtures.
 const vm=require('node:vm'),nodes=new Map(),progress=new Map([['alan-progress',JSON.stringify({xp:75,completed:[0],favorites:[1499],lang:'ru'})]]);
 const node=id=>{if(!nodes.has(id))nodes.set(id,{innerHTML:'',textContent:'',disabled:false,value:'',classList:{add(){},toggle(){}},addEventListener(){},showModal(){},close(){}});return nodes.get(id)};
 const ctx=vm.createContext({document:{getElementById:node,querySelectorAll:()=>[]},localStorage:{getItem:k=>progress.get(k)??null,setItem:(k,v)=>progress.set(k,v)},location:{hash:'#translator'},window:{addEventListener(){},scrollTo(){}},navigator:{},Math,console});
 const run=source=>vm.runInContext(source,ctx);run(['content.js','locales-content.js','local-lexicon.js','app.js'].map(x=>fs.readFileSync(path.join(__dirname,'../app',x),'utf8')).join('\n'));
 const original=progress.get('alan-progress'),before=run('JSON.stringify([data,lessons,variants])');
 await run('localLexicon.ensure(0)');ctx.file=fake('kb-ru.json',[{word:'тестоваяформа',translate:'<b>example</b>'}]);await run('importLocalLexicon(file)');node('query').value='тестоваяформа';run('doTranslate()');assert.match(node('answer').innerHTML,/local-lexicon-article/);
 run('translationDir=1;translator()');await run('localLexicon.ensure(1)');ctx.file=fake('ru-kb.json',[{word:'дерево',translate:'local example'},{word:'тестоваяформа',translate:'second direction'}]);await run('importLocalLexicon(file)');node('query').value='дерево';run('doTranslate()');assert.ok(node('answer').innerHTML.indexOf('dictrow')<node('answer').innerHTML.indexOf('local-lexicon-article'));assert.ok(node('answer').innerHTML.includes('терек')&&node('answer').innerHTML.includes('local example'));
 node('query').value='тестоваяформа неизвестнослово';run('doTranslate()');assert.match(node('answer').innerHTML,/second direction/);assert.match(node('answer').innerHTML,/Нет в словаре/);
 node('query').value='тестоваяф';run('doTranslate()');assert.match(node('answer').innerHTML,/тестоваяформа/);
 await run('removeLocalLexicon()');assert.equal(run('localLexicon.slot(1).index'),null);assert.equal(run('localLexicon.slot(0).index.count'),1);assert.equal(progress.get('alan-progress'),original);assert.equal(run('JSON.stringify([data,lessons,variants])'),before);
 const actual=[process.env.ALAN_KB_RU_LOCAL,process.env.ALAN_RU_KB_LOCAL];
 if(actual.some(Boolean)){
  assert.ok(actual.every(Boolean),'provide both private source files');
  for(const [d,filename,count] of [[0,actual[0],28345],[1,actual[1],32098]]){
   const start=performance.now(),raw=fs.readFileSync(filename,'utf8'),file={name:engine.fileName(d),size:Buffer.byteLength(raw),text:async()=>raw};
   await session.importFile(d,file);const idx=session.slot(d).index;assert.equal(idx.count,count);
   for(let i=0;i<idx.rows.length;i+=Math.max(1,Math.floor(count/1000))){const row=idx.rows[i];assert.ok(idx.lookup(row.word).some(r=>r.word===row.word));assert.ok(idx.suggest(row.word.slice(0,2)).length)}
   console.log(`PASS private source direction ${d}: ${count} entries; parse/index/spot checks ${Math.round(performance.now()-start)} ms`);
  }
  assert.equal(session.slot(0).index.count+session.slot(1).index.count,60443);
 }
 function check(dir){for(const x of fs.readdirSync(dir,{withFileTypes:true})){if(x.isDirectory())check(path.join(dir,x.name));else assert.ok(!['ru-kb.json','kb-ru.json'].includes(x.name),'private source must not be in app assets')}}
 check(path.join(__dirname,'../app'));
 console.log('PASS local lexicon: schema, exact/prefix lookup, direction separation, safe rendering, atomic validation, session fallback, remove; no source files in app');
})().catch(err=>{console.error(err);process.exit(1)});
