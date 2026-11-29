import names from './pokemon-catalog.json' with {type:'json'};
const slug=name=>String(name||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/♀/g,'-f').replace(/♂/g,'-m').replace(/\bshiny\b/g,'').replace(/[’']/g,'').replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
export function pokemonArt({id,name,shiny=false,portrait}){
 const normalized=slug(name),candidates=[normalized];
 if(normalized.startsWith('mega-')){const base=normalized.slice(5),form=base.match(/^(.*)-(x|y|z)$/);candidates.unshift(form?`${form[1]}-mega-${form[2]}`:`${base}-mega`)}
 const mapped=candidates.map(n=>names[n]).find(Boolean),numeric=Number(id);
 const resolved=mapped||(Number.isSafeInteger(numeric)&&numeric>0&&numeric<=1025?numeric:null);
 const urls=[];if(typeof portrait==='string'&&portrait.length<32000&&/^data:image\/png;base64,[A-Za-z0-9+/=]+$/.test(portrait))urls.push(portrait);
 if(resolved){if(shiny)urls.push(`./pokemon/shiny/${resolved}.png`);urls.push(`./pokemon/${resolved}.png`)}
 urls.push('./icon-192.png');return [...new Set(urls)];
}
