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
  agrupa as reservas do dia por sala, ordenadas por início.
- **CA-2** · Dado uma reserva cancelada naquele dia, quando consulto a agenda,
  então ela não aparece; reserva de outro dia também não.
- **CA-3** · Dado `dia` ausente ou fora do formato `AAAA-MM-DD` válido, quando
  consulto a agenda, então recebo 400 dizendo o formato esperado.
- **CA-4** (desafio Lab 1, filtrar por sala) · Dado reservas no lab-1 e no lab-2,
  quando envio `GET /reservas?sala=lab-1`, então recebo só as do lab-1;
  combinável com `incluirCanceladas=true`.

## Fora de escopo
Agenda da semana/mês, exportar PDF, notificação, filtro por professor.

## Riscos e perguntas
- O dia é o dia civil no fuso da reserva (ISO com offset); a comparação usa a
  data do `inicio` como registrada, sem converter de fuso.
