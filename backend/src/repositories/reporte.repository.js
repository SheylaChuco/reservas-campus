const { Prisma } = require('@prisma/client');
const prisma = require('../config/prisma');

// Filtros comunes: encargadoId (opcional), desde / hasta (Date, opcionales).
function condicionesSql({ encargadoId, desde, hasta }) {
  const partes = [Prisma.sql`r.estado = 'APROBADA'`];
  if (encargadoId) partes.push(Prisma.sql`e.encargado_id = ${encargadoId}`);
  // Se pasan como texto 'YYYY-MM-DD' para no depender de la zona horaria de la sesión de Postgres.
  if (desde) partes.push(Prisma.sql`r.fecha >= ${desde.toISOString().slice(0, 10)}::date`);
  if (hasta) partes.push(Prisma.sql`r.fecha <= ${hasta.toISOString().slice(0, 10)}::date`);
  return Prisma.join(partes, ' AND ');
}

async function espaciosMasUsados({ encargadoId, desde, hasta, limit }) {
  const filas = await prisma.$queryRaw`
    SELECT e.id AS "espacioId",
           e.nombre AS nombre,
           COUNT(r.id)::int AS "totalReservas",
           COALESCE(SUM(EXTRACT(EPOCH FROM (r.hora_fin - r.hora_inicio))) / 3600, 0)::float AS "horasReservadas"
    FROM reservas r
    JOIN espacios e ON e.id = r.espacio_id
    WHERE ${condicionesSql({ encargadoId, desde, hasta })}
    GROUP BY e.id, e.nombre
    ORDER BY "totalReservas" DESC, "horasReservadas" DESC, e.nombre ASC
    LIMIT ${limit}
  `;
  return filas;
}

// Devuelve solo los meses con reservas: [{ mes, total }]
function reservasPorMes({ encargadoId, desde, hasta }) {
  return prisma.$queryRaw`
    SELECT EXTRACT(MONTH FROM r.fecha)::int AS mes, COUNT(r.id)::int AS total
    FROM reservas r
    JOIN espacios e ON e.id = r.espacio_id
    WHERE ${condicionesSql({ encargadoId, desde, hasta })}
    GROUP BY mes
  `;
}

// Cuenta por estado (todos los estados). Devuelve [{ estado, _count: { _all } }]
function reservasPorEstado({ encargadoId, desde, hasta }) {
  const fecha = {};
  if (desde) fecha.gte = desde;
  if (hasta) fecha.lte = hasta;
  return prisma.reserva.groupBy({
    by: ['estado'],
    where: {
      ...(encargadoId ? { espacio: { encargadoId } } : {}),
      ...(desde || hasta ? { fecha } : {}),
    },
    _count: { _all: true },
  });
}

module.exports = { espaciosMasUsados, reservasPorMes, reservasPorEstado };
