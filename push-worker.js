/* The device's non-exportable key stays in IndexedDB, including while the app is closed. */
importScripts('./notice-format.js','./drop-catalog.js');
(()=>{
 const text=new TextEncoder(),decode=value=>Uint8Array.from(atob(value.replace(/-/g,'+').replace(/_/g,'/')),c=>c.charCodeAt(0));
 function database(){return new Promise((resolve,reject)=>{const r=indexedDB.open('PokeTrainer',1);r.onupgradeneeded=()=>r.result.createObjectStore('device');r.onsuccess=()=>resolve(r.result);r.onerror=()=>reject(r.error)})}
 async function read(key){const d=await database();try{return await new Promise((resolve,reject)=>{const r=d.transaction('device').objectStore('device').get(key);r.onsuccess=()=>resolve(r.result);r.onerror=()=>reject(r.error)})}finally{d.close()}}
 async function write(key,value){const d=await database();try{await new Promise((resolve,reject)=>{const t=d.transaction('device','readwrite');t.objectStore('device').put(value,key);t.oncomplete=resolve;t.onerror=()=>reject(t.error)})}finally{d.close()}}
 async function receive(event){
  if(!event.data)return;let payload;try{payload=event.data.json()}catch{return}
  const device=await read('connection');if(!device||payload.room!==device.room||payload.deviceId!==device.id||!/^[a-f0-9]{64}$/.test(payload.eventId||''))return;
  const p=payload.packet;if(!p||p.v!==1||!Number.isSafeInteger(p.seq)||p.seq<1||!/^[-\w]{16}$/.test(p.iv||'')||typeof p.ct!=='string'||p.ct.length>2500)return;
  let notice;try{const plain=await crypto.subtle.decrypt({name:'AES-GCM',iv:decode(p.iv),additionalData:text.encode(`PokeTrainer|1|${device.room}|push:${device.id}|${p.seq}`),tagLength:128},device.key,decode(p.ct));notice=JSON.parse(new TextDecoder().decode(plain))}catch{return}
  if(notice.marketSale===true&&notice.kind==='item')notice={...notice,kind:'market-sale',title:notice.shortTitle||notice.title};
  if(notice.id!==payload.eventId||!Number.isInteger(notice.accountId)||notice.accountId<1||notice.accountId>4||typeof notice.nick!=='string'||typeof notice.title!=='string'||!['item','shiny-seen','shiny-captured','market-sale','test'].includes(notice.kind))return;
  const prefs=await read('notification-preferences'),field=notice.kind==='market-sale'?'marketSales':notice.kind==='item'?'rareDrops':notice.kind==='shiny-seen'?'shinySeen':'shinyCaught';if(notice.kind!=='test'&&prefs?.[field]===false)return;
  if(notice.kind==='item'&&globalThis.PokeTrainerDrops)notice={...notice,title:PokeTrainerDrops.title(notice),icon:PokeTrainerDrops.describe(notice).icon};
  const seen=(await read('push-seen'))||[];if(seen.includes(notice.id))return;
  await self.registration.showNotification(`PokeTrainer · ${notice.nick.slice(0,80)}`,{body:[notice.title.slice(0,140),PokeTrainerNotices.sale(notice),PokeTrainerNotices.clock(PokeTrainerNotices.occurred(notice))].filter(Boolean).join(' · '),timestamp:PokeTrainerNotices.occurred(notice)||undefined,icon:new URL(notice.kind==='item'&&notice.icon?notice.icon:notice.kind==='market-sale'?(notice.currency==='gems'?'currency/gem.png':'currency/gold.png'):'icon-192.png',self.registration.scope).href,badge:new URL('icon-192.png',self.registration.scope).href,tag:'pt:'+device.id+':'+notice.id,renotify:false,data:{accountId:notice.accountId,eventId:notice.id,room:device.room},...(prefs?.vibrate?{vibrate:[100,50,100]}:{})});
  await write('push-seen',[...seen,notice.id].slice(-1000));
  const clients=await self.clients.matchAll({type:'window',includeUncontrolled:true});for(const client of clients)if(client.url.startsWith(self.registration.scope))client.postMessage({type:'pt:push-received',notice});
 }
 let delivery=Promise.resolve();
 self.addEventListener('push',event=>{const work=delivery.then(()=>receive(event));delivery=work.catch(()=>{});event.waitUntil(work)});
 self.addEventListener('message',event=>{if(event.data?.type!=='pt:preferences'||!event.source?.url?.startsWith(self.registration.scope))return;const p=event.data.preferences||{},safe=Object.fromEntries(['marketSales','rareDrops','shinySeen','shinyCaught','vibrate'].map(k=>[k,typeof p[k]==='boolean'?p[k]:k!=='vibrate']));event.waitUntil(write('notification-preferences',safe))});
 self.addEventListener('notificationclick',event=>{event.notification.close();event.waitUntil((async()=>{const device=await read('connection');if(!device||device.room!==event.notification.data?.room)return;const accountId=Number(event.notification.data?.accountId)||0,clients=await self.clients.matchAll({type:'window',includeUncontrolled:true});const existing=clients.find(c=>c.url.startsWith(self.registration.scope));if(existing){await existing.focus();existing.postMessage({type:'pt:open-notices',accountId});return}const url=new URL(self.registration.scope);url.searchParams.set('tab','notices');url.searchParams.set('account',String(accountId));await self.clients.openWindow(url.href)})())});
})();
