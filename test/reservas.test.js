// Testes das regras de reserva. Cada teste cita o critério de aceite (CA) da SPEC que ele prova.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { criarReserva } from '../src/reservas.js';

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
