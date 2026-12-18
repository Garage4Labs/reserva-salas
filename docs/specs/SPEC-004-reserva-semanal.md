# SPEC-004 · Reserva semanal (recorrente)

- **Situação:** rascunho — desafio opcional do Lab 2, **sem código** de propósito
- **Dono:** coordenação do curso

## Problema
Disciplina semanal exige reservar a mesma sala e horário toda semana, uma a uma,
com risco de esquecer uma semana e perder o horário para outra turma.

## Quem usa
Professores com disciplina fixa no semestre; secretaria aprova exceções.

## Critérios de aceite (rascunho, para criticar antes de implementar)
- **CA-1** · Dado um pedido semanal com dia da semana, horário, data inicial e
  data final, quando confirmo, então uma reserva é criada para cada ocorrência
  no período, todas ligadas por um mesmo grupo.
- **CA-2** · Dado conflito em uma das ocorrências, quando confirmo, então recebo
  409 listando as datas em conflito e nenhuma ocorrência é criada (tudo ou nada).
- **CA-3** · Dado um grupo semanal, quando cancelo uma ocorrência, então só ela
  é cancelada; cancelar o grupo inteiro é outra operação, explícita.

## Fora de escopo (o coração do desafio)
- Recorrência mensal, quinzenal ou "todo dia útil": só semanal, mesmo dia/horário.
- Exceções por feriado e calendário acadêmico automático.
- Editar uma ocorrência isolada (mudar sala/horário de uma semana só).
- Recorrência sem data final ("para sempre") e renovação automática de semestre.
- Aprovação, notificação e lista de espera para semanas em conflito.

## Riscos e perguntas — 5 casos de borda
1. **Feriado no meio:** a ocorrência cai num feriado; cria mesmo assim, pula ou
   avisa? Quem mantém o calendário de feriados?
2. **Horário de verão / offset:** o horário local se mantém e o offset muda, ou o
   instante absoluto se mantém e o horário local escorrega 1h?
3. **Conflito parcial:** 15 semanas livres e 1 ocupada — tudo ou nada (CA-2) pode
   travar o semestre inteiro por uma semana; alternativa é criar as livres e
   listar as que falharam, mas aí a turma fica sem sala numa semana sem perceber.
4. **Capacidade muda no meio:** a sala troca de capacidade ou sai de uso durante
   o semestre; as ocorrências futuras valem ou são revalidadas?
5. **Cancelamento em massa e prazo:** cancelar o grupo respeita o prazo de 2h da
   SPEC-002 por ocorrência ou vale a primeira? E quem pode: só o responsável e
   admin, como no cancelamento simples?
