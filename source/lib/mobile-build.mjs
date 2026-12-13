import release from '../public/app-version.json' with {type:'json'};
export const APP_BUILD=release.build;
export const APP_REVISION=Number(APP_BUILD.match(/-r(\d+)$/)?.[1]||0);
export function isNewerBuild(candidate,current=APP_BUILD){
 const parse=value=>typeof value==='string'?value.match(/^v2-mobile-(\d{8})-r(\d+)$/):null;
 const next=parse(candidate),now=parse(current);
 return !!next&&!!now&&(next[1]>now[1]||next[1]===now[1]&&Number(next[2])>Number(now[2]));
}
export async function activateAppUpdate(registration,{timeout=6000}={}){
 if(!registration)return;
 await registration.update();
 const worker=registration.installing||registration.waiting;
 if(!worker)return;
 worker.postMessage?.({type:'pt:activate-update'});
 if(worker.state==='activated')return;
 if(worker.state==='redundant')throw Error('Não foi possível concluir a atualização. Tente novamente.');
 await new Promise((resolve,reject)=>{
  const done=()=>{clearTimeout(timer);worker.removeEventListener('statechange',change);resolve()};
  const change=()=>{if(worker.state==='activated')done();else if(worker.state==='redundant'){clearTimeout(timer);worker.removeEventListener('statechange',change);reject(Error('Não foi possível concluir a atualização. Tente novamente.'))}};
  const timer=setTimeout(()=>{worker.removeEventListener('statechange',change);reject(Error('A atualização ainda está sendo baixada. Tente novamente em instantes.'))},timeout);
  worker.addEventListener('statechange',change);change();
 });
}
