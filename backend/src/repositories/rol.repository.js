const prisma = require('../config/prisma');

function buscarPorNombre(nombre) {
  return prisma.rol.findUnique({ where: { nombre } });
}

function buscarPorId(id) {
  return prisma.rol.findUnique({ where: { id } });
}

function listar() {
  return prisma.rol.findMany({ select: { id: true, nombre: true }, orderBy: { id: 'asc' } });
}

module.exports = { buscarPorNombre, buscarPorId, listar };
