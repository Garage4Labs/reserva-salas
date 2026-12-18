# L-04 · Teste agrupado e horário de teste confortável escondem borda

- **Data e lab:** 18/12/2026, revisão de cobertura pós-entrega
- **Ferramenta e modelo:** Muse (ferramenta gratuita; custo zero registrado no diário)

**O que aconteceu (com evidência):** a suíte estava verde com 32 testes, mas três
defeitos seguiam no código. (1) A agenda do dia trocava o dia da reserva noturna:
`criarReserva` convertia `inicio`/`fim` para UTC com `toISOString()`, então uma
reserva às 22h de 08/12 em `-03:00` era guardada como 09/12T01:00Z e aparecia na
agenda do dia seguinte — contra o risco registrado na própria SPEC-003. Os testes
de agenda usavam horários diurnos, em que a conversão não muda o dia. (2) `pessoas`
inválido (`0`, `-1`, `1.5`, texto) era aceito com 201: só a comparação com a
capacidade existia. (3) `GET /reservas?sala=lab-9` devolvia lista vazia silenciosa,
indistinguível de sala existente sem reservas. Além disso, a tabela de precedência
da SPEC-002 estava provada num teste só, com várias afirmações juntas: se uma linha
quebrasse, o nome do teste não dizia qual.

**Esperado:** cada linha da tabela de precedência como um teste próprio; borda de
fuso testada com horário noturno; entrada inválida recusada com mensagem que diz o
formato; filtro por sala inexistente devolvendo 404 citando a sala.

**Por que aconteceu:** os testes foram escritos a partir dos critérios, mas com os
valores "confortáveis" do caminho feliz (horário comercial, `pessoas` válido ou
ausente, sala existente). Critério coberto não é o mesmo que borda coberta.

**Sugestão:** ao escrever teste de critério que envolve data/hora, incluir um caso
noturno e um de virada de dia; ao testar campo opcional, testar também o valor
inválido; tabela em SPEC vira um teste por linha, com o nome citando a linha.

**Virou regra?** sim: `docs/fluxo.yaml` (etapa `construcao`) passou a exigir borda
de fuso/virada de dia e valor inválido de campo opcional nos testes; a revisão que
encontrou os defeitos ficou registrada em `docs/revisoes/` e o plano em
`docs/planos/`. Suíte foi de 32 para 59 testes, com os 6 testes novos dos defeitos
falhando antes da correção.
