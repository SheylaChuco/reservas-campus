const prisma = require('../config/prisma');

function crear(data, db = prisma) {
  return db.notificacion.create({ data });
}

module.exports = { crear };
