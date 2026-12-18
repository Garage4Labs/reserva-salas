# L-03 · Critério de aceite ficou como TODO e o defeito seguiu no código

- **Data e lab:** 13/11, Lab 1 (fechado só em 18/12/2026, fora de ordem)
- **Ferramenta e modelo:** [preencher: ferramenta e modelo usados na aula]

**O que aconteceu (com evidência):** a SPEC-001 definia o CA-3 (reserva com início no passado devolve 400; início exatamente agora é aceito), mas `src/reservas.js` ficou só com o comentário `// TODO CA-3 (SPEC-001)...` e `test/reservas.test.js` sem o teste do critério. O defeito continuou no código: reserva no passado era aceita com 201. O lab só fechou em 18/12/2026, no PR #4, escrevendo o teste primeiro (falhou: 201 em vez de 400) e depois a regra `inicio < agora` — suíte 10/10 na época.

**Esperado:** nenhum critério sem teste (regra do `AGENTS.md`): o Lab 1 deveria terminar com o teste do CA-3 falhando, a correção mínima e a suíte verde, sem TODO de critério no código entregue.

**Por que aconteceu:** o TODO funcionou como falsa sensação de entrega — o critério estava "registrado" no código, mas nada no fluxo cobrava o fechamento: sem teste, o CI passava verde mesmo com o defeito presente.

**Sugestão:** tratar TODO que cita critério de aceite como portão: antes do PR, procurar `TODO` ligado a CA/SPEC no diff; critério citado sem teste correspondente devolve BLOQUEADO no revisor, igual a critério sem teste.

**Virou regra?** parcialmente: a regra "nenhum critério sem teste" já está no `AGENTS.md` e o revisor já bloqueia critério sem teste; falta o portão explícito sobre TODO de critério no diff — [preencher: decisão do grupo se entra no revisor.md/fluxo.yaml]
