const prisma = require('../config/prisma');

function buscarPorNombre(nombre) {
  return prisma.rol.findUnique({ where: { nombre } });
}

function buscarPorId(id) {
  return prisma.rol.findUnique({ where: { id } });
}

module.exports = { buscarPorNombre, buscarPorId };
