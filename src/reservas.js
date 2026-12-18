// Regras de reserva de salas (SPEC-001 e SPEC-002).
// Funções puras: recebem os dados e devolvem um resultado { status, reserva | erro }.
// Não leem relógio nem banco por conta própria, por isso são fáceis de testar.
import { SALAS, salaExiste } from './salas.js';

const CAMPOS_OBRIGATORIOS = ['sala', 'inicio', 'fim', 'responsavel'];

/**
 * Tenta criar uma reserva.
 * @param {Array} reservas  reservas que já existem
 * @param {object} pedido   { sala, inicio, fim, responsavel } com datas em ISO 8601
 * @param {Date} agora      momento atual (injetado para o teste controlar o tempo)
 */
export function criarReserva(reservas, pedido, agora = new Date()) {
  const faltando = CAMPOS_OBRIGATORIOS.filter((campo) => !pedido?.[campo]);
  if (faltando.length) return { status: 400, erro: `Campos obrigatórios: ${faltando.join(', ')}` };

  if (!salaExiste(pedido.sala)) return { status: 404, erro: `Sala não encontrada: ${pedido.sala}` };

  const inicio = new Date(pedido.inicio);
  const fim = new Date(pedido.fim);
  if (Number.isNaN(inicio.getTime()) || Number.isNaN(fim.getTime())) {
    return { status: 400, erro: 'Datas inválidas: use ISO 8601, ex.: 2026-12-01T14:00:00-03:00' };
  }
  if (fim <= inicio) return { status: 400, erro: 'O fim precisa ser depois do início' };
  if (inicio < agora) {
    return {
      status: 400,
      erro: `A reserva não pode começar no passado (agora são ${agora.toISOString()}): escolha um horário a partir de agora`,
    };
  }
  if (fim - inicio > 4 * 60 * 60 * 1000) {
    return { status: 400, erro: 'Duração máxima de 4 horas por reserva: divida em duas reservas ou reduza o horário' };
  }

  if (pedido.pessoas !== undefined) {
    if (!Number.isInteger(pedido.pessoas) || pedido.pessoas <= 0) {
      return { status: 400, erro: 'Pessoas inválido: informe um número inteiro maior que zero, ex.: "pessoas": 20' };
    }
    const sala = SALAS.find((s) => s.id === pedido.sala);
    if (pedido.pessoas > sala.capacidade) {
      return {
        status: 400,
        erro: `Capacidade excedida: ${pedido.sala} comporta ${sala.capacidade} pessoas, mas foram pedidas ${pedido.pessoas}. Escolha uma sala maior ou reduza o número de pessoas`,
      };
    }
  }

  const conflito = reservas.find(
    (r) =>
      r.status !== 'cancelada' &&
      r.sala === pedido.sala &&
      inicio < new Date(r.fim) &&
      fim > new Date(r.inicio),
  );
  if (conflito) {
    return {
      status: 409,
      erro: `Conflito de horário: ${pedido.sala} já reservada nesse horário. Escolha outro horário ou outra sala`,
    };
  }

  const reserva = {
    id: reservas.reduce((max, r) => Math.max(max, r.id ?? 0), 0) + 1,
    sala: pedido.sala,
    // Guarda o ISO como pedido, com o fuso: converter para UTC mudava o dia
    // civil da reserva noturna e a agenda (SPEC-003 CA-5) mostrava no dia seguinte.
    inicio: pedido.inicio,
    fim: pedido.fim,
    responsavel: pedido.responsavel,
    status: 'ativa',
  };
  return { status: 201, reserva };
}


const DUAS_HORAS_MS = 2 * 60 * 60 * 1000;

/**
 * Tenta cancelar uma reserva (SPEC-002).
 * Precedência: 400 cabeçalho → 404 id → 403 permissão →
 * 409 já cancelada → 409 já começou → 409 prazo de 2h.
 * @param {Array} reservas  reservas que já existem
 * @param {string} id       id como veio na rota (validado aqui)
 * @param {object} quem     { usuario, papel } dos cabeçalhos X-Usuario/X-Papel
 * @param {Date} agora      momento atual (injetado)
 */
export function cancelarReserva(reservas, id, quem = {}, agora = new Date()) {
  if (!quem.usuario || !String(quem.usuario).trim()) {
    return { status: 400, erro: 'Cabeçalho X-Usuario é obrigatório: envie quem está cancelando' };
  }
  if (!/^[1-9]\d*$/.test(String(id))) {
    return { status: 404, erro: 'Reserva não encontrada: confira o id em GET /reservas' };
  }
  const reserva = reservas.find((r) => r.id === Number(id));
  if (!reserva) {
    return { status: 404, erro: 'Reserva não encontrada: confira o id em GET /reservas' };
  }
  if (quem.usuario !== reserva.responsavel && quem.papel !== 'admin' && quem.papel !== 'secretaria') {
    return {
      status: 403,
      erro: 'Apenas o responsável pela reserva ou um administrador pode cancelar: peça ao responsável pela reserva',
    };
  }
  if (reserva.status === 'cancelada') {
    return {
      status: 409,
      erro: 'Reserva já está cancelada: consulte o histórico com GET /reservas?incluirCanceladas=true',
    };
  }
  const inicio = new Date(reserva.inicio);
  if (inicio <= agora) {
    return {
      status: 409,
      erro: 'A reserva já começou e não pode ser cancelada: a sala continua reservada até o fim',
    };
  }
  if (inicio - agora < DUAS_HORAS_MS) {
    return {
      status: 409,
      erro: 'Só é possível cancelar até 2 horas antes do início: a sala continua reservada',
    };
  }
  return { status: 200, reserva: { ...reserva, status: 'cancelada' } };
}


/**
 * Agenda do dia (SPEC-003): reservas ativas do dia, agrupadas por sala.
 * O dia é a data do inicio como registrada (ISO), sem converter de fuso.
 */
export function agendaDoDia(reservas, dia) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(dia ?? '') || Number.isNaN(new Date(`${dia}T00:00:00Z`).getTime())
      || new Date(`${dia}T00:00:00Z`).toISOString().slice(0, 10) !== dia) {
    return { status: 400, erro: 'Dia inválido: use o formato AAAA-MM-DD, ex.: /agenda?dia=2026-12-01' };
  }
  const salas = Object.fromEntries(SALAS.map((s) => [s.id, []]));
  for (const r of reservas) {
    if (r.status === 'cancelada' || !r.inicio.startsWith(dia)) continue;
    (salas[r.sala] ??= []).push(r);
  }
  for (const lista of Object.values(salas)) lista.sort((a, b) => new Date(a.inicio) - new Date(b.inicio));
  return { status: 200, agenda: { dia, salas } };
}
