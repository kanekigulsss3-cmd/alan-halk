/* Optional local reference dictionaries. No network, no changes to learning data. */
'use strict';
const AlanLocalLexicon = (() => {
 const MAX_BYTES=32*1024*1024, MAX_ROWS=100000;
 const fileName=d=>d===1?'ru-kb.json':'kb-ru.json';
 const key=(value,d)=>{
  const k=String(value).normalize('NFC').replace(/[«»“”"]/g,'').trim().replace(/[,;:.!?…]+$/u,'').trim().toLowerCase().replace(/\s+/gu,' ');
  return d===1?k.replace(/ё/g,'е'):k;
 };
 function makeIndex(payload,d){
  if(!payload||!Array.isArray(payload.data)||!payload.data.length||payload.data.length>MAX_ROWS)throw Error('invalid dictionary');
  const rows=[],index=new Map();
  for(const entry of payload.data){
   if(!entry||typeof entry.word!=='string'||typeof entry.translate!=='string'||!entry.word.trim()||!entry.translate.trim()||entry.word.length>500||entry.translate.length>65536)throw Error('invalid article');
   const k=key(entry.word,d);if(!k)throw Error('empty heading');
   const row={word:entry.word,translate:entry.translate};rows.push(row);
   if(!index.has(k))index.set(k,[]);index.get(k).push(row);
  }
  const keys=[...index.keys()].sort();
  function lowerBound(q){let a=0,b=keys.length;while(a<b){const m=(a+b)>>>1;if(keys[m]<q)a=m+1;else b=m}return a}
  return {rows,count:rows.length,lookup(q){return (index.get(key(q,d))||[]).slice(0,8)},suggest(q,limit=6){const k=key(q,d);if(!k)return [];const out=[];for(let i=lowerBound(k);i<keys.length&&keys[i].startsWith(k)&&out.length<limit;i++)out.push(index.get(keys[i])[0].word);return out}};
 }
 // Only the two harmless presentation tags used by the source files may be rendered.
 // All other text, including attributes, links and entities, is escaped.
 function articleHTML(value){
  const escape=text=>text.replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const stack=[];let html='';
  for(const part of String(value).split(/(<\/?[bi]>)/gi)){
   if(!/^<\/?[bi]>$/i.test(part)){html+=escape(part);continue}
   const tag=part.toLowerCase().replace(/[<>/]/g,'');
   if(part[1]!=='/'){stack.push(tag);html+='<'+tag+'>'}
   else if(stack.includes(tag)){while(stack.length){const last=stack.pop();html+='</'+last+'>';if(last===tag)break}}
  }
  while(stack.length)html+='</'+stack.pop()+'>';return html;
 }
 function createStore(name,idb){
  let dbPromise;
  function open(){
   if(!idb)return Promise.reject(Error('storage unavailable'));
   if(!dbPromise)dbPromise=new Promise((resolve,reject)=>{
    const request=idb.open(name,1);
    request.onupgradeneeded=()=>{if(!request.result.objectStoreNames.contains('directions'))request.result.createObjectStore('directions')};
    request.onsuccess=()=>{const db=request.result;db.onversionchange=()=>{db.close();dbPromise=null};resolve(db)};
    request.onerror=()=>reject(request.error||Error('storage unavailable'));
    request.onblocked=()=>reject(Error('storage blocked'));
   }).catch(err=>{dbPromise=null;throw err});
   return dbPromise;
  }
  async function transaction(mode,d,action){
   const db=await open();return new Promise((resolve,reject)=>{
    const tx=db.transaction('directions',mode),store=tx.objectStore('directions'),request=action(store,d);
    tx.oncomplete=()=>resolve(request.result);tx.onabort=tx.onerror=()=>reject(tx.error||request.error||Error('storage failed'));
   });
  }
  return {get:d=>transaction('readonly',d,(s,k)=>s.get(k)),put:(d,rows)=>transaction('readwrite',d,(s,k)=>s.put(rows,k)),remove:d=>transaction('readwrite',d,(s,k)=>s.delete(k))};
 }
 function createSession(name,idb){
  const store=createStore(name,idb),slots=[{status:'idle',index:null},{status:'idle',index:null}];
  function slot(d){return slots[d===1?1:0]}
  async function ensure(d){
   const s=slot(d);if(s.promise)return s.promise;if(s.status!=='idle')return s;
   s.status='loading';s.promise=(async()=>{try{const rows=await store.get(d);s.index=rows?makeIndex({data:rows},d):null;s.status=s.index?'ready':'empty'}catch{s.status='unavailable'}finally{s.promise=null}return s})();return s.promise;
  }
  async function importFile(d,file){
   const s=slot(d);await ensure(d);if(s.busy)throw Error('busy');s.busy=true;
   try{
    if(!file||file.name.toLowerCase()!==fileName(d)||!Number.isFinite(file.size)||file.size<=0||file.size>MAX_BYTES)throw Error('wrong file');
    const index=makeIndex(JSON.parse(await file.text()),d);
    // Build and validate first; invalid imports never replace a usable dictionary.
    try{await store.put(d,index.rows);s.status='ready'}catch{s.status='session'}
    s.index=index;return s;
   }finally{s.busy=false}
  }
  async function remove(d){
   const s=slot(d);await ensure(d);if(s.busy)throw Error('busy');s.busy=true;
   try{if(s.status==='ready'||s.status==='session'){
     try{await store.remove(d)}catch(e){if(s.status==='ready'||idb)throw e}
    }s.index=null;s.status='empty';return s;
   }finally{s.busy=false}
  }
  return {ensure,importFile,remove,slot,lookup:(q,d)=>slot(d).index?.lookup(q)||[],suggest:(q,d)=>slot(d).index?.suggest(q)||[]};
 }
 return {fileName,key,makeIndex,articleHTML,createSession};
})();
if(typeof module!=='undefined'&&module.exports)module.exports=AlanLocalLexicon;
