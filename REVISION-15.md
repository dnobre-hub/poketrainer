# PokeTrainer — revisão 15

- A revisão exibida vem do mesmo arquivo da versão publicada. A atualização aguarda o novo service worker e preserva o pareamento.
- Contadores mostram números completos e animam somente ganhos confirmados. Reinícios de sessão zeram os valores imediatamente.
- Consulta mais frequente enquanto o app está visível, com redução de atividade em segundo plano e reconexão gradual.
- Avisos com imagens originais do jogo, nomes em português e horário. Entregas simultâneas são deduplicadas.
- Cartões, totais e configurações com espaçamento consistente em telas de 320 a 430 pixels.

Validação: `npm run build` e `node --test tests/mobile-revision.test.mjs`.

As imagens em `drops/` são provenientes do jogo; as URLs originais estão em `drops/sources.json`. PokeTrainer é um projeto independente.
O recebimento em segundo plano depende da permissão de notificações, da conexão do aparelho e do PC ligado.
