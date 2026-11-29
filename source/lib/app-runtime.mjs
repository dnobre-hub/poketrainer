export const RELAY_ORIGIN='https://poketrainer-contas.eagercargo16.chatgpt.site';
export const PAGES_ORIGIN='https://dnobre-hub.github.io';
export const PAGES_URL=PAGES_ORIGIN+'/poketrainer/';
export function apiRoot(location){return location.hostname==='dnobre-hub.github.io'?RELAY_ORIGIN:''}
export function pairingLink(link,location){try{const u=new URL(link);if(![location.origin,RELAY_ORIGIN,PAGES_ORIGIN].includes(u.origin))return null;if(u.origin===PAGES_ORIGIN&&!u.pathname.startsWith('/poketrainer/'))return null;const p=new URLSearchParams(u.hash.slice(1));const room=p.get('room'),seed=p.get('seed'),nonce=p.get('invite');return /^[a-f0-9]{32}$/.test(room||'')&&/^[\w-]{43}$/.test(seed||'')&&/^[\w-]{43}$/.test(nonce||'')?{room,seed,nonce}:null}catch{return null}}
