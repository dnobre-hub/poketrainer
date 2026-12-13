# PokeTrainer — revisão 16

- Removida a animação de abertura da Pokébola; o aplicativo segue diretamente para as contas ou o pareamento.
- Os avisos mostram hora, minuto e segundo no fuso de Brasília.
- Quando o evento informa o horário original, a entrega posterior da notificação não muda esse horário.
- Vendas distinguem valor recebido e preço bruto quando esses campos são informados pelo jogo.

A correção no leitor do PC usa um único comprovante do histórico de vendas para cada transação. A confirmação de crédito ao vivo solicita uma atualização do histórico e não cria uma segunda notificação. Essa parte exige atualizar e reiniciar o hub no PC.

Validação: build Vite; testes de horário e atualização; testes do leitor de vendas com valores líquido/bruto, replay, transações distintas e horários atrasados; worker Web Push e integração nativa com dados fictícios.
