# SPEC-002 · Cancelar reserva

- **Situação:** implementada (DELETE /reservas/:id, testes CA-1 a CA-11)
- **Dono:** coordenação do curso

## Problema

A aula é cancelada ou muda de horário, mas a reserva continua na agenda. A sala fica presa: outros professores veem o horário ocupado e não conseguem reservar. Hoje só a secretaria desfaz uma reserva, por fora do sistema, e quem consulta a agenda não sabe se o horário está realmente livre.

## Quem usa

Professores (cancelam as próprias reservas; cerca de 80, algumas vezes por semana) e a administração do curso (cancela reserva de qualquer professor; uso esporádico).

## Critérios de aceite

**Contrato.** `DELETE /reservas/:id`, sem corpo. Identidade nos cabeçalhos `X-Usuario` (obrigatório, não vazio nem só espaços) e `X-Papel` (opcional; só o valor exato `admin`, em minúsculas, é administração — ausente ou qualquer outro valor, inclusive `Admin`, é professor). A administração também envia `X-Usuario`. A comparação de `responsavel` com `X-Usuario` é exata: caixa e espaços contam. Toda reserva tem `status`: `"ativa"` na criação e `"cancelada"` depois do cancelamento. `GET /reservas` lista só ativas; `GET /reservas?incluirCanceladas=true` lista ativas e canceladas; só o literal `true` liga o filtro — `TRUE`, `1` e qualquer outro valor se comportam como ausente. `id` válido casa com `^[1-9]\d*$`; qualquer outro (`0`, `-1`, `1.5`, `01`, `abc`) é 404. O id é estável e nunca reutilizado dentro da mesma instância: cancelar não remove o registro e o próximo id é `max(id) + 1`. Erros seguem `{ "erro": "..." }` e dizem o fato e a ação, como na skill `mensagem-de-erro`. Regra de negócio se testa na função pura (`test/reservas.test.js`); rota e cabeçalhos em `test/app.test.js`. Quando mais de uma regra se aplica, vence nesta ordem: 400 cabeçalho → 404 id → 403 permissão → 409 já cancelada → 409 já começou → 409 prazo. "Já começou" inclui `inicio` igual a `agora`.

**Precedência (cada linha é um teste).**

| Situação | Esperado |
|---|---|
| sem `X-Usuario` e `id: 999` | 400 |
| `id: 999` com `X-Usuario` | 404 |
| `prof.bruno` cancelando reserva já cancelada do `prof.ana` | 403 |
| `prof.bruno` cancelando reserva do `prof.ana` que começa em 1h | 403 |
| `prof.ana` cancelando reserva já cancelada cujo início já passou | 409 "Reserva já está cancelada" |

- **CA-1a** · Dado `agora = 2026-12-01T08:00:00-03:00` e uma reserva ativa `id: 1` do `prof.ana` no `lab-1` de `2026-12-01T11:00:00-03:00` a `2026-12-01T13:00:00-03:00`, quando ela envia `DELETE /reservas/1` com `X-Usuario: prof.ana` e sem `X-Papel`, então recebe 200 com a mesma reserva — `id`, `sala`, `inicio`, `fim` e `responsavel` inalterados — e `status: "cancelada"`.

- **CA-1b** · Dado o estado do CA-1a, mais uma reserva ativa `id: 2`, quando qualquer pessoa envia `GET /reservas`, então recebe 200 com `id: 2` (`status: "ativa"`) e sem nenhum item com `id: 1`; `GET /reservas?incluirCanceladas=TRUE` e `?incluirCanceladas=1` respondem como o padrão.

- **CA-1c** · Dado o mesmo estado, quando envia `GET /reservas?incluirCanceladas=true`, então recebe 200 com `id: 1` (`status: "cancelada"`) e `id: 2` (`status: "ativa"`).

- **CA-2** · Dado uma reserva ativa `id: 1` do `lab-1` de `2026-12-02T14:00:00-03:00` a `2026-12-02T16:00:00-03:00`, quando `prof.bruno` pede o mesmo horário, então recebe 409 (SPEC-001, CA-2); dada a mesma reserva já cancelada, o mesmo pedido — e também a sobreposição das `15:00:00-03:00` às `17:00:00-03:00` — recebe 201 com `id` diferente de 1. *Bloqueado até o Lab 3.*

- **CA-3** · Dado `agora = 2026-12-01T08:00:00-03:00` e uma reserva ativa `id: 1` do `prof.ana` de `2026-12-01T11:00:00-03:00` a `2026-12-01T13:00:00-03:00`, quando `prof.bruno` envia `DELETE /reservas/1` com `X-Usuario: prof.bruno` e `X-Papel: professor`, então recebe 403 com `{ "erro": "Apenas o responsável pela reserva ou um administrador pode cancelar: peça ao responsável pela reserva" }`; `GET /reservas` continua listando `id: 1` com `status: "ativa"`.

- **CA-4** · Dado o mesmo estado do CA-3, quando a administração envia `DELETE /reservas/1` com `X-Usuario: coordenacao` e `X-Papel: admin`, então recebe 200 com `id`, `sala`, `inicio`, `fim` e `responsavel` inalterados e `status: "cancelada"`.

- **CA-5** · Dado `agora = 2026-12-01T08:00:00-03:00` e uma reserva ativa do `prof.ana` marcada para `2026-12-01T09:00:00-03:00`, quando `prof.ana` envia o DELETE com `X-Usuario: prof.ana`, então recebe 409 com `{ "erro": "Só é possível cancelar até 2 horas antes do início: a sala continua reservada" }` e a reserva continua `"ativa"`; com `X-Usuario: coordenacao` e `X-Papel: admin` o resultado é o mesmo.

- **CA-6** · Dado `agora = 2026-12-01T08:00:00-03:00` e uma reserva ativa do `prof.ana` marcada para `2026-12-01T10:00:00-03:00`, quando ela cancela, então recebe 200: a borda de exatamente 2h é permitida. O mesmo vale com `inicio: "2026-12-01T13:00:00Z"`, que é o mesmo instante com outro offset.

- **CA-7** · Dado, na regra pura, uma reserva `id: 1` do `prof.ana` com `inicio: "2026-12-01T08:00:00-03:00"` e `agora = 2026-12-01T09:00:00-03:00`, quando ela pede o cancelamento, então recebe 409 com `{ "erro": "A reserva já começou e não pode ser cancelada: a sala continua reservada até o fim" }` e a reserva continua `"ativa"`; o mesmo vale quando `inicio` é exatamente igual a `agora`.

- **CA-8** · Dado uma reserva `id: 1` do `prof.ana` de `2026-12-01T11:00:00-03:00` a `2026-12-01T13:00:00-03:00` já cancelada, com `agora = 2026-12-01T08:00:00-03:00`, quando ela envia o DELETE de novo com `X-Usuario: prof.ana`, então recebe 409 com `{ "erro": "Reserva já está cancelada: consulte o histórico com GET /reservas?incluirCanceladas=true" }`; `GET /reservas?incluirCanceladas=true` contém exatamente um item com `id: 1`.

- **CA-9** · Dado que não existe reserva com `id: 999`, e que `0`, `-1`, `1.5`, `01` e `abc` não são ids válidos, quando `prof.ana` envia o DELETE com `X-Usuario: prof.ana`, então recebe 404 com `{ "erro": "Reserva não encontrada: confira o id em GET /reservas" }` em todos os casos.

- **CA-10** · Dado uma reserva ativa `id: 1`, quando chega `DELETE /reservas/1` sem `X-Usuario`, ou com `X-Usuario` vazio, ou só com espaços, então recebe 400 com `{ "erro": "Cabeçalho X-Usuario é obrigatório: envie quem está cancelando" }` e a reserva continua ativa.

- **CA-11** · Dado o estado do CA-3, quando `prof.ana` envia o DELETE com `X-Usuario: Prof.Ana` ou com `X-Usuario: prof.ana ` (espaço no fim), então recebe 403; quando envia com `X-Usuario: prof.ana` e `X-Papel: Admin`, então recebe 200, porque `Admin` não é administração.

## Fora de escopo

- Login e autenticação de verdade: os cabeçalhos são declaração, não prova de identidade.
- Remarcar reserva (trocar sala ou horário) e reabrir reserva cancelada.
- Reembolso, cobrança e notificação de cancelamento por e-mail ou WhatsApp.
- Cancelamento em massa e cancelamento automático de reserva não utilizada (no-show).
- Auditoria de quem cancelou e quando (`canceladaEm`, histórico de alterações).
- `GET /reservas/:id`, paginação, ordenação e filtros além de `incluirCanceladas` (por sala, por período etc.).
- Tratamento de erro inesperado (500) e mudança no `catch` atual de `src/app.js`.

## Riscos e perguntas

- `X-Papel: admin` pode ser falsificado por qualquer cliente; aceito no protótipo enquanto login está fora de escopo.
- O prazo é calculado sobre o instante absoluto (`inicio` em ISO 8601 com offset) e o `agora` injetado, nunca com `new Date()` dentro da regra.
- CA-2 depende do conflito de horário da SPEC-001 (CA-2, Lab 3); sem ele, o 201 passa por vacuidade. O conflito futuro precisa ignorar reservas canceladas.
- CA-7 não pode ser criado pela rota: `criarReserva` recusa início no passado (`src/reservas.js:27`) e o relógio de `test/app.test.js` é fixo. Por isso ele se testa na regra pura, com dois `agora` diferentes.
- O servidor de `test/app.test.js` é único para todos os testes: use o `id` devolvido pelo POST, nunca `length`, para um cancelamento não quebrar outro teste.
- O `catch` de `src/app.js` transforma qualquer exceção em "JSON inválido no corpo da requisição"; erro de cancelamento não pode cair ali.
- Reservas canceladas ficam em memória como as demais: reiniciar o servidor apaga o histórico e os ids recomeçam — "nunca reutilizado" vale dentro da mesma instância. O soft delete deixa buracos apenas na listagem (1, 3, 4…), não no armazenamento.

---

Conferência antes de aprovar:

- [ ] Todo critério vira um teste automático sem interpretação
- [ ] Há pelo menos um caso de erro e um caso de borda
- [ ] "Fora de escopo" tem pelo menos um item
- [ ] Nenhuma pergunta aberta bloqueia o primeiro critério

- **CA-12** (desafio Lab 4) · A secretaria cancela qualquer reserva: `X-Papel: secretaria`
  tem a mesma permissão de cancelamento que `admin`, respeitados prazo e precedência.
