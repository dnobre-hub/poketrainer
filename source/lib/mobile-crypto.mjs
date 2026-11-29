const utf8=new TextEncoder();
export function b64(bytes){let s='';for(const n of bytes)s+=String.fromCharCode(n);return btoa(s).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'')}
export function bytes(text){return Uint8Array.from(atob(text.replace(/-/g,'+').replace(/_/g,'/')),c=>c.charCodeAt(0))}
export const randomToken=()=>b64(crypto.getRandomValues(new Uint8Array(32)));
export const randomId=()=>Array.from(crypto.getRandomValues(new Uint8Array(16)),n=>n.toString(16).padStart(2,'0')).join('');
export const hash=async text=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',utf8.encode(text))),n=>n.toString(16).padStart(2,'0')).join('');
export async function derive(seed,room){const material=await crypto.subtle.importKey('raw',bytes(seed),'HKDF',false,['deriveKey']);return crypto.subtle.deriveKey({name:'HKDF',hash:'SHA-256',salt:await crypto.subtle.digest('SHA-256',utf8.encode(room)),info:utf8.encode('PokeTrainer mobile v1')},material,{name:'AES-GCM',length:256},false,['encrypt','decrypt'])}
const aad=(room,direction,seq)=>utf8.encode(`PokeTrainer|1|${room}|${direction}|${seq}`);
export async function seal(key,room,direction,seq,value){const iv=crypto.getRandomValues(new Uint8Array(12));const ct=await crypto.subtle.encrypt({name:'AES-GCM',iv,additionalData:aad(room,direction,seq),tagLength:128},key,utf8.encode(JSON.stringify(value)));return{v:1,seq,iv:b64(iv),ct:b64(new Uint8Array(ct))}}
export async function open(key,room,direction,p){if(p.v!==1||!Number.isSafeInteger(p.seq)||p.seq<1)throw Error('Pacote inválido');return JSON.parse(new TextDecoder().decode(await crypto.subtle.decrypt({name:'AES-GCM',iv:bytes(p.iv),additionalData:aad(room,direction,p.seq),tagLength:128},key,bytes(p.ct))))}
function db(){return new Promise((resolve,reject)=>{const r=indexedDB.open('PokeTrainer',1);r.onupgradeneeded=()=>r.result.createObjectStore('device');r.onsuccess=()=>resolve(r.result);r.onerror=()=>reject(r.error)})}
export async function readDevice(){const d=await db();try{return await new Promise((resolve,reject)=>{const r=d.transaction('device').objectStore('device').get('connection');r.onsuccess=()=>resolve(r.result||null);r.onerror=()=>reject(r.error)})}finally{d.close()}}
export async function saveDevice(value){const d=await db();try{await new Promise((resolve,reject)=>{const t=d.transaction('device','readwrite');const s=t.objectStore('device');value?s.put(value,'connection'):s.delete('connection');t.oncomplete=()=>resolve();t.onerror=()=>reject(t.error)})}finally{d.close()}}
