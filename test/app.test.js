// Teste de ponta a ponta da API: sobe o servidor numa porta livre e faz requisições de verdade.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { criarApp } from '../src/app.js';

let servidor;
let base;

before(async () => {
  servidor = createServer(criarApp({ agora: () => new Date('2026-12-01T08:00:00-03:00') }));
  await new Promise((ok) => servidor.listen(0, ok));
  base = `http://localhost:${servidor.address().port}`;
});

after(() => servidor.close());

test('GET /salas lista as salas', async () => {
  const resp = await fetch(`${base}/salas`);
  assert.equal(resp.status, 200);
  const salas = await resp.json();
  assert.ok(salas.length >= 1);
});

test('POST /reservas cria e GET /reservas mostra a reserva', async () => {
  const criar = await fetch(`${base}/reservas`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ sala: 'auditorio', inicio: '2026-12-02T09:00:00-03:00', fim: '2026-12-02T11:00:00-03:00', responsavel: 'prof.bruno' }),
  });
  assert.equal(criar.status, 201);
  const lista = await (await fetch(`${base}/reservas`)).json();
  assert.ok(lista.some((r) => r.responsavel === 'prof.bruno'));
});

test('CA-2: POST /reservas devolve 409 para horário sobreposto', async () => {
  const reserva = {
    sala: 'lab-1',
    inicio: '2026-12-03T14:00:00-03:00',
    fim: '2026-12-03T16:00:00-03:00',
    responsavel: 'prof.ana',
  };
  const criar = await fetch(`${base}/reservas`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify(reserva),
  });
  assert.equal(criar.status, 201);

  const conflito = await fetch(`${base}/reservas`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ ...reserva, inicio: '2026-12-03T15:00:00-03:00', fim: '2026-12-03T17:00:00-03:00', responsavel: 'prof.bruno' }),
  });
  assert.equal(conflito.status, 409);
  const corpo = await conflito.json();
  assert.match(corpo.erro, /conflito/i);
  assert.match(corpo.erro, /lab-1/);
});

test('JSON inválido devolve 400', async () => {
  const resp = await fetch(`${base}/reservas`, { method: 'POST', body: '{isso não é json' });
  assert.equal(resp.status, 400);
});


// SPEC-002 · cancelar reserva (rota e cabeçalhos)
async function criarViaApi(extra = {}) {
  const resp = await fetch(`${base}/reservas`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({
      sala: 'lab-2',
      inicio: '2026-12-04T11:00:00-03:00',
      fim: '2026-12-04T13:00:00-03:00',
      responsavel: 'prof.ana',
      ...extra,
    }),
  });
  assert.equal(resp.status, 201);
  return resp.json();
}
const cancelarViaApi = (id, headers = {}) =>
  fetch(`${base}/reservas/${id}`, { method: 'DELETE', headers });

test('SPEC-002 CA-1: DELETE cancela, GET esconde e incluirCanceladas=true mostra', async () => {
  const reserva = await criarViaApi();
  assert.equal(reserva.status, 'ativa');
  const outra = await criarViaApi({ inicio: '2026-12-04T14:00:00-03:00', fim: '2026-12-04T16:00:00-03:00' });

  const resp = await cancelarViaApi(reserva.id, { 'x-usuario': 'prof.ana' });
  assert.equal(resp.status, 200);
  const cancelada = await resp.json();
  assert.equal(cancelada.id, reserva.id);
  assert.equal(cancelada.status, 'cancelada');
  assert.equal(cancelada.responsavel, 'prof.ana');

  const padrao = await (await fetch(`${base}/reservas`)).json();
  assert.ok(!padrao.some((r) => r.id === reserva.id));
  assert.ok(padrao.some((r) => r.id === outra.id && r.status === 'ativa'));
  for (const valor of ['TRUE', '1']) {
    const lista = await (await fetch(`${base}/reservas?incluirCanceladas=${valor}`)).json();
    assert.ok(!lista.some((r) => r.id === reserva.id), valor);
  }
  const comCanceladas = await (await fetch(`${base}/reservas?incluirCanceladas=true`)).json();
  assert.equal(comCanceladas.filter((r) => r.id === reserva.id).length, 1);
  assert.equal(comCanceladas.find((r) => r.id === reserva.id).status, 'cancelada');
});

test('SPEC-002 CA-3/CA-4: outro professor recebe 403 e admin cancela', async () => {
  const reserva = await criarViaApi({ sala: 'auditorio', inicio: '2026-12-05T11:00:00-03:00', fim: '2026-12-05T13:00:00-03:00' });
  const negado = await cancelarViaApi(reserva.id, { 'x-usuario': 'prof.bruno', 'x-papel': 'professor' });
  assert.equal(negado.status, 403);
  assert.equal((await negado.json()).erro, 'Apenas o responsável pela reserva ou um administrador pode cancelar: peça ao responsável pela reserva');
  const lista = await (await fetch(`${base}/reservas`)).json();
  assert.ok(lista.some((r) => r.id === reserva.id && r.status === 'ativa'));

  const admin = await cancelarViaApi(reserva.id, { 'x-usuario': 'coordenacao', 'x-papel': 'admin' });
  assert.equal(admin.status, 200);
  assert.equal((await admin.json()).status, 'cancelada');
});

test('SPEC-002 CA-8/CA-9/CA-10: já cancelada 409, id inválido 404, sem X-Usuario 400', async () => {
  const reserva = await criarViaApi({ inicio: '2026-12-06T11:00:00-03:00', fim: '2026-12-06T13:00:00-03:00' });
  assert.equal((await cancelarViaApi(reserva.id, { 'x-usuario': 'prof.ana' })).status, 200);
  const deNovo = await cancelarViaApi(reserva.id, { 'x-usuario': 'prof.ana' });
  assert.equal(deNovo.status, 409);
  assert.equal((await deNovo.json()).erro, 'Reserva já está cancelada: consulte o histórico com GET /reservas?incluirCanceladas=true');

  for (const id of ['999', '0', '-1', '1.5', '01', 'abc']) {
    const resp = await cancelarViaApi(id, { 'x-usuario': 'prof.ana' });
    assert.equal(resp.status, 404, id);
    assert.equal((await resp.json()).erro, 'Reserva não encontrada: confira o id em GET /reservas');
  }

  const ativaReserva = await criarViaApi({ inicio: '2026-12-06T14:00:00-03:00', fim: '2026-12-06T16:00:00-03:00' });
  for (const headers of [{}, { 'x-usuario': '   ' }]) {
    const resp = await cancelarViaApi(ativaReserva.id, headers);
    assert.equal(resp.status, 400);
    assert.equal((await resp.json()).erro, 'Cabeçalho X-Usuario é obrigatório: envie quem está cancelando');
  }
  const lista = await (await fetch(`${base}/reservas`)).json();
  assert.ok(lista.some((r) => r.id === ativaReserva.id && r.status === 'ativa'));
});


test('desafio Lab 1 CA-4/SPEC-003: GET /reservas?sala= filtra por sala', async () => {
  await criarViaApi({ sala: 'lab-1', inicio: '2026-12-07T09:00:00-03:00', fim: '2026-12-07T11:00:00-03:00', responsavel: 'prof.filtro' });
  const lista = await (await fetch(`${base}/reservas?sala=lab-1`)).json();
  assert.ok(lista.length >= 1);
  assert.ok(lista.every((r) => r.sala === 'lab-1'));
  assert.ok(lista.some((r) => r.responsavel === 'prof.filtro'));
});

test('SPEC-003: GET /agenda?dia= agrupa por sala, sem canceladas nem outro dia', async () => {
  const a = await criarViaApi({ sala: 'lab-1', inicio: '2026-12-08T09:00:00-03:00', fim: '2026-12-08T11:00:00-03:00', responsavel: 'prof.agenda' });
  await criarViaApi({ sala: 'lab-2', inicio: '2026-12-08T14:00:00-03:00', fim: '2026-12-08T16:00:00-03:00', responsavel: 'prof.agenda' });
  const cancelada = await criarViaApi({ sala: 'lab-1', inicio: '2026-12-08T14:00:00-03:00', fim: '2026-12-08T16:00:00-03:00', responsavel: 'prof.agenda' });
  await cancelarViaApi(cancelada.id, { 'x-usuario': 'prof.agenda' });

  const resp = await fetch(`${base}/agenda?dia=2026-12-08`);
  assert.equal(resp.status, 200);
  const agenda = await resp.json();
  assert.equal(agenda.dia, '2026-12-08');
  assert.ok(agenda.salas['lab-1'].some((r) => r.id === a.id));
  assert.ok(!agenda.salas['lab-1'].some((r) => r.id === cancelada.id));
  assert.ok(agenda.salas['lab-2'].length >= 1);

  for (const url of [`${base}/agenda`, `${base}/agenda?dia=08/12/2026`, `${base}/agenda?dia=2026-13-40`]) {
    const erro = await fetch(url);
    assert.equal(erro.status, 400, url);
    assert.match((await erro.json()).erro, /AAAA-MM-DD/);
  }
});


// Revisão de cobertura (18/12/2026): corpo das respostas e bordas pela rota.
test('GET /salas devolve as 3 salas com id, nome e capacidade', async () => {
  const resp = await fetch(`${base}/salas`);
  assert.equal(resp.status, 200);
  assert.match(resp.headers.get('content-type'), /application\/json/);
  const salas = await resp.json();
  assert.deepEqual(salas.map((s) => s.id), ['lab-1', 'lab-2', 'auditorio']);
  assert.ok(salas.every((s) => s.nome && Number.isInteger(s.capacidade)));
});

test('CA-3: POST /reservas no passado devolve 400 com o erro no corpo', async () => {
  const resp = await fetch(`${base}/reservas`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ sala: 'lab-1', inicio: '2026-12-01T07:00:00-03:00', fim: '2026-12-01T09:00:00-03:00', responsavel: 'prof.ana' }),
  });
  assert.equal(resp.status, 400);
  assert.match((await resp.json()).erro, /passado/);
});

test('CA-4: POST /reservas acima da capacidade e com pessoas inválido devolve 400', async () => {
  const basePedido = { sala: 'lab-1', inicio: '2026-12-09T09:00:00-03:00', fim: '2026-12-09T11:00:00-03:00', responsavel: 'prof.ana' };
  for (const pessoas of [31, 0, 1.5, 'abc']) {
    const resp = await fetch(`${base}/reservas`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ ...basePedido, pessoas }),
    });
    assert.equal(resp.status, 400, String(pessoas));
    assert.ok((await resp.json()).erro);
  }
});

test('SPEC-003 CA-4: GET /reservas?sala= de sala que não existe devolve 404 citando a sala', async () => {
  const resp = await fetch(`${base}/reservas?sala=lab-9`);
  assert.equal(resp.status, 404);
  assert.match((await resp.json()).erro, /lab-9/);
});

test('SPEC-003 CA-4: filtro por sala combina com incluirCanceladas=true', async () => {
  const reserva = await criarViaApi({ sala: 'lab-2', inicio: '2026-12-10T09:00:00-03:00', fim: '2026-12-10T11:00:00-03:00', responsavel: 'prof.combo' });
  await cancelarViaApi(reserva.id, { 'x-usuario': 'prof.combo' });
  const semCanceladas = await (await fetch(`${base}/reservas?sala=lab-2`)).json();
  assert.ok(!semCanceladas.some((r) => r.id === reserva.id));
  const comCanceladas = await (await fetch(`${base}/reservas?sala=lab-2&incluirCanceladas=true`)).json();
  assert.ok(comCanceladas.some((r) => r.id === reserva.id && r.status === 'cancelada'));
  assert.ok(comCanceladas.every((r) => r.sala === 'lab-2'));
});

test('rota desconhecida e método sem rota devolvem 404', async () => {
  for (const [metodo, caminho] of [['GET', '/nada'], ['DELETE', '/reservas'], ['PUT', '/reservas'], ['GET', '/reservas/1']]) {
    const resp = await fetch(`${base}${caminho}`, { method: metodo });
    assert.equal(resp.status, 404, `${metodo} ${caminho}`);
    assert.ok((await resp.json()).erro);
  }
});

test('SPEC-002 precedência pela rota: 400 antes de 404 e 403 antes de 409', async () => {
  assert.equal((await cancelarViaApi('999', {})).status, 400);
  assert.equal((await cancelarViaApi('999', { 'x-usuario': 'prof.ana' })).status, 404);
  const reserva = await criarViaApi({ inicio: '2026-12-11T09:00:00-03:00', fim: '2026-12-11T11:00:00-03:00' });
  await cancelarViaApi(reserva.id, { 'x-usuario': 'prof.ana' });
  assert.equal((await cancelarViaApi(reserva.id, { 'x-usuario': 'prof.bruno' })).status, 403);
});

test('SPEC-003 CA-5: reserva às 22h aparece na agenda do dia dela pela rota', async () => {
  const reserva = await criarViaApi({ sala: 'lab-1', inicio: '2026-12-12T22:00:00-03:00', fim: '2026-12-12T23:00:00-03:00', responsavel: 'prof.noite' });
  const agenda = await (await fetch(`${base}/agenda?dia=2026-12-12`)).json();
  assert.ok(agenda.salas['lab-1'].some((r) => r.id === reserva.id));
  const seguinte = await (await fetch(`${base}/agenda?dia=2026-12-13`)).json();
  assert.ok(!seguinte.salas['lab-1'].some((r) => r.id === reserva.id));
  assert.deepEqual(Object.keys(agenda.salas), ['lab-1', 'lab-2', 'auditorio']);
});
