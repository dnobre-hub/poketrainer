(function(root){
 const localIcons={"40530":"./drops/i40530.png","59194":"./drops/i59194.png","70000":"./drops/i70000.png","70011":"./drops/i70011.png","70012":"./drops/i70012.png","70013":"./drops/i70013.png","70014":"./drops/i70014.png","70015":"./drops/i70015.png","70017":"./drops/i70017.png","70018":"./drops/i70018.png"};
 const rows=[
  [70000,'Token de Boss Bronze',/bronze boss token|token (?:de )?boss (?:de )?bronze/,'/assets/site/assets/items/bronze_boss_token.png'],
  [70011,'Fragmento de Chave',/key fragment|fragmento de chave/],
  [70012,'Fragmento de Shiny Stone',/shiny stone fragment|fragmento de shiny stone/],
  [70013,'Fragmento de Bicicleta',/bicycle fragment|bike fragment|fragmento de bicicleta/],
  [70014,'Fragmento de Mega Stone',/mega stone fragment|fragmento de mega stone/],
  [70015,'Fragmento de Mega Shiny Stone',/mega shiny stone fragment|fragmento de mega shiny stone/,'/img/itens/fragmento-mega-shiny.png'],
  [70017,'Fragmento de Ovo Shiny',/shiny egg fragment|fragmento de ovo shiny/,'/img/itens/fragmento-ovo-shiny.png'],
  [70018,'Osso do Sacrifício',/sacrifice bone|osso (?:de|do) sacrificio/,'/img/itens/rare-bone.png'],
  [59194,'Fragmento de Disco TM Elemental',/elemental tm disk fragment|tm disk piece|fragmento de disco tm elemental/,'/img/itens/zmove/fragmento.png'],
  [40530,'Fragmento de Disco TM AoE',/aoe tm disk piece|aoe tm disk fragment|fragmento de disco tm aoe/]
 ];
 const plain=value=>String(value||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,' ').trim();
 function safeIcon(value){
  if(typeof value!=='string'||value.length>240)return null;
  if(/^\.\/drops\/i\d+\.png$/.test(value))return value;
  try{const url=new URL(value,'https://pokeidle.io');if(url.origin!=='https://pokeidle.io'||url.search||url.hash||!/^\/(?:assets|img)\/[\w/.-]+\.png$/.test(url.pathname)||url.pathname.includes('..'))return null;return url.href}catch{return null}
 }
 function describe(value={}){
  const raw=String(value.name||value.item||value.title||'Drop raro').replace(/^(?:recebeu|received|obteve)\s+\d+\s*[x×]\s*/i,'').trim().slice(0,140),id=Number(value.itemId);
  const row=rows.find(row=>row[0]===id)||rows.find(row=>row[2].test(plain(raw)));
  const quantity=Number.isSafeInteger(value.quantity)&&value.quantity>0?value.quantity:Number(String(value.title||'').match(/^(?:recebeu|received|obteve)\s+(\d+)\s*[x×]/i)?.[1]||1);
  return {itemId:row?.[0]||id||null,name:row?.[1]||raw,quantity,icon:safeIcon(value.icon)||safeIcon(localIcons[row?.[0]])||safeIcon(row?.[3])};
 }
 root.PokeTrainerDrops={describe,safeIcon,title:value=>{const item=describe(value);return `Recebeu ${item.quantity}× ${item.name}`}};
})(globalThis);
