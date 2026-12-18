# reserva-salas · entrega individual

API de reserva de salas construída nos labs da disciplina
**Z963 — Tópicos Avançados em Engenharia de Software** (Unifor, pós em
Engenharia de Software com DevOps, turma 03), a partir do projeto-modelo
da disciplina.

**Aluno:** Italo Sampaio (trabalho individual).
**Ferramentas:** OpenCode, Copilot e Muse — custo zero.

## Números

- **59 testes, todos verdes** (`npm test`), sem nenhuma dependência
  (Node.js 20+, só biblioteca padrão)
- **Custo zero** nas sessões com agentes
- 4 labs entregues e os desafios opcionais feitos (ver abaixo)

## Como rodar

```bash
node --version   # Node.js 20 ou mais novo; não há nada para instalar
npm test         # roda a suíte (59 testes)
npm start        # sobe a API em http://localhost:3000
npm run hooks:git  # liga o hook que bloqueia segredo e teste quebrado
```

Testar na mão (outro terminal):

```bash
curl http://localhost:3000/salas
curl -X POST http://localhost:3000/reservas -H "content-type: application/json" \
  -d '{"sala":"lab-1","inicio":"2030-03-11T14:00:00-03:00","fim":"2030-03-11T16:00:00-03:00","responsavel":"prof.ana"}'
```

No Windows PowerShell, `curl` não é o curl de verdade; use
`Invoke-RestMethod` com o mesmo corpo.

## O que foi construído

- **Lab 1 — reservar sala (SPEC-001):** CA-1, CA-2 e CA-3 fechados,
  incluindo reserva no passado recusada com 400 (início exatamente agora
  é aceito), com teste escrito antes do código.
- **Lab 2 — cancelar reserva (SPEC-002):** SPEC escrita e
  criticada pelo agente, sem código; skill `mensagem-de-erro` criada e
  `AGENTS.md` atualizado com as convenções do projeto.
- **Lab 3 — conflito e portões:** conflito de horário devolve 409
  (horário encostado e outra sala não são conflito), hook anti-segredo,
  pre-commit, CI e revisão por IA com custo registrado no PR.
- **Lab 4 — mini-fábrica:** SPEC-002 implementada pelo fluxo
  planejador → construtor → revisor (`docs/fluxo.yaml`), com
  `DELETE /reservas/:id`, precedência de erros 400 → 404 → 403 → 409 e
  as bordas de 2h e `admin` minúsculo. Lições registradas em
  `docs/licoes/` (L-01 a L-04), virando regra no revisor e no fluxo.
- **Desafios opcionais:** mensagem do CA-3 com a hora atual, filtro
  `GET /reservas?sala=`, duração máxima de 4h, agenda do dia
  (`GET /agenda?dia=`, SPEC-003), reserva semanal só como SPEC
  (SPEC-004), subagente crítico de SPEC, 409 pela API, capacidade da
  sala (CA-4), secretaria cancela qualquer reserva (CA-12) e o caso dos
  dois cards em paralelo resolvido pelo fluxo.

## Onde está cada coisa

| Arquivo | Para que serve |
|---|---|
| `AGENTS.md` | Contexto do projeto para qualquer agente |
| `docs/specs/` | SPEC-001 a SPEC-004 e o modelo de SPEC |
| `diario/DIARIO.md` | Diário de bordo: prompts, acertos, erros e custo por aula |
| `docs/fluxo.yaml` | Fluxo da mini-fábrica, com os portões |
| `docs/licoes/` | Lições L-01 a L-04 |
| `docs/revisoes/`, `docs/planos/` | Revisões e planos registrados como evidência do processo |
| `.claude/agents/` | Subagentes planejador, construtor, revisor e crítico |
| `.claude/skills/` | Skills do projeto (escrever-teste, mensagem-de-erro) |
| `.githooks/pre-commit`, `scripts/bloqueia-segredo.js` | Portões contra segredo |
| `.github/workflows/` | CI e revisão por IA |
