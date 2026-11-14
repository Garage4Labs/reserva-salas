---
name: mensagem-de-erro
description: Como escrever mensagem de erro neste projeto (diz o que aconteceu e o que fazer, no formato { "erro": "..." }). Use sempre que criar ou alterar uma mensagem de erro.
---
# Escrever mensagem de erro no padrão do projeto

## Regras

- **Formato único:** `{ "erro": "..." }`, com o status HTTP dizendo a categoria. A chave é sempre `erro`, singular — nada de `message`, `error`, `errors` ou lista.
- **Duas partes, nesta ordem:** o que aconteceu e o que fazer. Separe por dois-pontos: `Sala não encontrada: lab-9. Use GET /salas para ver as disponíveis`. Se a correção é óbvia para o cliente, a segunda parte pode ficar implícita (`Campos obrigatórios: inicio, fim`); se ele não descobre o próximo passo sozinho, escreva o passo.
- **Fale do dado, não da pessoa:** `Sala não encontrada: lab-9`, nunca "Você digitou errado". Sem "Erro:", "Ops", "Atenção", exclamação ou ponto final.
- **Não repita o status:** `A reserva não pode começar no passado`, não `Erro 400: requisição inválida`.
- **Cite o valor que causou o problema** quando for seguro (campo, sala, id, horário). Nunca ecoe segredo, senha, token ou dado pessoal.
- **Uma mensagem por desfecho.** Se duas regras se aplicam, escolha o que o cliente resolve primeiro — a precedência mora na SPEC, não no texto.
- **Saiba onde mora:** `src/reservas.js` devolve `{ status, erro }` com a mensagem da regra; `src/app.js` só tem erros de transporte (`Rota não encontrada`, `JSON inválido no corpo da requisição`) e nunca inventa texto de regra de negócio.
- **Texto é contrato:** mudar a mensagem muda a SPEC e o teste. Se a SPEC fixa o texto exato, teste com `assert.equal`; se fixa só o sentido, teste um trecho estável com `assert.match`.

## Status que escolhem a mensagem

| Status | Quando é |
|---|---|
| 400 | pedido não dá para interpretar: campo ausente, data malformada, JSON quebrado |
| 403 | quem pediu não tem permissão para aquele recurso |
| 404 | o recurso citado não existe |
| 409 | o estado atual impede: conflito de horário, reserva já cancelada, prazo vencido |

## Exemplos

| Ruim | Bom |
|---|---|
| `Erro ao criar reserva` | `Sala não encontrada: lab-9. Use GET /salas para ver as disponíveis` |
| `Data inválida` | `Datas inválidas: use ISO 8601 com fuso, ex.: 2026-12-01T14:00:00-03:00` |
| `Não autorizado` | `Apenas o responsável pela reserva ou um administrador pode cancelar: peça ao responsável pela reserva` |
| `409` | `Reserva já está cancelada: consulte o histórico com GET /reservas?incluirCanceladas=true` |

## Modelo

```js
// regra de negócio em src/reservas.js — devolve, não responde HTTP
return { status: 404, erro: `Sala não encontrada: ${pedido.sala}. Salas disponíveis: ${ids.join(', ')}` };
```

```js
// teste em test/reservas.test.js — status e trecho da mensagem, nunca o relógio real
assert.equal(r.status, 404);
assert.match(r.erro, /Sala não encontrada: lab-9/);
```

## Antes de entregar

1. A mensagem nasceu de um critério da SPEC; se o critério não fixa o texto, proponha o texto antes de codar.
2. O teste cobre o status **e** um trecho da mensagem, e falhou antes do código.
3. A mensagem diz o que aconteceu e, quando não é óbvio, o que fazer.
4. Nenhum segredo, token ou dado pessoal no texto.
5. `npm test` verde. Se um teste antigo quebrou por causa do texto, a mudança é de contrato: pare e pergunte, não afrouxe o teste.
6. Mensagem antiga fora do padrão só muda junto com um critério e um teste — não reescreva `reservas.js` por estética.
