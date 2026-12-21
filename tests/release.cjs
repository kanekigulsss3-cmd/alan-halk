const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict'),path=require('node:path');
const dir=path.join(__dirname,'../app'),read=f=>fs.readFileSync(path.join(dir,f),'utf8');
const nodes=new Map();
const get=id=>{if(!nodes.has(id))nodes.set(id,{innerHTML:'',textContent:'',disabled:false,hidden:true,classList:{add(){},toggle(){}},addEventListener(){},showModal(){},close(){},insertAdjacentHTML(){}});return nodes.get(id)};
let stored='',fail=false;
const ctx=vm.createContext({document:{getElementById:get,querySelectorAll:()=>[]},localStorage:{getItem:()=>stored,setItem:(k,v)=>{if(fail)throw Error('blocked');stored=v}},location:{hash:'#home'},window:{addEventListener(){},scrollTo(){}},navigator:{},Math,console});
vm.runInContext(read('content.js')+'\n'+read('app.js'),ctx);
const run=s=>vm.runInContext(s,ctx);
const file=x=>({size:100,text:()=>Promise.resolve(JSON.stringify({format:'alan-halk-progress',version:1,progress:{xp:x,completed:[0],favorites:[1]}}))});
(async()=>{
 assert.ok(run("$('view').innerHTML.includes('Курс карачаево-балкарского языка')"),'new user CTA');
 fail=true;run('save()');assert.equal(get('storage-notice').hidden,false);fail=false;run('save()');assert.equal(get('storage-notice').hidden,true);
 run('backupView()');let resolveSlow;ctx.slow={size:100,text:()=>new Promise(r=>resolveSlow=r)};const old=run('readBackup(slow)');ctx.fast=file(27);await run('readBackup(fast)');resolveSlow(JSON.stringify({xp:99,completed:[0]}));await old;assert.equal(run('pendingBackup.xp'),27);assert.equal(get('apply-backup').disabled,false);
 run('applyBackup()');assert.equal(run('state.xp'),27);assert.ok(run('state.completed.includes(0)&&state.favorites.includes(1)'));
 run('backupView()');ctx.invalid={size:10,text:()=>Promise.resolve('{oops')};await run('readBackup(invalid)');assert.equal(get('apply-backup').disabled,true);assert.match(get('backup-summary').textContent,/Не удалось/);
 run('backupView()');ctx.slow={size:100,text:()=>new Promise(r=>resolveSlow=r)};let pending=run('readBackup(slow)');run('backupView()');resolveSlow(JSON.stringify({xp:99,completed:[0]}));await pending;assert.equal(run('pendingBackup'),null);
 // Manifest: referenced icons and all precached assets exist; actual PNG dimensions match.
 const manifest=JSON.parse(read('manifest.json'));for(const icon of manifest.icons){const png=fs.readFileSync(path.join(dir,icon.src));assert.equal(icon.sizes,png.readUInt32BE(16)+'x'+png.readUInt32BE(20))}
 assert.equal(manifest.display,'standalone');assert.match(read('index.html'),/rel="manifest"/);
 const handlers={},cache=new Map(),scope='https://example.test/';let missing='',networkCalls=0,skips=0,deleted=[];
 const fakeCaches={open:async()=>({put:async(k,v)=>cache.set(k,v),match:async(k)=>cache.get(k)}),delete:async(k)=>{deleted.push(k);cache.clear()},keys:async()=>['alan-halk-old','other-cache']};
 const fakeFetch=async request=>{networkCalls++;const url=request.url;return {ok:!url.endsWith(missing||'NONEXISTING'),redirected:false,url}};
 vm.runInNewContext(read('sw.js'),{self:{registration:{scope},addEventListener:(k,fn)=>handlers[k]=fn,skipWaiting:()=>{skips++;return Promise.resolve()}},URL,Request,caches:fakeCaches,fetch:fakeFetch,Set,Promise,Error});
 let work;handlers.install({waitUntil:p=>work=p});await work;assert.equal(cache.size,16);for(const url of cache.keys()){const filename=new URL(url).pathname.slice(1)||'index.html';assert.ok(fs.existsSync(path.join(dir,filename)),filename)}
 networkCalls=0;handlers.fetch({request:{url:scope,method:'GET',mode:'navigate'},respondWith:p=>work=p});assert.equal((await work).url,scope+'index.html');assert.equal(networkCalls,0);
 handlers.message({data:{type:'ACTIVATE_UPDATE'},waitUntil:p=>work=p});await work;assert.equal(skips,1);
 missing='content.js';handlers.install({waitUntil:p=>work=p});await assert.rejects(work);assert.equal(cache.size,0);assert.ok(deleted.some(k=>k.startsWith('alan-halk-')));
 console.log('PASS: first launch, unavailable storage, backup race and import, icon dimensions, offline shell, update activation and incomplete-cache rejection');
})().catch(err=>{console.error(err);process.exitCode=1});
