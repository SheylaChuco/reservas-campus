const prisma = require('../config/prisma');

const incluirRelaciones = {
  categoria: true,
  encargado: { select: { id: true, nombre: true } },
};

function listar({ where, skip, take }) {
  return prisma.espacio.findMany({
    where,
    skip,
    take,
    include: incluirRelaciones,
    orderBy: { nombre: 'asc' },
  });
}

function contar(where) {
  return prisma.espacio.count({ where });
}

function buscarPorId(id) {
  return prisma.espacio.findUnique({ where: { id }, include: incluirRelaciones });
}

function crear(data) {
  return prisma.espacio.create({ data, include: incluirRelaciones });
}

function actualizar(id, data) {
  return prisma.espacio.update({ where: { id }, data, include: incluirRelaciones });
}

module.exports = { listar, contar, buscarPorId, crear, actualizar };
