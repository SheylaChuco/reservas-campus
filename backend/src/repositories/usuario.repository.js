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

// Listado para el ADMIN: nunca trae el password desde la base.
function listar({ where, skip, take }) {
  return prisma.usuario.findMany({
    where,
    skip,
    take,
    omit: { password: true },
    include: incluirRol,
    orderBy: { nombre: 'asc' },
  });
}

function contar(where) {
  return prisma.usuario.count({ where });
}

function actualizar(id, data) {
  return prisma.usuario.update({ where: { id }, data, include: incluirRol });
}

function contarAdminsActivos() {
  return prisma.usuario.count({ where: { activo: true, rol: { nombre: 'ADMIN' } } });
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
  listar,
  contar,
  actualizar,
  contarAdminsActivos,
  incrementarIntentosFallidos,
  bloquearHasta,
  reiniciarIntentos,
};
