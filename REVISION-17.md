# PokeTrainer — revisão 17

- Contas em uma única coluna, uma abaixo da outra, em todos os tamanhos de tela.
- Saldo completo de ouro e gemas rosas por conta, separado dos ganhos da sessão.
- Duas barras independentes de XP: Pokémon e treinador, com nível, progresso e XP restante.
- As barras animam mudanças confirmadas e respeitam a opção de animações e movimento reduzido. Dados ausentes aparecem como aguardando, sem porcentagens inventadas.
- As quatro imagens principais carregam imediatamente; listas maiores de capturas continuam com carregamento sob demanda.

Inclui as correções da revisão 16: horários originais dos avisos com segundos no fuso de Brasília, indicação de valor recebido ou bruto quando informado pelo jogo, e abertura sem animação da Pokébola.

A atualização complementar do PC foi instalada na máquina do desenvolvedor, com os mesmos perfis e pareamento. Usa um único registro confirmado por transação para evitar avisos separados de crédito e valor bruto.

Validação: build Vite, testes de horários/atualizações, regressões do leitor de vendas e worker, testes nativos e navegador WebView2 com quatro contas fictícias em 320, 360, 390 e 430 pixels.
