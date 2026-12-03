const prisma = require('../config/prisma');

const incluirRol = { rol: true };

function buscarPorCorreo(correo) {
  return prisma.usuario.findUnique({ where: { correo }, include: incluirRol });
}

function buscarPorId(id) {
  return prisma.usuario.findUnique({ where: { id }, include: incluirRol });
}

function crear(data) {
  return prisma.usuario.create({ data, include: incluirRol });
}

// Suma 1 de forma atómica y devuelve el usuario actualizado.
function incrementarIntentosFallidos(id) {
  return prisma.usuario.update({
    where: { id },
    data: { intentosFallidos: { increment: 1 } },
  });
}

function bloquearHasta(id, fecha) {
  return prisma.usuario.update({
    where: { id },
    data: { bloqueadoHasta: fecha, intentosFallidos: 0 },
  });
}

function reiniciarIntentos(id) {
  return prisma.usuario.update({
    where: { id },
    data: { intentosFallidos: 0, bloqueadoHasta: null },
  });
}

module.exports = {
  buscarPorCorreo,
  buscarPorId,
  crear,
  incrementarIntentosFallidos,
  bloquearHasta,
  reiniciarIntentos,
};
