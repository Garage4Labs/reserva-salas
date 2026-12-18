// Regras de reserva de salas (SPEC-001).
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
    return { status: 400, erro: 'A reserva não pode começar no passado: escolha um horário a partir de agora' };
  }

  if (pedido.pessoas !== undefined) {
    const sala = SALAS.find((s) => s.id === pedido.sala);
    if (Number(pedido.pessoas) > sala.capacidade) {
      return {
        status: 400,
        erro: `Capacidade excedida: ${pedido.sala} comporta ${sala.capacidade} pessoas, mas foram pedidas ${pedido.pessoas}. Escolha uma sala maior ou reduza o número de pessoas`,
      };
    }
  }

  const conflito = reservas.find(
    (r) =>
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
    id: reservas.length + 1,
    sala: pedido.sala,
    inicio: inicio.toISOString(),
    fim: fim.toISOString(),
    responsavel: pedido.responsavel,
  };
  return { status: 201, reserva };
}
