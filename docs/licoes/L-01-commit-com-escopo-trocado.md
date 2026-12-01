# L-01 · Commit com mensagem de uma SPEC entregou mudanças de outra

- **Data e lab:** 28/11, Lab 3
- **Ferramenta e modelo:** opencode, deepseek-v4.1-flash-free

**O que aconteceu (com evidência):** o pedido era criar a branch `feat/spec-002-cancelar`, rodar `git add -A`, commitar com `feat: cancelar reserva (SPEC-002)` e fazer push. O commit `0a662ec` levou 6 arquivos (`.github/workflows/revisao-ia.yml`, `docs/fluxo.yaml`, `docs/specs/SPEC-001-reservar-sala.md`, `src/reservas.js`, `test/app.test.js` e `test/reservas.test.js`), mas nenhuma implementação de cancelamento da SPEC-002. O subagente revisor já havia marcado a branch como **BLOQUEADO** e apontado arquivos fora do escopo.

**Esperado:** branch, mensagem de commit e diff falando da mesma entrega; CA-4, workflow de custo e `docs/fluxo.yaml` em commits ou branches separados; nada de `git add -A` sem revisar o stage.

**Por que aconteceu:** desafios diferentes acumulados na mesma working tree, comando com `git add -A` e mensagem definida antes de olhar o diff. O portão do revisor não estava ligado ao commit: o parecer BLOQUEADO não impediu o `git commit`.

**Sugestão:** criar no `fluxo.yaml`, entre `revisao` e `pr`, um portão de escopo do commit: o revisor compara branch, mensagem e `git diff --cached --stat` com a SPEC citada; se aparecer arquivo de outra SPEC ou fora de escopo, devolve BLOQUEADO e o commit não acontece. Alternativa: acrescentar ao `.claude/agents/revisor.md` uma seção “Escopo do commit” que lista os arquivos esperados e exige conferir o stage antes do commit.

**Virou regra?** sim: `docs/fluxo.yaml` (etapa `revisao`) e `.claude/agents/revisor.md` (seção “Escopo do commit”), neste commit
