const fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const dir=path.join(__dirname,'../app'),source=fs.readFileSync(path.join(dir,'content.js'),'utf8')+'\n'+fs.readFileSync(path.join(dir,'app.js'),'utf8');
const nodes=new Map(),get=id=>{if(!nodes.has(id))nodes.set(id,{innerHTML:'',textContent:'',disabled:false,value:'',classList:{add(){},toggle(){}},addEventListener(){}});return nodes.get(id)};
const ctx=vm.createContext({document:{getElementById:get,querySelectorAll:()=>[]},localStorage:{getItem:()=>null,setItem(){}},location:{hash:'#home'},window:{addEventListener(){},scrollTo(){}},navigator:{},Math,console});vm.runInContext(source,ctx);vm.runInContext(`
function assert(x,msg){if(!x)throw Error(msg)}
assert(data.length===1501&&data.every(w=>w.length===2&&w.every(x=>x.trim()&&x===x.trim())),'all dictionary rows well formed');
assert(data.slice(0,1500).every((w,i)=>lessons.some(l=>l.words.includes(i))),'all entries have lessons');
assert(allMeanings('кёк').includes('небо')&&allMeanings('кёк').includes('синий'),'homonym meanings');
assert(allMeanings('къара').includes('чёрный')&&allMeanings('къара').includes('посмотри'),'second homonym');
assert(translateWord('ребенок',1).includes('бала')&&translateWord('ребёнок',1).includes('бала'),'Russian ё lookup');
assert(!translateWord('кел',0).includes('озеро'),'distinct native spelling');
dictionaryFilter='Все';dictionaryQuery='ребенок';assert(dictionaryRows().some(r=>r.w[0]==='бала'),'Russian ё dictionary search');
assert(!pairCompatible(data.findIndex(x=>x[0]==='кёк'&&x[1]==='небо'),data.findIndex(x=>x[0]==='кёк'&&x[1]==='синий')),'homonyms excluded from pairs');
let count=0;for(let i=0;i<data.length;i++){for(let q of makeQuestions([i,i,i])){assert(q.choices.length===4,'not enough options '+i);const valid=new Set(q.allowed.flatMap(a=>[...answerKeys(a,q.reverse)]));let good=q.choices.filter(c=>overlap(answerKeys(c,q.reverse),valid));assert(good.length===1&&good[0]===q.correct,'ambiguous accepted choices '+i);for(let a=0;a<4;a++)for(let b=a+1;b<4;b++)assert(!overlap(answerKeys(q.choices[a],q.reverse),answerKeys(q.choices[b],q.reverse)),'equivalent choices '+i);count++}}
for(let r=0;r<80;r++){startPairs();assert(pairs.left.length===5,'five pairs');for(let i=0;i<5;i++)for(let j=i+1;j<5;j++)assert(pairCompatible(pairs.left[i],pairs.left[j]),'ambiguous matching');startWord();assert(game.forms.includes(game.word),'letter answer exists')}
console.log('PASS:',count,'generated questions across 1501 entries, 80 matching games, 80 word games, native spelling and Russian ё');
`,ctx)
