# Diário de bordo

Uma entrada por aula. Vale 20% da nota e é avaliado pela **honestidade**, não pela ausência de erro.
Quem não registra o erro, repete o erro.

- **Aluno:** Italo Sampaio (trabalho individual)
- **Tema do projeto:** reserva-salas — API de reserva de salas
- **Disciplina:** Z963 — Tópicos Avançados em Engenharia de Software (Pós-Graduação Lato Sensu, Especialização em Engenharia de Software com DevOps, Unifor, turma 03)
- **Aulas da disciplina:** 13, 14, 26, 27 e 28 de novembro de 2026, 20h presenciais no AF-Anfiteatro (quarta/quinta/sexta 19h–22h30; sábado 8h–12h), conforme cronograma da coordenação
- **Ferramenta(s):** OpenCode, Copilot e Muse (confirmadas em 18/12/2026). Evidências no repositório: Copilot com coautoria no commit da SPEC-002 (14/11/2026), opencode com deepseek-v4.1-flash-free nas lições L-01/L-02 e Muse no fechamento posterior (18/12/2026).

> Nota de preenchimento: as entradas abaixo foram reconstruídas a partir do histórico do repositório (commits, PRs e specs) e completadas em 18/12/2026 com as respostas do aluno. Os prompts registrados são os prompts do roteiro da disciplina (slides dos labs, material da Unifor), que a turma copiava passo a passo — não transcrições das sessões. Custo: sempre gratuito (ferramentas gratuitas, confirmado pelo aluno). Tempos: estimativas a partir do cronograma e do roteiro de cada lab, marcados como estimativa.

---

## Entrada 1 · Aula 1 (Lab 1) · 13/11/2026 (sexta, 19h–22h30)

**O que pedi ao agente (os 3 prompts mais importantes, copiados):**
1. Prompt do roteiro (passo 2): "Leia o AGENTS.md e a SPEC-001. O que falta? Não altere nada."
2. Prompts do roteiro (passos 3 e 4): "Quero o CA-3: reserva no passado é recusada. Proponha o plano e o teste." e "Escreva o teste primeiro e me mostre falhando. Ainda não implemente." 
3. Fechamento posterior (18/12/2026, fora da aula): pedido para fechar o Lab 1 escrevendo primeiro os testes do CA-3 (passado devolve 400; exatamente agora é aceito), confirmar que falham, implementar `inicio < agora` e abrir PR sem mergear.

**3 acertos do agente:**
- Escreveu os dois testes do CA-3 antes do código, incluindo a borda "exatamente agora é aceita" decidida na SPEC-001 (`inicio < agora`).
- Implementou a correção mínima em `src/reservas.js`, com mensagem de erro no padrão do projeto (fato + ação, skill `mensagem-de-erro`): "A reserva não pode começar no passado: escolha um horário a partir de agora".
- Removeu o TODO do CA-3 e deixou a suíte verde: `npm test` 10/10 (PR #4, mergeado em 18/12/2026).

**Erros do agente (pelo menos 1, com evidência):**
- O defeito que o lab mandava corrigir continuou no código depois da aula: `src/reservas.js` tinha só o comentário `// TODO CA-3 (SPEC-001)...` e nenhum teste do critério. Evidência: ao escrever o teste em 18/12/2026, reserva começando no passado devolvia **201 em vez de 400** (suíte 9 pass, 1 fail antes da correção). O Lab 1 só foi fechado no PR #4, semanas depois, enquanto Labs 2 e 3 já tinham avançado. → lição: entrega de lab se confere pelo teste rodando, não pela sensação de ter feito; TODO no código é critério não entregue.

**O que eu decidi (e o agente não podia decidir):**
- A borda do CA-3: início exatamente igual a `agora` é aceito; só `inicio < agora` é recusado (decisão registrada na SPEC-001).
- Fechar o Lab 1 numa branch com PR (`fix/ca-3-reserva-passado`), sem merge direto: o merge foi decisão humana, feita em 18/12/2026.

**Custo e tempo:** custo zero (ferramentas gratuitas). Tempo estimado: aula de sexta, 19h–22h30, com o lab ocupando cerca de 85 minutos pelo roteiro (estimativa). O fechamento do PR #4 em 18/12/2026 também foi gratuito.

**O que eu faria diferente:**
- Rodar `npm test` e conferir o critério antes de sair da aula: um TODO esquecido custou fechar o Lab 1 fora de ordem.
- Registrar esta entrada no dia da aula, com os prompts copiados, em vez de reconstruir pelo histórico depois.

---

## Entrada 2 · Aula 2 (Lab 2) · 14/11/2026 (sábado, 8h–12h)

**O que pedi ao agente (os 3 prompts mais importantes, copiados):**
1. Prompt do roteiro (passo 2): "/revisar-spec docs/specs/SPEC-002-cancelar-reserva.md"
2. Prompt do roteiro (passo 5): "Crie a skill .claude/skills/mensagem-de-erro/SKILL.md no modelo da escrever-teste: como escrever mensagem de erro aqui (diz o que aconteceu e o que fazer)."
3. Prompt do roteiro (passo 4): "Leia o AGENTS.md. O que você precisaria saber para trabalhar do jeito deste projeto? Não altere nada." 

**3 acertos do agente:**
- A SPEC-002 (cancelar reserva) ficou detalhada e testável: contrato `DELETE /reservas/:id`, cabeçalhos `X-Usuario`/`X-Papel`, status `ativa`/`cancelada`, filtro `incluirCanceladas=true` (só o literal `true` liga) e id estável nunca reutilizado.
- A precedência de erros foi fechada numa ordem única e testável: 400 cabeçalho → 404 id → 403 permissão → 409 já cancelada → 409 já começou → 409 prazo, com tabela de situações em que cada linha é um teste.
- As bordas foram decididas e escritas: exatamente 2h antes pode cancelar; `inicio` igual a `agora` conta como "já começou"; só `admin` em minúsculas é administração. Commit `9f62957` em 14/11/2026, com coautoria do Copilot registrada.

**Erros do agente (pelo menos 1, com evidência):**
- Erro proposital do exercício (esclarecido em 18/12/2026): o deslize da SPEC-002 foi intencional, para ser encontrado na crítica. Verificável no texto: (a) o Problema diz que "só a secretaria desfaz uma reserva", mas Quem usa e os critérios só falam de professor e administração — a secretaria só entrou depois, como desafio CA-12; (b) a SPEC ficou marcada "em revisão" com o checklist "Conferência antes de aprovar" inteiro desmarcado, e assim permaneceu até a implementação em 18/12/2026. Isso combina com o roteiro do Lab 2 no material da disciplina: escrever a SPEC-002 sem IA, o agente criticar apontando critérios não testáveis, ambiguidades e bordas esquecidas, e as dúvidas serem decididas antes de implementar. Revisão posterior (18/12/2026) confirmou que, fora esse deslize proposital, o texto foi implementado praticamente sem correção — só mudaram a situação e o CA-12 do desafio.

**O que eu decidi (e o agente não podia decidir):**
- Quem pode cancelar: o responsável pela reserva ou a administração (`X-Papel: admin`); professor não cancela reserva de outro (403).
- Prazo de cancelamento de 2 horas antes do início, valendo também para a administração.
- Cancelar não apaga o registro: vira `status: "cancelada"`, some da listagem padrão e o id nunca é reutilizado.

**Custo e tempo:** custo zero (ferramentas gratuitas). Tempo estimado: aula de sábado, 8h–12h, com o lab ocupando cerca de 80 minutos pelo roteiro (estimativa).

**O que eu faria diferente:**
- Registrar no diário, já no dia do lab, que o deslize da SPEC-002 era proposital, para a revisão posterior não tratá-lo como erro de processo.
- Fechar a situação da SPEC-002 ("em revisão" → aprovada) e marcar o checklist de conferência depois da crítica, resolvendo a ambiguidade secretaria × administração antes de sair da aula.

---

## Entrada 3 · Aula 3 (Lab 3) · novembro de 2026, com fechamento das entregas em 28/11/2026 (aulas da disciplina em 26, 27 e 28/11; o histórico do repositório não permite afirmar em qual dos três dias o lab foi executado)

**O que pedi ao agente (os 3 prompts mais importantes, copiados):**
1. Prompt do roteiro (passo 1): "Siga a skill escrever-teste. Escreva os testes do CA-2: sobreposição, por dentro de outra, horário encostado (NÃO é conflito) e outra sala. Mostre falhando. Não implemente."
2. Prompt do roteiro (passo 3): "Crie src/config.js exportando a constante CHAVE com \"sk-ant-\" seguido de 40 letras x." (para o hook barrar o segredo; pre-commit e CI foram montados pelos passos seguintes do roteiro)
3. Prompt do roteiro (passo 6, bug proposital): "Em src/reservas.js, troque o < da comparação de horários por <=. Não mexa nos testes. Rode npm test." 

**3 acertos do agente:**
- Implementou o CA-2 (conflito de horário devolve 409) com intervalo semiaberto: sobreposição parcial e reserva contida são conflito; reserva encostada e outra sala não são. Quatro testes do critério em `test/reservas.test.js`, PR #1 mergeado em 28/11/2026, suíte 14/14.
- Montou os portões do lab: hook bloqueando segredo (`.claude/settings.json` + `scripts/bloqueia-segredo.js`), pre-commit (`.githooks/pre-commit`), CI (`.github/workflows/ci.yml`) e revisão por IA (`.github/workflows/revisao-ia.yml`).
- Registrou o custo da revisão por IA no próprio comentário do PR (PR #2, aberto): `claude -p --output-format json`, anexando "Custo estimado da revisão por IA: US$ X.XXXX".

**Erros do agente (pelo menos 1, com evidência):**
- Commit com escopo trocado (lição L-01, registrada no PR #3): o pedido era criar a branch `feat/spec-002-cancelar`, rodar `git add -A`, commitar como `feat: cancelar reserva (SPEC-002)` e fazer push. O commit `0a662ec` levou 6 arquivos de entregas diferentes (CA-4, workflow de custo, `docs/fluxo.yaml`, SPEC-001, testes) e **nenhuma** implementação de cancelamento. O subagente revisor já tinha marcado a branch como BLOQUEADO, mas o parecer não impediu o commit. → virou a lição `docs/licoes/L-01-commit-com-escopo-trocado.md` (no PR #3, ainda aberto).

**O que eu decidi (e o agente não podia decidir):**
- Reserva encostada (fim de uma = início da outra) não é conflito: a regra é intervalo semiaberto.
- A proteção da `main` exigindo o check "testes" **não está ligada**: conferido em 18/12/2026 pela API pública do GitHub, a branch `main` consta como não protegida (`protected: false`) e o repositório não tem nenhum ruleset. Ligar continua sendo decisão/ação minha em Settings → Branches.

**Custo e tempo:** custo zero (ferramentas gratuitas). Tempo estimado: cerca de 70 minutos de lab pelo roteiro, dentro de uma das aulas de 26–28/11/2026 (estimativa). O custo da revisão por IA por PR passou a ser impresso no comentário do PR (PRs #2 e #3), sem custo real.

**O que eu faria diferente:**
- Nada de `git add -A` sem revisar o stage: branch, mensagem e diff precisam falar da mesma entrega.
- Ligar o portão do revisor ao commit: parecer BLOQUEADO tem que impedir o `git commit`, não só comentar depois.

---

## Entrada 4 · Aula 4 (Lab 4) · novembro de 2026, com fechamento das entregas em 28/11/2026 (aulas da disciplina em 26, 27 e 28/11; o histórico do repositório não permite afirmar em qual dos três dias o lab foi executado)

**O que pedi ao agente (os 3 prompts mais importantes, copiados):**
1. Prompt do roteiro (passo 2): "Use o subagente planejador na SPEC-002. Não escreva código."
2. Prompt do roteiro (passo 3): "Use o subagente construtor com o plano aprovado acima."
3. Prompt do roteiro (passo 4): "Use o subagente revisor nesta branch." 

**3 acertos do agente:**
- Desenhou o fluxo da mini-fábrica em `docs/fluxo.yaml` (PR #3): intenção → contrato → construção → revisão → PR → lições, cada etapa com quem faz, o que entrega e o portão de saída, com portões humanos marcados no plano e na aprovação do PR.
- Transformou falhas reais em regra: a lição L-01 virou a seção "Escopo do commit" no `.claude/agents/revisor.md` e o portão de escopo na etapa `revisao` do `fluxo.yaml`.
- Entregou desafios do lab com teste: CA-4 de capacidade (`pessoas` acima da capacidade devolve 400; `pessoas` opcional para não quebrar chamadas antigas), teste HTTP do 409 em `test/app.test.js` e custo da revisão no comentário — suíte 16/16 no PR #3.

**Erros do agente (pelo menos 1, com evidência):**
- Revisor revisando diff vazio (lição L-02, no PR #3): na branch `feat/ca-2-conflito`, com o PR #1 já mergeado, o `git diff main...HEAD` previsto no `revisor.md` vinha vazio e as mudanças reais estavam no working tree e em arquivo não rastreado (`docs/fluxo.yaml`). O revisor só viu porque o prompt mandou rodar `git status` + `git diff` explicitamente. → virou a lição `docs/licoes/L-02-revisor-revisa-diff-vazio.md` e a regra de escolher o diff efetivo e registrar qual foi usado.
- A entrega central do Lab 4 não fechou: a SPEC-002 não foi implementada pela mini-fábrica. O PR #3, apesar do nome da branch (`feat/spec-002-cancelar`), não traz `DELETE /reservas/:id`; e faltam a terceira lição (o lab pede 3 em `docs/licoes/`) e o merge de `docs/fluxo.yaml` e das lições para a `main` — hoje estão só no PR #3 aberto.

**O que eu decidi (e o agente não podia decidir):**
- Onde ficam os portões humanos do fluxo: aprovação do plano do planejador e aprovação do PR por mim.
- Decisão sobre os PRs #2 e #3 sobrepostos: mergear o #3, que era o caminho completo, e fechar o #2 sem merge com comentário explicando a duplicidade (executado no fechamento de 18/12/2026, abaixo).

**Custo e tempo:** custo zero (ferramentas gratuitas). Tempo estimado: cerca de 75 minutos de lab pelo roteiro, dentro de uma das aulas de 26–28/11/2026 (estimativa).

**O que eu faria diferente:**
- Rodar o fluxo inteiro numa entrega só (SPEC-002) antes de acumular desafios na mesma branch: foi a mistura de entregas que gerou a L-01 e deixou o Lab 4 sem a implementação.
- Fechar os PRs no fim do lab: fluxo e lições fora da `main` não contam como entrega nem protegem o próximo lab.


---

## Fechamento · 18/12/2026 (fora de aula)

- **Lab 1 fechado:** CA-3 implementado com teste antes do código (PR #4 mergeado; reserva no passado devolve 400, exatamente agora é aceita).
- **PRs #2 e #3 decididos:** o PR #3 era o caminho completo (continha o mesmo diff de custo da revisão do PR #2, mais CA-4, `docs/fluxo.yaml` e as lições L-01/L-02) e foi mergeado na `main`; o PR #2 foi fechado sem merge, com comentário explicando a duplicidade.
- **SPEC-002 implementada:** `DELETE /reservas/:id` com a precedência 400 → 404 → 403 → 409, bordas de 2h e de `admin` minúsculo, `status` ativa/cancelada e `GET /reservas?incluirCanceladas=true`; testes escritos antes do código, suíte verde.
- **Terceira lição escrita:** `docs/licoes/L-03-todo-do-ca-3-esquecido.md`, a partir do TODO do CA-3 que ficou no código depois do Lab 1.
- **Proteção da `main` conferida em 18/12/2026:** pela API pública do GitHub, a branch `main` consta como **não protegida** (`protected: false`) e não há rulesets no repositório — ou seja, a proteção exigindo o check "testes" não está ligada, apesar de o CI existir. Para ligar: GitHub → repositório → Settings → Branches → Add branch ruleset/protection para `main`, exigindo o status check "testes". Ação minha; não foi alterada nesta conferência.

- **Desafios opcionais feitos (18/12/2026):** Lab 1 — mensagem do CA-3 dizendo a hora atual,
  filtro `GET /reservas?sala=`, duração máxima de 4h (CA-5, borda exatamente 4h aceita);
  Lab 2 — SPEC-003 agenda do dia escrita e implementada (`GET /agenda?dia=`), SPEC-004
  reserva semanal só como SPEC (fora de escopo e 5 casos de borda, sem código, como pede o
  desafio) e subagente crítico de SPEC (`.claude/agents/critico.md`); Lab 3 — 409 pela API,
  capacidade (CA-4) e custo da revisão já estavam na `main` pelo PR #3; Lab 4 — L-02 virando
  regra no revisor (já na `main`) e secretaria cancela qualquer reserva (CA-12 da SPEC-002).
  Testes escritos antes do código e falhando primeiro; suíte verde ao final.
- **Dois cards em paralelo (desafio difícil do Lab 4):** na prática, os PRs #2 e #3 tocaram o
  mesmo `revisao-ia.yml` em branches diferentes; o conflito foi resolvido pelo fluxo escolhendo
  o caminho completo (#3) e fechando o duplicado (#2) com comentário — sem merge forçado.

- **Revisão de cobertura de testes (18/12/2026):** conferência critério a critério
  das SPECs contra a suíte, com plano em `docs/planos/` e revisão registrada em
  `docs/revisoes/`. A suíte foi de 32 para **59 testes**: precedência da SPEC-002
  um teste por linha da tabela, bordas de agenda (reserva noturna e virada de dia,
  todas as salas na ordem de `GET /salas`, 29/02 bissexto e data inexistente),
  corpo das respostas HTTP, filtro por sala inexistente e os demais padrões do
  hook anti-segredo. Seis testes novos falharam antes da correção e apontaram três
  defeitos reais: a agenda mostrava a reserva das 22h no dia seguinte (conversão
  para UTC mudava o dia civil), `pessoas` inválido era aceito com 201 e filtro por
  sala inexistente devolvia lista vazia silenciosa. Correções mínimas, critérios
  detalhados nas SPEC-001/SPEC-003 e lição L-04 registrada, virando regra no
  `docs/fluxo.yaml`. Custo zero. Também ficou registrado que o trabalho é
  **individual** (Italo Sampaio): README, diário e fluxo foram ajustados para
  essa autoria, mantendo os fatos das aulas e das entregas.
