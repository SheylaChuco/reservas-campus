const prisma = require('../config/prisma');

function buscarPorNombre(nombre) {
  return prisma.rol.findUnique({ where: { nombre } });
}

module.exports = { buscarPorNombre };
