/* Shared by the installed app and its background notification worker. */
(()=>{
 const money=value=>{if(!Number.isFinite(value)||value<0)return '—';const units=[[1e9,'B'],[1e6,'M'],[1e3,'mil']];for(const [size,suffix]of units)if(value>=size)return (Math.floor(value/size*10)/10).toFixed(1).replace(/\.0$/,'')+suffix;return String(Math.floor(value))};
 const clock=at=>Number.isFinite(at)&&at>0?new Date(at).toLocaleTimeString('pt-BR',{hour:'2-digit',minute:'2-digit'}):'';
 const sale=notice=>notice.kind==='market-sale'&&Number.isFinite(notice.amount)?`${money(notice.amount)} ${notice.currency==='gems'?'gemas':'gold'}`:'';
 globalThis.PokeTrainerNotices=Object.freeze({money,clock,sale});
})();
