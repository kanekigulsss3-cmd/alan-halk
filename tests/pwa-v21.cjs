const assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs'),path=require('node:path');
const dir=path.join(__dirname,'../app'),scope='https://example.test/alan-halk/app/';
function setup(fail=false){
 const handlers={},store=new Map([['alan-halk-v46',new Map()],['other-cache',new Map()]]);let offline=false,skip=0;
 const caches={open:async n=>{if(!store.has(n))store.set(n,new Map());const m=store.get(n);return{put:async(k,v)=>m.set(k,v),match:async k=>m.get(k)}},keys:async()=>[...store.keys()],delete:async n=>store.delete(n)};
 const fetch=async r=>{if(offline)throw Error('offline');const u=typeof r==='string'?r:r.url;const f=new URL(u).pathname.slice('/alan-halk/app/'.length)||'index.html';if(fail&&f==='content.js')return{ok:false,url:u};return{ok:fs.existsSync(path.join(dir,f)),url:u,body:fs.existsSync(path.join(dir,f))?fs.readFileSync(path.join(dir,f)):'',redirected:false}};
 vm.runInNewContext(fs.readFileSync(path.join(dir,'sw.js'),'utf8'),{URL,Request,Promise,caches,fetch,self:{registration:{scope},addEventListener:(k,fn)=>handlers[k]=fn,skipWaiting:()=>{skip++;return Promise.resolve()}}});
 let waiting;const life=(type,data={})=>{handlers[type]({...data,waitUntil:p=>waiting=p});return waiting};
 const response=(u,mode='navigate')=>{let p;handlers.fetch({request:{url:u,mode,method:'GET'},respondWith:x=>p=x});return p};
 return{life,response,store,offline:()=>offline=true,skip:()=>skip}
}
(async()=>{let x=setup();await x.life('install');assert.equal(x.store.get('alan-halk-v47').size,17);assert.ok(x.store.has('alan-halk-v46'));await x.life('message',{data:{type:'ACTIVATE_UPDATE'}});assert.equal(x.skip(),1);await x.life('activate');assert.ok(!x.store.has('alan-halk-v46'));assert.ok(x.store.has('other-cache'));x.offline();assert.match((await x.response(scope+'?ui=tr')).body.toString(),/3.1.0/);assert.match((await x.response(scope+'app.js','same-origin')).body.toString(),/ROOT_MODULES/);assert.equal(x.response('https://example.test/alan-halk/'),undefined);x=setup(true);await assert.rejects(x.life('install'));assert.ok(!x.store.has('alan-halk-v47'));assert.ok(x.store.has('alan-halk-v46'));console.log('PASS: all 17 PWA assets, offline shell and JS, controlled update, failed cache rollback and scope')})().catch(e=>{console.error(e);process.exit(1)});
