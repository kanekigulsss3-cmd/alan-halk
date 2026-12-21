const {spawnSync}=require('node:child_process'),path=require('node:path');
const tests=['v11','v12','v13','v14','v15','v16','v17','v20','v21','v30','functional','content-quality','resume','updates','release','pwa-v21','p0-v31','navigation-v31','international-v31','local-lexicon'];let failed=0;
for(const t of tests){const result=spawnSync(process.execPath,[path.join(__dirname,t+'.cjs')],{stdio:'inherit'});if(result.status!==0)failed++}
console.log((tests.length-failed)+'/'+tests.length+' suites passed');process.exitCode=failed?1:0;
