export const compact=(n:number|null|undefined)=>n==null?'—':Intl.NumberFormat('pt-BR',{notation:'compact',maximumFractionDigits:1}).format(n);
export const full=(n:number)=>Intl.NumberFormat('pt-BR').format(n);
export const time=(at:number)=>new Date(at).toLocaleString('pt-BR',{timeZone:'America/Sao_Paulo',day:'2-digit',month:'2-digit',year:'numeric',hour:'2-digit',minute:'2-digit',second:'2-digit',hour12:false});
export const rankName=(tier:string|null|undefined)=>({bronze:'Bronze',prata:'Prata',ouro:'Ouro',platina:'Platina',diamante:'Diamante',mestre:'Mestre',graomestre:'Grão-Mestre',challenger:'Challenger'}[tier||'']||'Aguardando rank');
export const statusName=(status:string|undefined)=>({hunting:'Caçando',center:'No Centro Pokémon',fainted:'Pokémon desmaiado',idle:'Aguardando',disconnected:'Desconectada'}[status||'']||'Aguardando jogo');
