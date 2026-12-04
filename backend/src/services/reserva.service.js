const AppError = require('../utils/AppError');
const { parsearId, textoObligatorio, parsearFecha } = require('../utils/validaciones');
const { obtenerPaginacion, respuestaPaginada } = require('../utils/paginacion');
const { horaComoFecha, formatearHora, formatearFecha, yaEmpezo } = require('../utils/fechas');
const reservaRepository = require('../repositories/reserva.repository');
const espacioRepository = require('../repositories/espacio.repository');
const { enTransaccion } = require('../repositories/transaccion');
const notificacionService = require('./notificacion.service');
const {
  DURACION_MIN_MINUTOS,
  DURACION_MAX_MINUTOS,
  INTERVALO_MINUTOS,
  HORA_APERTURA,
  HORA_CIERRE,
} = require('../config/reservas');

const ESTADOS = ['PENDIENTE', 'APROBADA', 'RECHAZADA', 'CANCELADA'];
const REGEX_HORA = /^([01]\d|2[0-3]):[0-5]\d$/;
const MENSAJE_CRUCE = 'El horario se cruza con una reserva ya aprobada para ese espacio. Elige otro horario.';

// ---------- Ayudas ----------

function parsearHora(valor, campo) {
  if (typeof valor !== 'string' || !REGEX_HORA.test(valor)) {
    throw new AppError(400, `El campo ${campo} es obligatorio y debe tener el formato HH:mm`);
  }
  return valor;
}

// "HH:mm" -> minutos desde la medianoche.
function enMinutos(hora) {
  const [h, m] = hora.split(':').map(Number);
  return h * 60 + m;
}

// 30 -> "30 minutos", 120 -> "2 horas", 90 -> "1 h 30 min".
function textoDuracion(minutos) {
  const horas = Math.floor(minutos / 60);
  const resto = minutos % 60;
  if (horas === 0) return `${resto} minutos`;
  if (resto === 0) return `${horas} ${horas === 1 ? 'hora' : 'horas'}`;
  return `${horas} h ${resto} min`;
}

// Reglas de duración y horario (config/reservas.js). Se asume horaInicio < horaFin.
function validarDuracionYHorario(horaInicio, horaFin) {
  const duracion = enMinutos(horaFin) - enMinutos(horaInicio);
  if (duracion < DURACION_MIN_MINUTOS) {
    throw new AppError(400, `La reserva debe durar como mínimo ${textoDuracion(DURACION_MIN_MINUTOS)}`);
  }
  if (duracion > DURACION_MAX_MINUTOS) {
    throw new AppError(400, `La reserva puede durar como máximo ${textoDuracion(DURACION_MAX_MINUTOS)}`);
  }
  for (const [hora, campo] of [[horaInicio, 'La hora de inicio'], [horaFin, 'La hora de fin']]) {
    if (enMinutos(hora) % INTERVALO_MINUTOS !== 0) {
      throw new AppError(400, `${campo} debe ir en bloques de ${textoDuracion(INTERVALO_MINUTOS)}; ${hora} no es válida`);
    }
  }
  if (horaInicio < HORA_APERTURA) {
    throw new AppError(400, `La reserva no puede empezar antes de las ${HORA_APERTURA}`);
  }
  if (horaFin > HORA_CIERRE) {
    throw new AppError(400, `La reserva no puede terminar después de las ${HORA_CIERRE}`);
  }
}

// Devuelve fecha y horas como texto legible para el frontend.
function formatear(reserva) {
  return {
    ...reserva,
    fecha: formatearFecha(reserva.fecha),
    horaInicio: formatearHora(reserva.horaInicio),
    horaFin: formatearHora(reserva.horaFin),
  };
}

function describir(reserva) {
  const r = formatear(reserva);
  return `${r.espacio.nombre} el ${r.fecha} de ${r.horaInicio} a ${r.horaFin}`;
}

async function obtenerOFallar(id) {
  const reserva = await reservaRepository.buscarPorId(id);
  if (!reserva) throw new AppError(404, 'Reserva no encontrada');
  return reserva;
}

function validarEsEncargado(reserva, usuario) {
  if (reserva.espacio.encargadoId !== usuario.id) {
    throw new AppError(403, 'Solo el encargado de este espacio puede revisar la reserva');
  }
}

function validarPendiente(reserva) {
  if (reserva.estado !== 'PENDIENTE') {
    throw new AppError(409, `La reserva no está pendiente (estado actual: ${reserva.estado})`);
  }
}

// ---------- Casos de uso ----------

async function crear(usuario, body = {}) {
  const espacioId = parsearId(body.espacioId, 'espacioId');
  const fecha = parsearFecha(body.fecha);
  const horaInicio = parsearHora(body.horaInicio, 'horaInicio');
  const horaFin = parsearHora(body.horaFin, 'horaFin');
  const motivo = textoObligatorio(body.motivo, 'motivo');

  if (horaInicio >= horaFin) {
    throw new AppError(400, 'La hora de inicio debe ser menor que la hora de fin');
  }
  validarDuracionYHorario(horaInicio, horaFin);
  if (yaEmpezo(body.fecha, horaInicio)) {
    throw new AppError(400, 'No se puede reservar en una fecha u hora que ya pasó');
  }

  const espacio = await espacioRepository.buscarPorId(espacioId);
  if (!espacio) throw new AppError(404, 'Espacio no encontrado');
  if (!espacio.activo) throw new AppError(400, 'El espacio está desactivado y no admite reservas');

  const datosHorario = { espacioId, fecha, horaInicio: horaComoFecha(horaInicio), horaFin: horaComoFecha(horaFin) };

  if (await reservaRepository.contarCrucesAprobadas(datosHorario)) {
    throw new AppError(409, MENSAJE_CRUCE);
  }

  const reserva = await enTransaccion(async (tx) => {
    const nueva = await reservaRepository.crear({ ...datosHorario, usuarioId: usuario.id, motivo }, tx);
    await notificacionService.crear(
      {
        usuarioId: espacio.encargadoId,
        reservaId: nueva.id,
        mensaje: `Nueva solicitud de reserva para ${describir(nueva)}, hecha por ${nueva.usuario.nombre}.`,
      },
      tx,
    );
    return nueva;
  });

  return formatear(reserva);
}

async function listarMias(usuario, query = {}) {
  const paginacion = obtenerPaginacion(query);
  let estado;
  if (query.estado !== undefined && query.estado !== '') {
    estado = String(query.estado).toUpperCase();
    if (!ESTADOS.includes(estado)) {
      throw new AppError(400, `El filtro estado debe ser uno de: ${ESTADOS.join(', ')}`);
    }
  }

  const filtro = { usuarioId: usuario.id, estado };
  const [data, total] = await Promise.all([
    reservaRepository.listarPorUsuario({ ...filtro, skip: paginacion.skip, take: paginacion.limit }),
    reservaRepository.contarPorUsuario(filtro),
  ]);
  return respuestaPaginada(data.map(formatear), total, paginacion);
}

async function listarPendientes(usuario, query = {}) {
  const paginacion = obtenerPaginacion(query);
  // El ADMIN ve todas; el ENCARGADO solo las de sus espacios.
  const encargadoId = usuario.rol === 'ADMIN' ? undefined : usuario.id;

  const [data, total] = await Promise.all([
    reservaRepository.listarPendientes({ encargadoId, skip: paginacion.skip, take: paginacion.limit }),
    reservaRepository.contarPendientes({ encargadoId }),
  ]);
  return respuestaPaginada(data.map(formatear), total, paginacion);
}

async function cancelar(usuario, idParam) {
  const id = parsearId(idParam);
  const reserva = await obtenerOFallar(id);

  if (reserva.usuarioId !== usuario.id) {
    throw new AppError(403, 'Solo puedes cancelar tus propias reservas');
  }
  if (reserva.estado !== 'APROBADA') {
    throw new AppError(409, `Solo se pueden cancelar reservas aprobadas (estado actual: ${reserva.estado})`);
  }
  if (yaEmpezo(formatearFecha(reserva.fecha), formatearHora(reserva.horaInicio))) {
    throw new AppError(409, 'No se puede cancelar una reserva que ya empezó o ya pasó');
  }

  await enTransaccion(async (tx) => {
    const ok = await reservaRepository.actualizarSiEstado(id, 'APROBADA', { estado: 'CANCELADA' }, tx);
    if (!ok) throw new AppError(409, 'La reserva cambió de estado mientras se cancelaba. Inténtalo de nuevo.');
    await notificacionService.crear(
      {
        usuarioId: reserva.espacio.encargadoId,
        reservaId: id,
        mensaje: `${reserva.usuario.nombre} canceló su reserva de ${describir(reserva)}.`,
      },
      tx,
    );
  });

  return formatear(await reservaRepository.buscarPorId(id));
}

async function aprobar(usuario, idParam) {
  const id = parsearId(idParam);
  const reserva = await obtenerOFallar(id);
  validarEsEncargado(reserva, usuario);
  validarPendiente(reserva);

  await enTransaccion(async (tx) => {
    // Serializa las aprobaciones del mismo espacio y vuelve a validar el cruce dentro de la transacción.
    await reservaRepository.bloquearEspacio(reserva.espacioId, tx);

    const cruces = await reservaRepository.contarCrucesAprobadas(
      {
        espacioId: reserva.espacioId,
        fecha: reserva.fecha,
        horaInicio: reserva.horaInicio,
        horaFin: reserva.horaFin,
        excluirId: id,
      },
      tx,
    );
    if (cruces) {
      throw new AppError(409, 'No se puede aprobar: ya hay una reserva aprobada que se cruza con este horario');
    }

    const ok = await reservaRepository.actualizarSiEstado(
      id,
      'PENDIENTE',
      { estado: 'APROBADA', revisadoPorId: usuario.id, motivoRechazo: null },
      tx,
    );
    if (!ok) throw new AppError(409, 'La reserva ya no está pendiente');

    await notificacionService.crear(
      {
        usuarioId: reserva.usuarioId,
        reservaId: id,
        mensaje: `Tu reserva de ${describir(reserva)} fue APROBADA.`,
      },
      tx,
    );
  });

  return formatear(await reservaRepository.buscarPorId(id));
}

async function rechazar(usuario, idParam, body = {}) {
  const id = parsearId(idParam);
  const motivoRechazo = textoObligatorio(body.motivoRechazo, 'motivoRechazo');
  const reserva = await obtenerOFallar(id);
  validarEsEncargado(reserva, usuario);
  validarPendiente(reserva);

  await enTransaccion(async (tx) => {
    const ok = await reservaRepository.actualizarSiEstado(
      id,
      'PENDIENTE',
      { estado: 'RECHAZADA', revisadoPorId: usuario.id, motivoRechazo },
      tx,
    );
    if (!ok) throw new AppError(409, 'La reserva ya no está pendiente');

    await notificacionService.crear(
      {
        usuarioId: reserva.usuarioId,
        reservaId: id,
        mensaje: `Tu reserva de ${describir(reserva)} fue RECHAZADA. Motivo: ${motivoRechazo}`,
      },
      tx,
    );
  });

  return formatear(await reservaRepository.buscarPorId(id));
}

module.exports = { crear, listarMias, listarPendientes, cancelar, aprobar, rechazar };
