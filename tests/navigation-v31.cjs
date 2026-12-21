const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict'),path=require('node:path');
const dir=path.join(__dirname,'../app'),read=f=>fs.readFileSync(path.join(dir,f),'utf8');
const nodes=new Map(),get=id=>{if(!nodes.has(id))nodes.set(id,{innerHTML:'',textContent:'',disabled:false,value:'',classList:{add(){},toggle(){}},addEventListener(){},showModal(){},close(){},focus(){}});return nodes.get(id)};
let saved=JSON.stringify({xp:75,completed:[0,6],favorites:[1,1499],review:[31],lang:'ru',dialectPreference:'balkar',rootsCompleted:[0,2],read:[0,20]});let writes=0;
const ctx=vm.createContext({document:{getElementById:get,querySelectorAll:()=>[]},localStorage:{getItem:k=>k==='alan-progress'?saved:null,setItem:(k,v)=>{if(k==='alan-progress')saved=v;writes++}},location:{hash:'#home'},window:{addEventListener(){},scrollTo(){}},navigator:{},Math,console});
vm.runInContext(['content.js','locales-content.js','app.js'].map(read).join('\n'),ctx);
const run=s=>vm.runInContext(s,ctx),links=h=>Array.from(h.matchAll(/href="#([^"]+)"/g),m=>m[1]),visit=r=>{run('location.hash='+JSON.stringify('#'+r)+';render()');return get('view').innerHTML};
const top=['language','dictionary','games','heritage','profile'];
const routes={language:['roots','plan','daily','review','trainer','phrases','practice15'],dictionary:['translator','sets'],heritage:['history','culture','heroes','epic','roots'],profile:['progress','install','news','about']};
for(const [locale,labels] of [['ru',['Курс','Словарь','Игры','Наследие','Профиль']],['tr',['Kurs','Sözlük','Oyunlar','Miras','Profil']],['en',['Course','Dictionary','Games','Heritage','Profile']]]){
 run('setUILanguage('+JSON.stringify(locale)+')');
 const before=saved,writesBefore=writes,html=visit('home');
 assert.deepEqual(links(html),top);assert.equal((html.match(/class="primary home31-course"/g)||[]).length,1);assert.equal((html.match(/class="card tile"/g)||[]).length,4);
 for(const nav of ['nav','bottom']){const markup=get(nav).innerHTML;assert.deepEqual(links(markup),top);for(const label of labels)assert.ok(markup.includes('>'+label+'<'),locale+' '+label)}
 for(const [parent,children] of Object.entries(routes)){
  const content=visit(parent);
  for(const child of children){assert.ok(links(content).includes(child),parent+' -> '+child);assert.ok(visit(child).length>100,child+' reachable');if(child!=='roots'||parent==='language')assert.ok(get('nav').innerHTML.includes('navlink active'),child+' active section')}
 }
 for(const r of ['games','more','roots/10'])assert.ok(visit(r).length>100);
 assert.equal(saved,before,'navigation must not mutate progress');assert.equal(writes,writesBefore,'navigation must not save');
}
assert.ok(run('state.xp===75&&state.favorites.includes(1499)&&state.completed.includes(6)&&state.dialectPreference==="balkar"&&state.rootsCompleted.includes(2)'));
assert.match(read('index.html'),/class="mobilebrand" href="#home"/);assert.match(read('index.html'),/rel="canonical" href="https:\/\/kanekigulsss3-cmd.github.io\/alan-halk\/app\//);
console.log('PASS: five-section home and navigation, RU/TR/EN labels, all nested links, legacy routes, no navigation writes, progress and SEO');
