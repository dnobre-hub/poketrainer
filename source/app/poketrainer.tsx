'use client';
import {useEffect,useRef,useState} from 'react';
import {ArrowUpRight,ShieldCheck,Wifi,WifiOff} from 'lucide-react';
import QrReader from './qr-reader';
import InstallGate from './install-gate';
import MobileDashboard,{DropArt} from './mobile-dashboard';
import {bytes,derive,hash,open,randomId,randomToken,readDevice,saveDevice,seal} from '../lib/mobile-crypto.mjs';
import {apiRoot,pairingLink} from '../lib/app-runtime.mjs';
import {sale,clock} from '../lib/notice-format.mjs';
import {defaults} from './mobile-types';
import type {Device,Notice,Preferences,Snapshot} from './mobile-types';
import './mobile-dashboard.css';
import './mobile-polish.css';
import './mobile-refinement.css';
import {APP_BUILD,APP_REVISION,activateAppUpdate,isNewerBuild} from '../lib/mobile-build.mjs';
import {describeDrop,dropTitle} from '../lib/drop-catalog.mjs';
import {blockAppZoom} from '../lib/mobile-display.mjs';

export type Reply={id:string,ok:boolean,detail:string,data?:{quote?:any,accountId?:number,state?:string,orderId?:string}};
type Pending={resolve:(value:Reply)=>void,reject:(error:Error)=>void,timer:ReturnType<typeof setTimeout>};
async function api(path:string,data?:unknown,device?:Device){
 const response=await fetch(apiRoot(location)+'/api/remote/'+path,{method:data===undefined?'GET':'POST',headers:{...(data===undefined?{}:{'Content-Type':'application/json'}),...(device?{'Authorization':'Bearer '+device.token,'X-Device-Id':device.id}:{})},body:data===undefined?undefined:JSON.stringify(data),credentials:'omit',cache:'no-store',signal:AbortSignal.timeout(15000)});
 const body:any=await response.json();if(!response.ok)throw Error(body.error||'Não foi possível conectar.');return body;
}
function loadPreferences():Preferences{try{const saved=JSON.parse(localStorage.getItem('poketrainer:mobile-preferences')||'{}');return Object.fromEntries(Object.entries(defaults).map(([key,value])=>[key,typeof saved[key]==='boolean'?saved[key]:value])) as Preferences}catch{return defaults}}
export default function PokeTrainer(){
 useEffect(()=>blockAppZoom(document,window),[]);
 const [device,setDevice]=useState<Device|null>(null),[ready,setReady]=useState(false),[invite,setInvite]=useState<any>(null),[code,setCode]=useState(''),[snapshot,setSnapshot]=useState<Snapshot|null>(null),[approved,setApproved]=useState(false),[online,setOnline]=useState(false),[error,setError]=useState(''),[info,setInfo]=useState(''),[pairing,setPairing]=useState(false),[confirming,setConfirming]=useState(false),[standalone,setStandalone]=useState(false),[installStep,setInstallStep]=useState<'idle'|'accepted'|'dismissed'|'manual'>('idle'),[preferences,setPreferences]=useState<Preferences>(defaults),[toasts,setToasts]=useState<(Notice&{shownAt:number})[]>([]),[receivedAt,setReceivedAt]=useState(0);
 const [opening,setOpening]=useState(true),[internet,setInternet]=useState(true);
 useEffect(()=>{const timer=setTimeout(()=>setOpening(false),1600),update=()=>setInternet(navigator.onLine);update();window.addEventListener('online',update);window.addEventListener('offline',update);return()=>{clearTimeout(timer);window.removeEventListener('online',update);window.removeEventListener('offline',update)}},[]);
 const [updateAvailable,setUpdateAvailable]=useState(false),[updateBusy,setUpdateBusy]=useState(false),[updateMessage,setUpdateMessage]=useState('');
 useEffect(()=>{
  let checking=false,updating=false;
  const latest=async()=>{const response=await fetch(new URL('./app-version.json?check='+Date.now(),location.href),{cache:'no-store',signal:AbortSignal.timeout(7000)});if(!response.ok)throw Error('Não foi possível verificar a atualização.');return response.json()};
  const check=async()=>{if(checking||!navigator.onLine)return;checking=true;try{const release=await latest();setUpdateAvailable(isNewerBuild(release.build))}catch{}finally{checking=false}};
  const update=async()=>{
   if(updating)return;
   if(pending.current.size||sending.current){setError('Aguarde a confirmação da compra ou ação antes de atualizar.');return}
   if(!navigator.onLine){setUpdateMessage('Conecte à internet para atualizar.');return}
   updating=true;setUpdateBusy(true);setUpdateMessage('Verificando a versão mais recente…');
   try{
    const release=await latest();
    if(!isNewerBuild(release.build)&&typeof release.build==='string'&&/^v2-mobile-\d{8}-r\d+$/.test(release.build)){setUpdateAvailable(false);setUpdateMessage('Seu aplicativo está atualizado. Revisão '+APP_REVISION+'.');return}
    if(typeof release.build!=='string'||!/^v2-mobile-\d{8}-r\d+$/.test(release.build))throw Error('A versão publicada não é válida. Tente novamente.');
    setUpdateMessage('Baixando a atualização. Seu pareamento será mantido.');
    const registration=await navigator.serviceWorker?.getRegistration();await activateAppUpdate(registration);
    const url=new URL(location.href);url.searchParams.set('ptupdate',release.build);location.replace(url.href);
   }catch(e){setUpdateMessage((e as Error).message||'Não foi possível atualizar. Tente novamente.')}finally{updating=false;setUpdateBusy(false)}
  };
  const visible=()=>{if(!document.hidden)void check()};void check();window.addEventListener('pt:check-update',update);document.addEventListener('visibilitychange',visible);return()=>{window.removeEventListener('pt:check-update',update);document.removeEventListener('visibilitychange',visible)};
 },[]);
 const [pushEnabled,setPushEnabled]=useState(false),[pushBusy,setPushBusy]=useState(false),[pushMessage,setPushMessage]=useState('');
 const pushSupported=typeof window!=='undefined'&&'Notification' in window&&'PushManager' in window&&'serviceWorker' in navigator;
 const current=useRef<Device|null>(null),prefs=useRef(preferences),install=useRef<any>(null),seqSeen=useRef(0),seenEvents=useRef(new Set<string>()),lastReadRefresh=useRef(0),readRefreshBusy=useRef(false),pending=useRef(new Map<string,Pending>()),sending=useRef(false);
 useEffect(()=>{prefs.current=preferences},[preferences]);
 useEffect(()=>{
  let live=true;setPreferences(loadPreferences());
  (async()=>{try{
   let inv=pairingLink(location.href,location);if(inv){localStorage.setItem('pt-invitation',JSON.stringify(inv));history.replaceState(null,'',location.pathname)}else try{inv=JSON.parse(localStorage.getItem('pt-invitation')||'null')}catch{}
   const d=await readDevice() as Device|null;if(live){current.current=d;setDevice(d);setInvite(inv);setReady(true)}
  }catch{if(live){setError('Permita o armazenamento deste site para salvar o pareamento.');setReady(true)}}})();
  navigator.serviceWorker?.register('./sw.js',{updateViaCache:'none'}).catch(()=>{});
  const prompt=(event:Event)=>{event.preventDefault();install.current=event};window.addEventListener('beforeinstallprompt',prompt);
  return()=>{live=false;window.removeEventListener('beforeinstallprompt',prompt);for(const p of pending.current.values()){clearTimeout(p.timer);p.reject(Error('Conexão encerrada.'))}pending.current.clear()};
 },[]);
 useEffect(()=>{
  const mode=matchMedia('(display-mode: standalone)'),update=()=>setStandalone(mode.matches||(navigator as any).standalone===true),installed=()=>{setInstallStep('accepted');update()};
  update();mode.addEventListener('change',update);window.addEventListener('appinstalled',installed);document.addEventListener('visibilitychange',update);
  return()=>{mode.removeEventListener('change',update);window.removeEventListener('appinstalled',installed);document.removeEventListener('visibilitychange',update)};
 },[]);
 async function action(kind:string,extra:Record<string,unknown>={}):Promise<Reply>{
  const d=current.current;if(!standalone||!d)throw Error('Abra o app instalado e conecte o computador.');if(sending.current)throw Error('Aguarde o envio da ação anterior.');sending.current=true;
  const id=randomId();let resolve!:(reply:Reply)=>void,reject!:(error:Error)=>void;
  const answer=new Promise<Reply>((yes,no)=>{resolve=yes;reject=no});
  // Attach a handler immediately: a lost HTTP response may still correspond to a queued action.
  void answer.catch(()=>{});
  const timer=setTimeout(()=>{pending.current.delete(id);reject(Error('Sem confirmação do PC. Confira o pedido antes de repetir a ação.'))},70000);pending.current.set(id,{resolve,reject,timer});
  try{const sequence=++d.sequence;await saveDevice(d);const packet=await seal(d.key,d.room,'device:'+d.id,sequence,{id,kind,...extra,at:Date.now()});await api(`device/${d.room}/command`,{packet},d);setError('')}
  catch(e){pending.current.delete(id);clearTimeout(timer);reject(e as Error)}finally{sending.current=false}
  return answer;
 }
 async function refreshLegacyTelemetry(next:Snapshot,authorized:boolean){
  const d=current.current;
  if(!d||!authorized||document.hidden||prefs.current.dataSaver||sending.current||pending.current.size||readRefreshBusy.current||Date.now()-lastReadRefresh.current<1500||(next.telemetryIntervalMs||0)>0)return;
  lastReadRefresh.current=Date.now();readRefreshBusy.current=true;
  try{const sequence=++d.sequence;await saveDevice(d);const packet=await seal(d.key,d.room,'device:'+d.id,sequence,{id:randomId(),kind:'refresh',at:Date.now()});await api(`device/${d.room}/command`,{packet},d)}catch{}finally{readRefreshBusy.current=false}
 }
 useEffect(()=>{
  if(!standalone||!device)return;let live=true,timer:ReturnType<typeof setTimeout>,inFlight=false,failures=0;
  const poll=async()=>{
   if(!live||inFlight)return;clearTimeout(timer);inFlight=true;
   try{
    const response=await api(`device/${device.room}/snapshot`,undefined,device);if(!live)return;
    setOnline(response.pcSeen>response.serverNow-45000);setApproved(response.approved===true);
    if(response.packet&&response.packet.seq>seqSeen.current){
     const next=await open(device.key,device.room,'pc',response.packet) as Snapshot;if(!live)return;seqSeen.current=response.packet.seq;setSnapshot(next);setReceivedAt(Date.now());void refreshLegacyTelemetry(next,response.approved===true);
     for(const result of next.results||[]){const waiting=pending.current.get(result.id);if(waiting){pending.current.delete(result.id);clearTimeout(waiting.timer);waiting.resolve(result)}}
     for(const event of next.events||[]){const eventKey=await hash(device.room+':'+event.id);if(seenEvents.current.has(eventKey))continue;seenEvents.current.add(eventKey);const show=event.kind==='market-sale'?prefs.current.marketSales:event.kind==='shiny-seen'?prefs.current.shinySeen:event.kind==='shiny-captured'?prefs.current.shinyCaught:prefs.current.rareDrops;if(show&&next.at-event.at<120000&&next.at>=event.at){setToasts(s=>[...s,{...event,shownAt:Date.now()}].slice(-3));if(prefs.current.vibrate)navigator.vibrate?.(80)}}
     if(seenEvents.current.size>1000)seenEvents.current=new Set(await Promise.all((next.events||[]).map(e=>hash(device.room+':'+e.id))));
    }
    failures=0;setError(s=>s.startsWith('Reconectando')?'':s);
   }catch(e){if(live){setOnline(false);setError('Reconectando. '+(e as Error).message);failures++}}
   finally{inFlight=false;if(live)timer=setTimeout(poll,document.hidden?30000:Math.min(30000,(prefs.current.dataSaver?5000:1000)*Math.max(1,failures)))}
  };
  void poll();const visible=()=>{if(!document.hidden)void poll()};
  const pushed=(event:MessageEvent)=>{if(event.data?.type!=='pt:push-received')return;const notice=event.data.notice;if(!notice||typeof notice.id!=='string'||!/^[a-f0-9]{64}$/.test(notice.id)||!['item','market-sale','shiny-seen','shiny-captured'].includes(notice.kind))return;if(!seenEvents.current.has(notice.id)){seenEvents.current.add(notice.id);const show=notice.kind==='market-sale'?prefs.current.marketSales:notice.kind==='shiny-seen'?prefs.current.shinySeen:notice.kind==='shiny-captured'?prefs.current.shinyCaught:prefs.current.rareDrops;if(show&&!document.hidden&&Date.now()-notice.at<120000)setToasts(s=>[...s,{...notice,shownAt:Date.now()}].slice(-3))}if(!document.hidden)void poll()};
  document.addEventListener('visibilitychange',visible);navigator.serviceWorker?.addEventListener('message',pushed);
  return()=>{live=false;clearTimeout(timer);document.removeEventListener('visibilitychange',visible);navigator.serviceWorker?.removeEventListener('message',pushed)};
 },[device,standalone]);
 useEffect(()=>{const t=setInterval(()=>setToasts(s=>s.filter(event=>event.shownAt>Date.now()-6500)),1000);return()=>clearInterval(t)},[]);
 useEffect(()=>{if(!standalone||!approved||!device||!pushSupported)return;let live=true;void api(`device/${device.room}/push`,undefined,device).then(r=>{if(live)setPushEnabled(r.enabled&&Notification.permission==='granted')}).catch(()=>{});return()=>{live=false}},[device,approved,standalone,pushSupported]);
 useEffect(()=>{const sync=()=>navigator.serviceWorker?.ready.then(registration=>registration.active?.postMessage({type:'pt:preferences',preferences})).catch(()=>{});void sync();navigator.serviceWorker?.addEventListener('controllerchange',sync);return()=>navigator.serviceWorker?.removeEventListener('controllerchange',sync)},[preferences]);
 async function enablePush(){
  if(!pushSupported||!current.current)return;setPushBusy(true);setPushMessage('');
  try{
   const permission=await Notification.requestPermission();if(permission!=='granted'){setPushMessage('Permita notificações nas configurações do aparelho para receber avisos fora do app.');return}
   const registration=await navigator.serviceWorker.ready;await registration.update();
   const config=await api('push-key');let subscription=await registration.pushManager.getSubscription();
   if(!subscription)subscription=await registration.pushManager.subscribe({userVisibleOnly:true,applicationServerKey:bytes(config.publicKey)});
   await api(`device/${current.current.room}/push`,{subscription:subscription.toJSON(),preferences:prefs.current},current.current);registration.active?.postMessage({type:'pt:preferences',preferences:prefs.current});setPushEnabled(true);setPushMessage('Notificações ativadas para este celular. O PC precisa continuar ligado.');
  }catch(e){setPushMessage((e as Error).message||'Não foi possível ativar as notificações.')}finally{setPushBusy(false)}
 }
 async function disablePush(){if(!current.current)return;setPushBusy(true);try{await api(`device/${current.current.room}/push`,{subscription:null},current.current);const registration=await navigator.serviceWorker.ready;await (await registration.pushManager.getSubscription())?.unsubscribe();setPushEnabled(false);setPushMessage('Notificações fora do app desativadas.')}catch(e){setPushMessage((e as Error).message)}finally{setPushBusy(false)}}
 async function testPush(){
  const d=current.current;if(!d||!standalone||pushBusy)return;setPushBusy(true);setPushMessage('Enviando teste ao serviço de notificações…');
  try{
   if(Notification.permission!=='granted')throw Error('As notificações estão bloqueadas no Android. Permita os avisos do PokeTrainer nas configurações do aparelho.');
   const registration=await navigator.serviceWorker.ready;if(!await registration.pushManager.getSubscription()){setPushEnabled(false);throw Error('A inscrição expirou. Ative novamente as notificações neste celular.')}
   const eventId=await hash('test:'+d.room+':'+randomToken()),account=snapshot?.accounts.find(a=>a.connected)||snapshot?.accounts[0];if(!account)throw Error('Atualize as contas antes de testar.');
   const packet=await seal(d.key,d.room,'push:'+d.id,Date.now(),{id:eventId,accountId:account.id,nick:account.nick,title:'Teste do PokeTrainer: as notificações deste celular estão funcionando.',kind:'test',at:Date.now()});
   const result=await api(`device/${d.room}/push-test`,{eventId,packet},d);
   if(result.state==='sent')setPushMessage('Teste aceito pelo serviço. Confira a barra de notificações do Android. Se não aparecer, confira a permissão de avisos do PokeTrainer no aparelho.');
   else if(result.state==='disabled'||result.state==='expired'){setPushEnabled(false);setPushMessage('A inscrição não está ativa. Toque em Ativar notificações no celular novamente.')}
   else setPushMessage('O serviço não conseguiu enviar o teste'+(result.status?` (HTTP ${result.status})`:'')+'. Código: '+(result.reason||'reconectando')+'. Tente novamente em alguns instantes.');
  }catch(e){setPushMessage((e as Error).message)}finally{setPushBusy(false)}
 }
 async function pair(event:React.FormEvent){
  event.preventDefault();if(!standalone||!invite)return;setPairing(true);setError('');
  try{const d:Device={room:invite.room,id:randomId(),token:randomToken(),key:await derive(invite.seed,invite.room),sequence:0,label:/iPad|iPhone/.test(navigator.userAgent)?'iPhone / iPad':'Android / navegador'};
   await api('pair',{roomId:d.room,deviceId:d.id,deviceToken:d.token,label:d.label,inviteHash:await hash(invite.seed+':'+invite.nonce),codeVerifier:await hash(invite.seed+':'+invite.nonce+':'+code)});
   await saveDevice(d);current.current=d;setDevice(d);localStorage.removeItem('pt-invitation');setInvite(null);setCode('');setInfo('Aguardando autorização no computador…');
  }catch(e){setError((e as Error).message)}finally{setPairing(false)}
 }
 function readQr(link:string){const value=pairingLink(link,location);if(!value)return false;localStorage.setItem('pt-invitation',JSON.stringify(value));setInvite(value);setError('');return true}
 async function doInstall(){const prompt=install.current;if(!prompt){setInstallStep('manual');return}try{await prompt.prompt();const choice=await prompt.userChoice;setInstallStep(choice.outcome==='accepted'?'accepted':'dismissed')}catch{setInstallStep('manual')}finally{install.current=null}}
 async function confirmAccounts(){setConfirming(true);try{const r=await action('pair-ack',{rosterProof:snapshot?.rosterProof,accounts:snapshot?.accounts.map(a=>a.id)});setInfo(r.detail);if(!r.ok)setError(r.detail)}catch(e){setError((e as Error).message)}finally{setConfirming(false)}}
 function savePreferences(value:Preferences){setPreferences(value);localStorage.setItem('poketrainer:mobile-preferences',JSON.stringify(value));if(current.current&&approved)void api(`device/${current.current.room}/push`,{preferences:value},current.current).catch(()=>{});}
 async function logout(){const d=current.current;if(!d)return;await api(`device/${d.room}/unpair`,{},d);try{const reg=await navigator.serviceWorker?.getRegistration();await (await reg?.pushManager?.getSubscription())?.unsubscribe();for(const n of await reg?.getNotifications()||[])n.close()}catch{}await saveDevice(null);setPushEnabled(false);for(const p of pending.current.values()){clearTimeout(p.timer);p.reject(Error('Aparelho deslogado.'))}pending.current.clear();current.current=null;setDevice(null);setSnapshot(null);setApproved(false);setOnline(false);seqSeen.current=0;seenEvents.current.clear();setToasts([]);setError('');setInfo('Celular deslogado. As contas continuam no PC.')}
 if(!internet)return <main className="offline-screen"><WifiOff size={48}/><h1>Sem internet</h1><p>Sua equipe continua no PC. Reconecte o celular para acompanhar suas contas.</p><button className="primary" onClick={()=>location.reload()}>Tentar novamente</button><small>Seu pareamento continua salvo.</small></main>;
 if(opening)return <main className="pokeball-opening" aria-label="Abrindo PokeTrainer"><div className="opening-glow"/><div className="opening-ball"><img className="opening-top" src="./icon-512.png" alt=""/><img className="opening-bottom" src="./icon-512.png" alt=""/></div><strong>PokeTrainer</strong></main>;
 if(!ready)return <main><header className="topbar"><img src="./icon.svg" alt=""/><strong>Poke<span>Trainer</span></strong></header><p className="startup-status" role="status">Preparando PokeTrainer…</p></main>;
 if(!standalone)return <InstallGate onInstall={doInstall} step={installStep} hasInvite={!!invite} hasDevice={!!device}/>;
 return <main className="mobile-app" data-animations={preferences.animations?'on':'off'}>
  {updateAvailable&&<div className="connection-notice" role="status"><span>Nova atualização disponível.</span><button className="primary" disabled={updateBusy} onClick={()=>dispatchEvent(new Event('pt:check-update'))}>{updateBusy?'Atualizando…':'Atualizar aplicativo'}</button>{updateMessage&&<small>{updateMessage}</small>}</div>}
  <header className="topbar"><img src="./icon.svg" alt=""/><strong>Poke<span>Trainer</span></strong><span className={'connection '+(online?'good':'')}>{online?<Wifi size={14}/>:<WifiOff size={14}/>} {device?(online?'PC conectado':'Aguardando PC'):'Conecte seu time'}</span></header>
  {!device?<section className="pair-card"><span className="eyebrow"><ShieldCheck size={15}/> CONTAS PROTEGIDAS</span><h2>{invite?'Conecte seu computador':'Seu time está te esperando.'}</h2><p>{invite?'Digite o código do PC. Depois confira as contas e autorize este aparelho no computador.':'Conecte suas contas: escaneie o QR Code do PC e coloque o código de pareamento.'}</p>{invite?<form onSubmit={pair}><label htmlFor="code">Código do computador</label><input id="code" inputMode="numeric" autoComplete="one-time-code" pattern="[0-9]{8}" maxLength={8} value={code} onChange={event=>setCode(event.target.value.replace(/\D/g,''))} placeholder="0000 0000" required/><button disabled={pairing||code.length!==8} className="primary">{pairing?'Conectando…':'Confirmar código'}<ArrowUpRight size={18}/></button></form>:<QrReader onRead={readQr}/>}<small>O PC permanece ligado e conectado. Seus logins continuam nele.</small></section>:!approved?<section className="pair-card"><ShieldCheck size={32}/><h1>Confira sua equipe</h1><p>Autorize o aparelho no computador e confirme as contas abaixo.</p><div className="confirm-accounts">{snapshot?.accounts?.map(a=><div key={a.id}><b>C{a.id} · {a.nick}</b><small>{a.pokemon||'Aguardando jogo'}</small></div>)}</div><button className="primary" disabled={confirming||!snapshot?.accounts.length||snapshot.accounts.some(a=>!a.nick)||!online} onClick={confirmAccounts}>{confirming?'Confirmando…':'Confirmar estas contas'}</button></section>:<MobileDashboard snapshot={snapshot} online={online} receivedAt={receivedAt} preferences={preferences} onPreferences={savePreferences} action={action} onLogout={logout} update={{busy:updateBusy,message:updateMessage}} push={{supported:pushSupported,enabled:pushEnabled,busy:pushBusy,message:pushMessage,onEnable:enablePush,onDisable:disablePush,onTest:testPush}}/>}
  {(error||info)&&(!approved||error)&&<div role="status" className={'status '+(error?'error':'')}>{error||info}</div>}
  <aside className="toast-stack" aria-live="polite">{toasts.map(event=><div key={event.id}><span>{event.kind==='market-sale'?<img className="game-currency" src={`./currency/${event.currency==='gems'?'gem':'gold'}.png`} alt=""/>:event.kind==='item'?<DropArt item={event}/>:event.kind.startsWith('shiny')?'✨':'🎒'}</span><div><b>{event.kind==='item'?dropTitle(event):event.title}</b>{event.kind==='market-sale'&&<b>{sale(event)}</b>}<small>Conta {event.accountId} · {clock(event.soldAt||event.at)}</small></div></div>)}</aside>
 </main>;
}
