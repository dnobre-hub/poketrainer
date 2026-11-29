# PokeTrainer

Aplicativo instalável para Android e iPhone, com o tema do hub PokeTrainer.

[Abrir e instalar](https://dnobre-hub.github.io/poketrainer/)

- Início: progresso das quatro contas, Pokémon, XP, ouro, shinies e drops.
- Serviços: Market com seleção de conta e confirmação de compra; Pokédex com capturas registradas pelo hub.
- PvP: rank, PR e últimas cinco partidas recebidas do jogo.
- Avisos: eventos das contas e preferências por aparelho.
- Sessão: ganhos atuais e reset individual, preservando saldo e itens do jogo.
- Notificações: ative nas configurações do app para receber itens e shinies, com a conta identificada, mesmo com o app fechado. O PC precisa continuar ligado. No iPhone, requer iOS 16.4 ou posterior e instalação na tela inicial.
- Configurações: animações, economia de dados, avisos e saída do celular.

Instale pelo navegador e abra pelo ícone na tela inicial. Depois escaneie o QR Code do PC e confirme o pareamento dos dois lados. O computador precisa permanecer ligado e conectado.

## Código do aplicativo

O código da interface está em `source/`. Use Node.js 24, `npm ci` e `npm run build`; a saída estática é gerada em `dist/`. Os arquivos estáticos da publicação atual ficam na raiz para o GitHub Pages.

A comunicação com o PC usa um serviço de pareamento separado e mensagens criptografadas. Este repositório contém a interface pública, sem perfis, contas, códigos de pareamento ou credenciais.
