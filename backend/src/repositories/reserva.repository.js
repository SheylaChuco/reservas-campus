const prisma = require('../config/prisma');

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

module.exports = { contarFuturasActivas, listarAprobadasPorFecha };
