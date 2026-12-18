// Testes das regras de reserva. Cada teste cita o critério de aceite (CA) da SPEC que ele prova.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { criarReserva, cancelarReserva } from '../src/reservas.js';

const AGORA = new Date('2026-12-01T08:00:00-03:00');
const pedido = (extra = {}) => ({
  sala: 'lab-1',
  inicio: '2026-12-01T14:00:00-03:00',
  fim: '2026-12-01T16:00:00-03:00',
  responsavel: 'prof.ana',
  ...extra,
});

test('CA-1: sala livre é reservada', () => {
  const r = criarReserva([], pedido(), AGORA);
  assert.equal(r.status, 201);
  assert.equal(r.reserva.sala, 'lab-1');
  assert.equal(r.reserva.responsavel, 'prof.ana');
});

test('campo obrigatório ausente devolve 400 dizendo qual falta', () => {
  const r = criarReserva([], pedido({ responsavel: '' }), AGORA);
  assert.equal(r.status, 400);
  assert.match(r.erro, /responsavel/);
});

test('sala inexistente devolve 404', () => {
  const r = criarReserva([], pedido({ sala: 'sala-que-nao-existe' }), AGORA);
  assert.equal(r.status, 404);
});

test('fim antes do início devolve 400', () => {
  const r = criarReserva([], pedido({ fim: '2026-12-01T13:00:00-03:00' }), AGORA);
  assert.equal(r.status, 400);
});

const existente = (extra = {}) => ({
  id: 1,
  sala: 'lab-1',
  inicio: '2026-12-01T14:00:00-03:00',
  fim: '2026-12-01T16:00:00-03:00',
  responsavel: 'prof.bruno',
  ...extra,
});

test('CA-3: reserva que começa no passado devolve 400', () => {
  const r = criarReserva(
    [],
    pedido({ inicio: '2026-12-01T07:00:00-03:00', fim: '2026-12-01T09:00:00-03:00' }),
    AGORA,
  );
  assert.equal(r.status, 400);
  assert.match(r.erro, /passado/);
});

test('CA-3: reserva que começa exatamente agora é aceita', () => {
  const r = criarReserva(
    [],
    pedido({ inicio: '2026-12-01T08:00:00-03:00', fim: '2026-12-01T10:00:00-03:00' }),
    AGORA,
  );
  assert.equal(r.status, 201);
  assert.equal(r.reserva.sala, 'lab-1');
});

test('CA-2: sobreposição parcial de horário na mesma sala devolve 409', () => {
  const r = criarReserva(
    [existente()],
    pedido({ inicio: '2026-12-01T15:00:00-03:00', fim: '2026-12-01T17:00:00-03:00' }),
    AGORA,
  );
  assert.equal(r.status, 409);
  assert.match(r.erro, /conflito/i);
  assert.match(r.erro, /lab-1/);
});

test('CA-2: reserva por dentro de outra na mesma sala devolve 409', () => {
  const ocupada = existente({ fim: '2026-12-01T18:00:00-03:00' });
  const r = criarReserva(
    [ocupada],
    pedido({ inicio: '2026-12-01T15:00:00-03:00', fim: '2026-12-01T16:00:00-03:00' }),
    AGORA,
  );
  assert.equal(r.status, 409);
  assert.match(r.erro, /conflito/i);
});

test('CA-2: horário encostado na mesma sala não é conflito', () => {
  const r = criarReserva(
    [existente()],
    pedido({ inicio: '2026-12-01T16:00:00-03:00', fim: '2026-12-01T18:00:00-03:00' }),
    AGORA,
  );
  assert.equal(r.status, 201);
  assert.equal(r.reserva.sala, 'lab-1');
});

test('CA-2: mesma hora em outra sala não é conflito', () => {
  const r = criarReserva([existente()], pedido({ sala: 'lab-2' }), AGORA);
  assert.equal(r.status, 201);
  assert.equal(r.reserva.sala, 'lab-2');
});

test('CA-4: pedido acima da capacidade da sala devolve 400; no limite é aceito', () => {
  const noLimite = criarReserva([], pedido({ pessoas: 30 }), AGORA);
  assert.equal(noLimite.status, 201);

  const excedido = criarReserva([], pedido({ pessoas: 31 }), AGORA);
  assert.equal(excedido.status, 400);
  assert.match(
    excedido.erro,
    /Capacidade excedida: lab-1 comporta 30 pessoas, mas foram pedidas 31/,
  );
});


// SPEC-002 · cancelar reserva (regra pura)
const ativa = (extra = {}) => ({
  id: 1,
  sala: 'lab-1',
  inicio: '2026-12-01T11:00:00-03:00',
  fim: '2026-12-01T13:00:00-03:00',
  responsavel: 'prof.ana',
  status: 'ativa',
  ...extra,
});

test('SPEC-002 CA-1a: responsável cancela e recebe a reserva cancelada', () => {
  const r = cancelarReserva([ativa()], '1', { usuario: 'prof.ana' }, AGORA);
  assert.equal(r.status, 200);
  assert.equal(r.reserva.status, 'cancelada');
  assert.equal(r.reserva.responsavel, 'prof.ana');
  assert.equal(r.reserva.inicio, '2026-12-01T11:00:00-03:00');
});

test('SPEC-002 CA-2: reserva cancelada não gera conflito e o id não é reutilizado', () => {
  const cancelada = ativa({ status: 'cancelada', inicio: '2026-12-02T14:00:00-03:00', fim: '2026-12-02T16:00:00-03:00' });
  const r = criarReserva([cancelada], pedido({ inicio: '2026-12-02T15:00:00-03:00', fim: '2026-12-02T17:00:00-03:00', responsavel: 'prof.bruno' }), AGORA);
  assert.equal(r.status, 201);
  assert.notEqual(r.reserva.id, 1);
  assert.equal(r.reserva.status, 'ativa');
});

test('SPEC-002 CA-5/CA-6: prazo de 2h, com a borda exatamente 2h permitida', () => {
  const perto = cancelarReserva([ativa({ inicio: '2026-12-01T09:00:00-03:00' })], '1', { usuario: 'prof.ana' }, AGORA);
  assert.equal(perto.status, 409);
  assert.equal(perto.erro, 'Só é possível cancelar até 2 horas antes do início: a sala continua reservada');
  const admin = cancelarReserva([ativa({ inicio: '2026-12-01T09:00:00-03:00' })], '1', { usuario: 'coordenacao', papel: 'admin' }, AGORA);
  assert.equal(admin.status, 409);
  const borda = cancelarReserva([ativa({ inicio: '2026-12-01T10:00:00-03:00' })], '1', { usuario: 'prof.ana' }, AGORA);
  assert.equal(borda.status, 200);
  const outroOffset = cancelarReserva([ativa({ inicio: '2026-12-01T13:00:00Z' })], '1', { usuario: 'prof.ana' }, AGORA);
  assert.equal(outroOffset.status, 200);
});

test('SPEC-002 CA-7: reserva que já começou não cancela, inclusive início igual a agora', () => {
  const comecou = cancelarReserva([ativa({ inicio: '2026-12-01T08:00:00-03:00' })], '1', { usuario: 'prof.ana' }, new Date('2026-12-01T09:00:00-03:00'));
  assert.equal(comecou.status, 409);
  assert.equal(comecou.erro, 'A reserva já começou e não pode ser cancelada: a sala continua reservada até o fim');
  const igual = cancelarReserva([ativa({ inicio: '2026-12-01T08:00:00-03:00' })], '1', { usuario: 'prof.ana' }, AGORA);
  assert.equal(igual.status, 409);
  assert.match(igual.erro, /já começou/);
});

test('SPEC-002 precedência: 400 cabeçalho, 404 id, 403 permissão, 409 já cancelada', () => {
  assert.equal(cancelarReserva([], '999', {}, AGORA).status, 400);
  assert.equal(cancelarReserva([], '999', { usuario: '   ' }, AGORA).status, 400);
  assert.equal(cancelarReserva([], '999', { usuario: 'prof.ana' }, AGORA).status, 404);
  for (const id of ['0', '-1', '1.5', '01', 'abc']) {
    assert.equal(cancelarReserva([ativa()], id, { usuario: 'prof.ana' }, AGORA).status, 404, id);
  }
  assert.equal(cancelarReserva([ativa({ status: 'cancelada' })], '1', { usuario: 'prof.bruno' }, AGORA).status, 403);
  const jaCancelada = cancelarReserva([ativa({ status: 'cancelada', inicio: '2026-12-01T07:00:00-03:00' })], '1', { usuario: 'prof.ana' }, AGORA);
  assert.equal(jaCancelada.status, 409);
  assert.match(jaCancelada.erro, /já está cancelada/);
});

test('SPEC-002 CA-11: comparação exata de usuário e só admin minúsculo é administração', () => {
  assert.equal(cancelarReserva([ativa()], '1', { usuario: 'Prof.Ana' }, AGORA).status, 403);
  assert.equal(cancelarReserva([ativa()], '1', { usuario: 'prof.ana ' }, AGORA).status, 403);
  assert.equal(cancelarReserva([ativa()], '1', { usuario: 'prof.ana', papel: 'Admin' }, AGORA).status, 200);
  assert.equal(cancelarReserva([ativa()], '1', { usuario: 'coordenacao', papel: 'Admin' }, AGORA).status, 403);
  assert.equal(cancelarReserva([ativa()], '1', { usuario: 'coordenacao', papel: 'admin' }, AGORA).status, 200);
});


test('desafio Lab 1: mensagem do CA-3 diz a hora atual e o que fazer', () => {
  const r = criarReserva([], pedido({ inicio: '2026-12-01T07:00:00-03:00', fim: '2026-12-01T09:00:00-03:00' }), AGORA);
  assert.equal(r.status, 400);
  assert.match(r.erro, /2026-12-01T11:00:00\.000Z|08:00/);
  assert.match(r.erro, /escolha um horário a partir de agora/);
});

test('desafio Lab 1 CA-5: duração maior que 4h é recusada; exatamente 4h é aceita', () => {
  const longa = criarReserva([], pedido({ inicio: '2026-12-01T14:00:00-03:00', fim: '2026-12-01T18:00:01-03:00' }), AGORA);
  assert.equal(longa.status, 400);
  assert.match(longa.erro, /4 horas/);
  const exata = criarReserva([], pedido({ inicio: '2026-12-01T14:00:00-03:00', fim: '2026-12-01T18:00:00-03:00' }), AGORA);
  assert.equal(exata.status, 201);
});

test('desafio Lab 4 CA-12: secretaria cancela qualquer reserva', () => {
  const r = cancelarReserva([ativa()], '1', { usuario: 'secretaria.geral', papel: 'secretaria' }, AGORA);
  assert.equal(r.status, 200);
  assert.equal(r.reserva.status, 'cancelada');
});
