const prisma = require('../config/prisma');

const incluirReserva = {
  reserva: {
    select: {
      id: true,
      fecha: true,
      horaInicio: true,
      horaFin: true,
      estado: true,
      espacio: { select: { id: true, nombre: true } },
    },
  },
};

function crear(data, db = prisma) {
  return db.notificacion.create({ data });
}

function listar({ where, skip, take }) {
  return prisma.notificacion.findMany({
    where,
    skip,
    take,
    include: incluirReserva,
    orderBy: [{ creadoEn: 'desc' }, { id: 'desc' }],
  });
}

function contar(where) {
  return prisma.notificacion.count({ where });
}

function buscarPorId(id) {
  return prisma.notificacion.findUnique({ where: { id }, include: incluirReserva });
}

function marcarLeida(id) {
  return prisma.notificacion.update({ where: { id }, data: { leida: true }, include: incluirReserva });
}

module.exports = { crear, listar, contar, buscarPorId, marcarLeida };
