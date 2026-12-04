const AppError = require('../utils/AppError');
const { parsearId } = require('../utils/validaciones');
const { obtenerPaginacion, respuestaPaginada } = require('../utils/paginacion');
const { parsearBooleano } = require('../utils/usuarios');
const { formatearFecha, formatearHora } = require('../utils/fechas');
const notificacionRepository = require('../repositories/notificacion.repository');

// `db` opcional: pásale el `tx` de una transacción para que la notificación
// se guarde (o se descarte) junto con el cambio que la origina.
function crear({ usuarioId, reservaId = null, mensaje }, db) {
  return notificacionRepository.crear({ usuarioId, reservaId, mensaje }, db);
}

function formatear(notificacion) {
  const { reserva } = notificacion;
  return {
    ...notificacion,
    reserva: reserva
      ? {
          ...reserva,
          fecha: formatearFecha(reserva.fecha),
          horaInicio: formatearHora(reserva.horaInicio),
          horaFin: formatearHora(reserva.horaFin),
        }
      : null,
  };
}

async function listarPropias(usuario, query = {}) {
  const paginacion = obtenerPaginacion(query);
  const where = { usuarioId: usuario.id };
  const leida = parsearBooleano(query.leida, 'leida');
  if (leida !== undefined) where.leida = leida;

  const [data, total] = await Promise.all([
    notificacionRepository.listar({ where, skip: paginacion.skip, take: paginacion.limit }),
    notificacionRepository.contar(where),
  ]);
  return respuestaPaginada(data.map(formatear), total, paginacion);
}

async function contarNoLeidas(usuario) {
  const total = await notificacionRepository.contar({ usuarioId: usuario.id, leida: false });
  return { total };
}

async function marcarLeida(usuario, idParam) {
  const id = parsearId(idParam);
  const notificacion = await notificacionRepository.buscarPorId(id);
  if (!notificacion) throw new AppError(404, 'Notificación no encontrada');
  if (notificacion.usuarioId !== usuario.id) {
    throw new AppError(403, 'No puedes modificar notificaciones de otro usuario');
  }
  if (notificacion.leida) return formatear(notificacion);
  return formatear(await notificacionRepository.marcarLeida(id));
}

module.exports = { crear, listarPropias, contarNoLeidas, marcarLeida };
