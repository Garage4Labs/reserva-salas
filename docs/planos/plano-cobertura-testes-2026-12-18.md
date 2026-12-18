# Plano · revisão de cobertura de testes (18/12/2026)

Objetivo: conferir, critério a critério, se a suíte prova o que as SPECs prometem —
incluindo bordas — e registrar o processo como evidência.

## Ordem executada

1. Ler SPEC-001, SPEC-002 e SPEC-003 e listar o que cada critério exige.
2. Conferir a cobertura existente por arquivo: regra pura (`test/reservas.test.js`),
   rota HTTP (`test/app.test.js`) e hook anti-segredo (`test/bloqueia-segredo.test.js`).
3. Escrever os testes que faltavam antes de mexer no código:
   - precedência da SPEC-002 um teste por linha da tabela, mais secretaria exata
     e não-mutação do registro original;
   - bordas de agenda: reserva noturna e virada de dia, todas as salas na ordem
     de `GET /salas`, ordenação por início, 29/02 bissexto e data inexistente;
   - HTTP: corpo de `GET /salas`, passado e capacidade pela rota, filtro por sala
     inexistente e combinado com `incluirCanceladas`, rota/método sem rota,
     precedência pela rota;
   - hook: demais padrões de segredo, arquivos sensíveis, `edits` de MultiEdit,
     escrita limpa, entrada não-JSON e varredura `--tudo`.
4. Rodar a suíte e registrar o vermelho antes da correção.
5. Corrigir o mínimo, atualizar as SPECs onde o critério foi detalhado, rodar
   `npm test` e `npm run segredos`, atualizar README/diário e abrir PR.

## Resultado

Suíte de 32 para 59 testes. Seis testes novos falharam antes da correção,
apontando três defeitos reais — detalhe em
`docs/revisoes/revisao-cobertura-2026-12-18.md` e lição L-04.
