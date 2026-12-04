const prisma = require('../config/prisma');

// Las funciones que reciben `db` pueden usarse dentro de una transacción (tx) o con el cliente normal.

const incluirEspacio = {
  espacio: { select: { id: true, nombre: true, ubicacion: true, encargadoId: true } },
};

const incluirDetalle = {
  ...incluirEspacio,
  usuario: { select: { id: true, nombre: true, correo: true } },
};

function buscarPorId(id, db = prisma) {
  return db.reserva.findUnique({ where: { id }, include: incluirDetalle });
}

function crear(data, db = prisma) {
  return db.reserva.create({ data, include: incluirDetalle });
}

// Cuenta reservas APROBADAS del mismo espacio y fecha que se cruzan con [horaInicio, horaFin).
// Tocarse en el borde (fin == inicio) no cuenta como cruce.
function contarCrucesAprobadas({ espacioId, fecha, horaInicio, horaFin, excluirId }, db = prisma) {
  return db.reserva.count({
    where: {
      espacioId,
      fecha,
      estado: 'APROBADA',
      horaInicio: { lt: horaFin },
      horaFin: { gt: horaInicio },
      ...(excluirId ? { id: { not: excluirId } } : {}),
    },
  });
}

// Bloquea la fila del espacio hasta que termine la transacción, para que dos aprobaciones
// simultáneas del mismo espacio se ejecuten una detrás de otra.
function bloquearEspacio(espacioId, tx) {
  return tx.$queryRaw`SELECT id FROM espacios WHERE id = ${espacioId} FOR UPDATE`;
}

// Actualiza solo si la reserva sigue en el estado esperado. Devuelve true si se actualizó.
async function actualizarSiEstado(id, estadoEsperado, data, db = prisma) {
  const { count } = await db.reserva.updateMany({ where: { id, estado: estadoEsperado }, data });
  return count === 1;
}

function listarPorUsuario({ usuarioId, estado, skip, take }) {
  return prisma.reserva.findMany({
    where: { usuarioId, ...(estado ? { estado } : {}) },
    include: incluirEspacio,
    orderBy: { creadoEn: 'desc' },
    skip,
    take,
  });
}

function contarPorUsuario({ usuarioId, estado }) {
  return prisma.reserva.count({ where: { usuarioId, ...(estado ? { estado } : {}) } });
}

function wherePendientes(encargadoId) {
  return {
    estado: 'PENDIENTE',
    ...(encargadoId ? { espacio: { encargadoId } } : {}),
  };
}

// encargadoId opcional: si viene, solo las de sus espacios (ADMIN ve todas).
function listarPendientes({ encargadoId, skip, take }) {
  return prisma.reserva.findMany({
    where: wherePendientes(encargadoId),
    include: incluirDetalle,
    orderBy: [{ fecha: 'asc' }, { horaInicio: 'asc' }],
    skip,
    take,
  });
}

function contarPendientes({ encargadoId }) {
  return prisma.reserva.count({ where: wherePendientes(encargadoId) });
}

// Reservas PENDIENTE o APROBADA del espacio desde la fecha indicada (incluida).
function contarFuturasActivas(espacioId, desde) {
  return prisma.reserva.count({
    where: {
      espacioId,
      fecha: { gte: desde },
      estado: { in: ['PENDIENTE', 'APROBADA'] },
    },
  });
}

function listarAprobadasPorFecha(espacioId, fecha) {
  return prisma.reserva.findMany({
    where: { espacioId, fecha, estado: 'APROBADA' },
    select: { id: true, horaInicio: true, horaFin: true },
    orderBy: { horaInicio: 'asc' },
  });
}

// Reservas APROBADAS del espacio entre dos fechas (incluidas), para el calendario.
function listarAprobadasEnRango(espacioId, desde, hasta) {
  return prisma.reserva.findMany({
    where: { espacioId, estado: 'APROBADA', fecha: { gte: desde, lte: hasta } },
    select: {
      id: true,
      fecha: true,
      horaInicio: true,
      horaFin: true,
      motivo: true,
      usuarioId: true,
      usuario: { select: { nombre: true } },
    },
    orderBy: [{ fecha: 'asc' }, { horaInicio: 'asc' }],
  });
}

module.exports = {
  buscarPorId,
  crear,
  contarCrucesAprobadas,
  bloquearEspacio,
  actualizarSiEstado,
  listarPorUsuario,
  contarPorUsuario,
  listarPendientes,
  contarPendientes,
  contarFuturasActivas,
  listarAprobadasPorFecha,
  listarAprobadasEnRango,
};
