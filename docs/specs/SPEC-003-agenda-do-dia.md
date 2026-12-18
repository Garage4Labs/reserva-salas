# SPEC-003 · Agenda do dia

- **Situação:** implementada (desafio opcional do Lab 2)
- **Dono:** coordenação do curso

## Problema
A secretaria consulta a agenda por e-mail e não enxerga, de uma vez, o que está
reservado num dia em cada sala. Sem essa visão, conflito e sala ociosa só aparecem
na hora da aula.

## Quem usa
Secretaria (consulta diária) e professores (conferem antes de reservar).

## Critérios de aceite
- **CA-1** · Dado reservas ativas em 2026-12-04 no lab-1 e no lab-2, quando envio
  `GET /agenda?dia=2026-12-04`, então recebo 200 com `{ dia, salas }`, onde `salas`
  agrupa as reservas do dia por sala, ordenadas por início. Todas as salas aparecem,
  na ordem de `GET /salas`; sala sem reserva no dia vem como lista vazia
  (revisão de cobertura, 18/12/2026).
- **CA-2** · Dado uma reserva cancelada naquele dia, quando consulto a agenda,
  então ela não aparece; reserva de outro dia também não.
- **CA-3** · Dado `dia` ausente ou fora do formato `AAAA-MM-DD` válido, quando
  consulto a agenda, então recebo 400 dizendo o formato esperado.
- **CA-4** (desafio Lab 1, filtrar por sala) · Dado reservas no lab-1 e no lab-2,
  quando envio `GET /reservas?sala=lab-1`, então recebo só as do lab-1;
  combinável com `incluirCanceladas=true`. Sala que não existe devolve 404
  citando a sala pedida, em vez de lista vazia silenciosa (18/12/2026).
- **CA-5** · Dado uma reserva às 22h de 2026-12-08 em `-03:00`, quando consulto
  `GET /agenda?dia=2026-12-08`, então ela aparece nesse dia — não no dia
  seguinte. O `inicio`/`fim` da reserva ficam registrados como pedidos, com o
  fuso; converter para UTC mudava o dia civil (bug corrigido em 18/12/2026).
- **CA-6** · Dado `dia=2028-02-29` (ano bissexto), a agenda responde 200;
  `dia` que não existe no calendário (`2026-02-29`, `2026-02-30`) devolve 400.

## Fora de escopo
Agenda da semana/mês, exportar PDF, notificação, filtro por professor.

## Riscos e perguntas
- O dia é o dia civil no fuso da reserva (ISO com offset); a comparação usa a
  data do `inicio` como registrada, sem converter de fuso.
