'use client';
import {ArrowUpRight,Check,Download,Share,ShieldCheck,Smartphone} from 'lucide-react';
import './install-gate.css';
type Props={onInstall:()=>void,step:'idle'|'accepted'|'dismissed'|'manual',hasInvite:boolean,hasDevice:boolean};
export default function InstallGate({onInstall,step,hasInvite,hasDevice}:Props){
 return <main className="installation-page">
  <header className="topbar"><img src="./icon.svg" alt=""/><strong>Poke<span>Trainer</span></strong><span className="install-step">ETAPA 1 DE 2</span></header>
  <section className="installation-required" aria-labelledby="install-title">
   <div className="install-app-icon"><img src="./icon-192.png" alt="Ícone do PokeTrainer"/><span><Download size={16}/></span></div>
   <span className="eyebrow">PRIMEIRO, SEU APLICATIVO</span>
   <h1 id="install-title">Instale para<br/><em>continuar a jornada.</em></h1>
   <p>O acesso às contas fica disponível ao abrir o PokeTrainer pelo ícone na tela inicial do celular.</p>
   <button type="button" id="install-required" className="primary" onClick={onInstall}><Download size={19}/> Instalar PokeTrainer <ArrowUpRight size={17}/></button>
   <div className="installation-feedback" role="status">{step==='accepted'?<><Check size={17}/><span>Instalação solicitada. Quando terminar, abra o PokeTrainer pelo novo ícone na tela inicial.</span></>:step==='dismissed'?<><Smartphone size={17}/><span>Para continuar, conclua a instalação. Toque no botão novamente e siga as instruções abaixo.</span></>:step==='manual'?<><Smartphone size={17}/><span>Siga os passos do seu aparelho abaixo. Depois, abra o app pelo ícone PokeTrainer.</span></>:<><ShieldCheck size={17}/><span>Instale primeiro. Depois conecte suas contas com o QR Code e o código do PC.</span></>}</div>
  </section>
  <section className="installation-instructions" aria-label="Como instalar">
   <h2>Como instalar no seu celular</h2>
   <article><span className="install-platform"><Smartphone size={20}/></span><div><h3>Android</h3><p>No Chrome, toque em <b>Instalar PokeTrainer</b> e confirme. Se a janela não aparecer, use o menu <b>⋮ → Instalar aplicativo</b> ou <b>Adicionar à tela inicial</b>.</p></div></article>
   <article><span className="install-platform"><Share size={20}/></span><div><h3>iPhone</h3><p>Abra esta página no <b>Safari</b>, toque em <b>Compartilhar → Adicionar à Tela de Início → Adicionar</b>. Mantenha <b>Abrir como App</b> ativado, se essa opção aparecer.</p></div></article>
   <div className="installation-next"><span>2</span><div><b>Abra pelo ícone PokeTrainer</b><p>Dentro do app instalado, escaneie o QR Code do computador e confirme o código para conectar suas contas.</p></div></div>
   {hasInvite&&<p className="installation-note">Seu QR Code foi recebido neste navegador. Se ele não aparecer no app instalado ou expirar, escaneie novamente dentro do app.</p>}
   {hasDevice&&<p className="installation-note">Já conectou pelo navegador? Se o app instalado pedir um novo pareamento, no PC abra <b>Configurações → Gerenciar aparelhos</b> e gere outro QR Code.</p>}
  </section>
  <footer><ShieldCheck size={13}/> Seus logins continuam no computador.</footer>
 </main>
}
