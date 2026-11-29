export const officialMobileUrl='https://dnobre-hub.github.io/poketrainer/';
export function recentPurchases(orders=[]){return [...orders].sort((a,b)=>(b.at||0)-(a.at||0)||String(b.id).localeCompare(String(a.id))).slice(0,5)}
export function blockAppZoom(doc,win){
 const touch=event=>{if(event.touches?.length>1)event.preventDefault()},gesture=event=>event.preventDefault(),wheel=event=>{if(event.ctrlKey)event.preventDefault()};
 doc.addEventListener('touchmove',touch,{passive:false});doc.addEventListener('gesturestart',gesture,{passive:false});doc.addEventListener('gesturechange',gesture,{passive:false});win.addEventListener('wheel',wheel,{passive:false});
 return()=>{doc.removeEventListener('touchmove',touch);doc.removeEventListener('gesturestart',gesture);doc.removeEventListener('gesturechange',gesture);win.removeEventListener('wheel',wheel)};
}
