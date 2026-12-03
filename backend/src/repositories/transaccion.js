const prisma = require('../config/prisma');

// Ejecuta `fn(tx)` dentro de una transacción de Prisma. Si fn lanza un error, se revierte todo.
function enTransaccion(fn) {
  return prisma.$transaction(fn);
}

module.exports = { enTransaccion };
