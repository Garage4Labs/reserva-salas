// Camada HTTP: só traduz requisição em chamada de função e resultado em resposta.
// A regra de negócio mora em reservas.js.
import { SALAS, salaExiste } from './salas.js';
import { criarReserva, cancelarReserva, agendaDoDia } from './reservas.js';

export function criarApp({ agora = () => new Date() } = {}) {
  const reservas = [];

  return async function tratar(req, res) {
    const url = new URL(req.url, 'http://localhost');
    try {
      if (req.method === 'GET' && url.pathname === '/salas') return responder(res, 200, SALAS);
      if (req.method === 'GET' && url.pathname === '/reservas') {
        const incluirCanceladas = url.searchParams.get('incluirCanceladas') === 'true';
        const sala = url.searchParams.get('sala');
        if (sala && !salaExiste(sala)) {
          return responder(res, 404, { erro: `Sala não encontrada: ${sala}. Confira as salas em GET /salas` });
        }
        return responder(res, 200, reservas.filter(
          (r) => (incluirCanceladas || r.status !== 'cancelada') && (!sala || r.sala === sala),
        ));
      }
      if (req.method === 'GET' && url.pathname === '/agenda') {
        const resultado = agendaDoDia(reservas, url.searchParams.get('dia'));
        return responder(res, resultado.status, resultado.agenda ?? { erro: resultado.erro });
      }
      const rotaCancelamento = url.pathname.match(/^\/reservas\/(.+)$/);
      if (req.method === 'DELETE' && rotaCancelamento) {
        const resultado = cancelarReserva(
          reservas,
          decodeURIComponent(rotaCancelamento[1]),
          { usuario: req.headers['x-usuario'], papel: req.headers['x-papel'] },
          agora(),
        );
        if (resultado.reserva) {
          const indice = reservas.findIndex((r) => r.id === resultado.reserva.id);
          reservas[indice] = resultado.reserva;
        }
        return responder(res, resultado.status, resultado.reserva ?? { erro: resultado.erro });
      }
      if (req.method === 'POST' && url.pathname === '/reservas') {
        const pedido = await lerJson(req);
        const resultado = criarReserva(reservas, pedido, agora());
        if (resultado.reserva) reservas.push(resultado.reserva);
        return responder(res, resultado.status, resultado.reserva ?? { erro: resultado.erro });
      }
      return responder(res, 404, { erro: 'Rota não encontrada' });
    } catch (e) {
      return responder(res, 400, { erro: 'JSON inválido no corpo da requisição' });
    }
  };
}

function responder(res, status, corpo) {
  res.writeHead(status, { 'content-type': 'application/json; charset=utf-8' });
  res.end(JSON.stringify(corpo));
}

async function lerJson(req) {
  let texto = '';
  for await (const parte of req) texto += parte;
  return texto ? JSON.parse(texto) : {};
}
