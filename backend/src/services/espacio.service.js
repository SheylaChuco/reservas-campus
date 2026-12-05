const AppError = require('../utils/AppError');
const { parsearId, textoObligatorio, parsearFecha } = require('../utils/validaciones');
const { obtenerPaginacion, respuestaPaginada } = require('../utils/paginacion');
const { hoyComoFecha, formatearHora, formatearFecha } = require('../utils/fechas');
const espacioRepository = require('../repositories/espacio.repository');
const categoriaRepository = require('../repositories/categoria.repository');
const usuarioRepository = require('../repositories/usuario.repository');
const reservaRepository = require('../repositories/reserva.repository');

async function obtenerOFallar(id) {
  const espacio = await espacioRepository.buscarPorId(id);
  if (!espacio) throw new AppError(404, 'Espacio no encontrado');
  return espacio;
}

// Valida el body de crear/editar y devuelve los datos listos para Prisma.
async function validarDatos(body = {}) {
  const nombre = textoObligatorio(body.nombre, 'nombre');
  const ubicacion = textoObligatorio(body.ubicacion, 'ubicacion');

  const capacidad = typeof body.capacidad === 'string' && body.capacidad.trim() !== ''
    ? Number(body.capacidad)
    : body.capacidad;
  if (typeof capacidad !== 'number' || !Number.isInteger(capacidad) || capacidad <= 0) {
    throw new AppError(400, 'La capacidad debe ser un número entero mayor a 0');
  }

  let descripcion = null;
  if (body.descripcion !== undefined && body.descripcion !== null) {
    if (typeof body.descripcion !== 'string') throw new AppError(400, 'La descripción debe ser texto');
    descripcion = body.descripcion.trim() || null;
  }

  const categoriaId = parsearId(body.categoriaId, 'categoriaId');
  if (!(await categoriaRepository.buscarPorId(categoriaId))) {
    throw new AppError(400, 'La categoría indicada no existe');
  }

  const encargadoId = parsearId(body.encargadoId, 'encargadoId');
  const encargado = await usuarioRepository.buscarPorId(encargadoId);
  if (!encargado || !encargado.activo || encargado.rol.nombre !== 'ENCARGADO') {
    throw new AppError(400, 'El encargado debe ser un usuario activo con rol ENCARGADO');
  }

  return { nombre, ubicacion, capacidad, descripcion, categoriaId, encargadoId };
}

async function listar(query = {}) {
  const paginacion = obtenerPaginacion(query);
  const where = {};

  if (query.activo === undefined || query.activo === '') {
    where.activo = true;
  } else if (query.activo === 'true' || query.activo === 'false') {
    where.activo = query.activo === 'true';
  } else {
    throw new AppError(400, 'El filtro activo debe ser true o false');
  }

  if (query.categoriaId !== undefined && query.categoriaId !== '') {
    where.categoriaId = parsearId(query.categoriaId, 'categoriaId');
  }

  if (typeof query.q === 'string' && query.q.trim()) {
    where.nombre = { contains: query.q.trim(), mode: 'insensitive' };
  }

  const [data, total] = await Promise.all([
    espacioRepository.listar({ where, skip: paginacion.skip, take: paginacion.limit }),
    espacioRepository.contar(where),
  ]);

  return respuestaPaginada(data, total, paginacion);
}

function obtener(idParam) {
  return obtenerOFallar(parsearId(idParam));
}

async function crear(body) {
  const datos = await validarDatos(body);
  return espacioRepository.crear(datos);
}

async function actualizar(idParam, body) {
  const id = parsearId(idParam);
  await obtenerOFallar(id);
  const datos = await validarDatos(body);
  return espacioRepository.actualizar(id, datos);
}

async function desactivar(idParam) {
  const id = parsearId(idParam);
  const espacio = await obtenerOFallar(id);
  if (!espacio.activo) return espacio;

  const futuras = await reservaRepository.contarFuturasActivas(id, hoyComoFecha());
  if (futuras > 0) {
    throw new AppError(
      409,
      `No se puede desactivar el espacio: tiene ${futuras} reserva(s) futura(s) pendiente(s) o aprobada(s). Cancélalas o recházalas primero.`,
    );
  }

  return espacioRepository.actualizar(id, { activo: false });
}

async function disponibilidad(idParam, fechaTexto) {
  const id = parsearId(idParam);
  const fecha = parsearFecha(fechaTexto);
  await obtenerOFallar(id);

  const reservas = await reservaRepository.listarAprobadasPorFecha(id, fecha);
  return {
    espacioId: id,
    fecha: fechaTexto,
    ocupado: reservas.map((r) => ({
      reservaId: r.id,
      horaInicio: formatearHora(r.horaInicio),
      horaFin: formatearHora(r.horaFin),
    })),
  };
}

// Vuelve a activar un espacio desactivado. Su encargado debe seguir siendo un ENCARGADO activo;
// si no, primero hay que editar el espacio y asignarle otro.
async function activar(idParam) {
  const id = parsearId(idParam);
  const espacio = await obtenerOFallar(id);
  if (espacio.activo) return espacio;

  const encargado = await usuarioRepository.buscarPorId(espacio.encargadoId);
  if (!encargado || !encargado.activo || encargado.rol.nombre !== 'ENCARGADO') {
    throw new AppError(
      409,
      'No se puede reactivar: el encargado del espacio ya no es un ENCARGADO activo. Edita el espacio y asígnale otro encargado primero.',
    );
  }

  return espacioRepository.actualizar(id, { activo: true });
}

const MAX_DIAS_CALENDARIO = 62;
const MS_POR_DIA = 24 * 60 * 60 * 1000;

// Reservas APROBADAS del espacio entre `desde` y `hasta` (incluidos), para el calendario.
// El nombre del solicitante y el motivo solo se envían al ADMIN o al encargado del espacio.
async function calendario(usuario, idParam, query = {}) {
  const id = parsearId(idParam);
  const desde = parsearFecha(query.desde, 'desde');
  const hasta = parsearFecha(query.hasta, 'hasta');
  if (desde > hasta) throw new AppError(400, 'La fecha desde no puede ser posterior a la fecha hasta');
  const dias = (hasta - desde) / MS_POR_DIA + 1;
  if (dias > MAX_DIAS_CALENDARIO) {
    throw new AppError(400, `El rango no puede pasar de ${MAX_DIAS_CALENDARIO} días`);
  }

  const espacio = await obtenerOFallar(id);
  const veDetalle = usuario.rol === 'ADMIN' || espacio.encargadoId === usuario.id;

  const reservas = await reservaRepository.listarAprobadasEnRango(id, desde, hasta);
  return {
    espacioId: id,
    desde: query.desde,
    hasta: query.hasta,
    reservas: reservas.map((r) => ({
      id: r.id,
      fecha: formatearFecha(r.fecha),
      horaInicio: formatearHora(r.horaInicio),
      horaFin: formatearHora(r.horaFin),
      esMia: r.usuarioId === usuario.id,
      ...(veDetalle ? { solicitante: r.usuario.nombre, motivo: r.motivo } : {}),
    })),
  };
}

module.exports = { listar, obtener, crear, actualizar, desactivar, activar, disponibilidad, calendario };
