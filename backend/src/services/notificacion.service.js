const notificacionRepository = require('../repositories/notificacion.repository');

// `db` opcional: pásale el `tx` de una transacción para que la notificación
// se guarde (o se descarte) junto con el cambio que la origina.
function crear({ usuarioId, reservaId = null, mensaje }, db) {
  return notificacionRepository.crear({ usuarioId, reservaId, mensaje }, db);
}

module.exports = { crear };
