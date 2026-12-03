const AppError = require('../utils/AppError');
const { parsearId, textoObligatorio, parsearFecha } = require('../utils/validaciones');
const { obtenerPaginacion, respuestaPaginada } = require('../utils/paginacion');
const { hoyComoFecha, formatearHora } = require('../utils/fechas');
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

module.exports = { listar, obtener, crear, actualizar, desactivar, disponibilidad };
