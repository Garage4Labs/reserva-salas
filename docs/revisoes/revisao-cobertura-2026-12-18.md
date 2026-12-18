# Revisão de cobertura · 18/12/2026

Revisão critério a critério das SPECs contra a suíte, depois da entrega dos labs.
Plano em `docs/planos/plano-cobertura-testes-2026-12-18.md`.

## O que já estava provado

- SPEC-001 CA-1 a CA-5 na regra pura, com bordas de encostado, outra sala,
  exatamente agora, capacidade no limite e duração de exatamente 4h.
- SPEC-002 CA-1 a CA-12 na regra e pela rota, incluindo `incluirCanceladas`
  só com o literal `true`, ids inválidos e comparação exata de usuário/`admin`.
- SPEC-003 agenda agrupada por sala, sem canceladas e sem outro dia; dia
  inválido devolvendo 400.
- Hook anti-segredo bloqueando chave e escrita em `.env`, deixando passar
  código normal e `.env.exemplo`.

## Lacunas encontradas e fechadas

| Lacuna | Teste novo | Resultado antes da correção |
|---|---|---|
| Tabela de precedência da SPEC-002 provada num teste só | um teste por linha + secretaria exata + não-mutação | passava (cobertura existia, sem nome por linha) |
| Agenda com reserva noturna (22h `-03:00`) | SPEC-003 CA-5, regra e rota | **falhou**: aparecia no dia seguinte |
| Agenda sem sala vazia | SPEC-003 CA-1, todas as salas na ordem de `GET /salas` | **falhou**: sala sem reserva não aparecia |
| `pessoas` inválido | SPEC-001 CA-4, regra e rota | **falhou**: `0`, `-1`, `1.5` e texto eram aceitos com 201 |
| Filtro por sala inexistente | SPEC-003 CA-4 pela rota | **falhou**: lista vazia silenciosa, sem 404 |
| Corpo das respostas HTTP | `GET /salas` completo, erros com `{ erro }`, rota/método sem rota | passava |
| Outros padrões do hook | AWS, GitHub, Google, chave privada, `sk-proj-`, `.pem`, `id_rsa`, MultiEdit, `--tudo` | passava |

## Correções

1. `inicio`/`fim` ficam registrados como pedidos, com o fuso — sem converter
   para UTC (era a conversão que mudava o dia civil da reserva noturna).
2. Agenda monta todas as salas na ordem de `GET /salas`, vazias como `[]`,
   e ordena por instante de início.
3. `pessoas`, quando informado, precisa ser inteiro maior que zero (400
   dizendo o formato); a capacidade continua valendo depois disso.
4. `GET /reservas?sala=` de sala inexistente devolve 404 citando a sala.

Critérios detalhados nas SPEC-001 (CA-4) e SPEC-003 (CA-1, CA-4, CA-5, CA-6).
Suíte final: **59 testes, todos verdes**; `npm run segredos` limpo.
A lição que fica é a L-04: critério coberto não é borda coberta.
