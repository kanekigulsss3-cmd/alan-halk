const fs=require('fs'),vm=require('vm'),assert=require('node:assert/strict');
const script=fs.readFileSync(require('path').join(__dirname,'../app/app.js'),'utf8').split("function setupAppUpdates(){")[1];
const setup="function setupAppUpdates(){"+script;
function fixture(controller=true,waiting=true){
 const nodes=Object.fromEntries(['update-notice','update-message','update-button'].map(id=>[id,{hidden:true}]));
 let saves=0,reloads=0,messages=[],timers=[],handlers={},workerHandlers={},installHandlers={};
 const worker={postMessage:m=>messages.push(m.type),addEventListener:(name,fn)=>workerHandlers[name]=fn};
 const reg={waiting:waiting?worker:null,installing:null,addEventListener:(name,fn)=>installHandlers[name]=fn};
 const sw={controller:controller?{}:null,addEventListener:(name,fn)=>handlers[name]=fn,register:()=>Promise.resolve(reg)};
 vm.runInNewContext(setup+'\nsetupAppUpdates();',{navigator:{serviceWorker:sw},$:id=>nodes[id],save:()=>saves++,location:{reload:()=>reloads++},setTimeout:fn=>timers.push(fn)});
 return {nodes,sw,reg,worker,handlers,workerHandlers,installHandlers,messages,timers,counts:()=>[saves,reloads]};
}
(async()=>{
 let f=fixture();await Promise.resolve();assert.equal(f.nodes['update-notice'].hidden,false);f.nodes['update-button'].onclick();assert.deepEqual(f.messages,['ACTIVATE_UPDATE']);assert.equal(f.nodes['update-button'].disabled,true);assert.deepEqual(f.counts(),[0,0]);f.handlers.controllerchange();assert.deepEqual(f.counts(),[0,1]);
 f=fixture();await Promise.resolve();f.nodes['update-button'].onclick();f.timers[0]();assert.equal(f.nodes['update-button'].textContent,'Повторить');f.nodes['update-button'].onclick();assert.equal(f.messages.length,2);
 f=fixture(false,false);await Promise.resolve();f.sw.controller={};f.handlers.controllerchange();assert.equal(f.nodes['update-notice'].hidden,true);assert.deepEqual(f.counts(),[0,0]);f.handlers.controllerchange();assert.equal(f.nodes['update-button'].textContent,'Обновить');assert.deepEqual(f.counts(),[0,0]);f.nodes['update-button'].onclick();assert.deepEqual(f.counts(),[0,1]);
 f=fixture(true,false);await Promise.resolve();f.reg.installing=f.worker;f.installHandlers.updatefound();f.reg.waiting=f.worker;f.worker.state='installed';f.workerHandlers.statechange();assert.equal(f.nodes['update-notice'].hidden,false);
 console.log('PASS: update button, no stale progress write, activation, retry, first install, updatefound and other tab activation');
})().catch(err=>{console.error(err);process.exitCode=1});
