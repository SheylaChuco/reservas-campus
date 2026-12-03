const prisma = require('../config/prisma');

function listar() {
  return prisma.categoriaEspacio.findMany({ orderBy: { nombre: 'asc' } });
}

function buscarPorId(id) {
  return prisma.categoriaEspacio.findUnique({ where: { id } });
}

// Sin distinguir mayúsculas para evitar "Aula" y "aula" duplicadas.
function buscarPorNombre(nombre) {
  return prisma.categoriaEspacio.findFirst({
    where: { nombre: { equals: nombre, mode: 'insensitive' } },
  });
}

function crear(data) {
  return prisma.categoriaEspacio.create({ data });
}

function actualizar(id, data) {
  return prisma.categoriaEspacio.update({ where: { id }, data });
}

module.exports = { listar, buscarPorId, buscarPorNombre, crear, actualizar };
