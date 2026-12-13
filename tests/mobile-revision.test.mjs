import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {APP_BUILD,APP_REVISION,activateAppUpdate,isNewerBuild} from '../source/lib/mobile-build.mjs';
import {describeDrop,dropTitle} from '../source/lib/drop-catalog.mjs';
import {metricFrame,sameSession} from '../source/lib/live-metrics.mjs';

test('revision comes from the shipped build, not a separate stale UI constant',()=>{
 const release=JSON.parse(readFileSync('source/public/app-version.json','utf8'));
 assert.equal(APP_BUILD,release.build);assert.equal(APP_REVISION,15);
 assert(!isNewerBuild('v2-mobile-20261210-r14'));assert(!isNewerBuild(APP_BUILD));
 assert(isNewerBuild('v2-mobile-20261212-r16'));assert(!isNewerBuild('invalid'));
 assert.match(readFileSync('source/app/mobile-dashboard.tsx','utf8'),/Revisão \{APP_REVISION\}/);
});
test('update waits for activation, reports failure and never touches pairing storage',async()=>{
 class Worker extends EventTarget{state='installing';postMessage(message){assert.equal(message.type,'pt:activate-update')}set(state){this.state=state;this.dispatchEvent(new Event('statechange'))}}
 const worker=new Worker();let checked=false,complete=false;
 const done=activateAppUpdate({update:async()=>{checked=true},installing:worker},{timeout:1000}).then(()=>complete=true);
 await new Promise(r=>setTimeout(r,5));assert(checked);assert(!complete);worker.set('activated');await done;assert(complete);
 const broken=new Worker(),failed=activateAppUpdate({update:async()=>{},waiting:broken},{timeout:1000});await new Promise(r=>setTimeout(r,5));broken.set('redundant');await assert.rejects(failed,/concluir/);
 await assert.rejects(activateAppUpdate({update:async()=>{},installing:new Worker()},{timeout:5}),/baixada/);
 assert(!readFileSync('source/lib/mobile-build.mjs','utf8').includes('indexedDB'));
});
test('counters move only within confirmed gains and reset immediately on a new session',()=>{
 let last=100;
 for(let i=0;i<=100;i++){const n=metricFrame(100,12345,i/100);assert(n>=last&&n<=12345);last=n}
 assert.equal(last,12345);assert.equal(metricFrame(500,0,.5),0);
 assert.equal(metricFrame(100,200,2),200);assert.equal(metricFrame(undefined,40,1),40);
 const account={id:1,nick:'Fixture',sessionId:'one',startedAt:123};assert(sameSession(account,{...account}));
 for(const change of [{id:2},{nick:'Other'},{sessionId:'two'},{startedAt:456}])assert(!sameSession(account,{...account,...change}));
});
test('all Outland special drops have Portuguese names and verified original local PNGs',()=>{
 const sources=JSON.parse(readFileSync('source/public/drops/sources.json','utf8'));
 for(const itemId of [70000,70011,70012,70013,70014,70015,70017,70018,59194,40530]){
  const item=describeDrop({itemId,quantity:3});assert(!item.name.includes('Drop raro'));assert.equal(item.quantity,3);assert.equal(item.icon,`./drops/i${itemId}.png`);
  assert.equal(readFileSync('source/public/drops/i'+itemId+'.png').subarray(0,8).toString('hex'),'89504e470d0a1a0a');
  assert(sources.some(s=>s.id===itemId&&s.source.startsWith('https://pokeidle.io/')));
 }
 assert.equal(dropTitle({title:'Recebeu 2x Key Fragment'}),'Recebeu 2× Fragmento de Chave');
 assert.equal(describeDrop({itemId:70018}).name,'Osso do Sacrifício');
 assert.equal(describeDrop({name:'Fragmento novo',icon:'https://evil.test/a.png'}).icon,null);
 assert.equal(describeDrop({name:'Fragmento novo',icon:'/img/itens/new.png'}).icon,'https://pokeidle.io/img/itens/new.png');
});
