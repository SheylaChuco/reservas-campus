const bcrypt = require('bcrypt');
const AppError = require('../utils/AppError');
const { parsearId } = require('../utils/validaciones');
const { obtenerPaginacion, respuestaPaginada } = require('../utils/paginacion');
const { sinPassword, validarNuevoUsuario, parsearBooleano } = require('../utils/usuarios');
const usuarioRepository = require('../repositories/usuario.repository');
const rolRepository = require('../repositories/rol.repository');
const espacioRepository = require('../repositories/espacio.repository');

const SALT_ROUNDS = 10;
const ULTIMO_ADMIN = 'No se puede: es el único administrador activo. Asigna el rol ADMIN a otro usuario primero.';

async function obtenerOFallar(id) {
  const usuario = await usuarioRepository.buscarPorId(id);
  if (!usuario) throw new AppError(404, 'Usuario no encontrado');
  return usuario;
}

async function obtenerRolOFallar(rolIdValor) {
  const rolId = parsearId(rolIdValor, 'rolId');
  const rol = await rolRepository.buscarPorId(rolId);
  if (!rol) throw new AppError(400, 'El rol indicado no existe');
  return rol;
}

async function esUltimoAdminActivo(usuario) {
  if (usuario.rol.nombre !== 'ADMIN' || !usuario.activo) return false;
  return (await usuarioRepository.contarAdminsActivos()) <= 1;
}

async function listar(query = {}) {
  const paginacion = obtenerPaginacion(query);
  const where = {};

  const activo = parsearBooleano(query.activo, 'activo');
  if (activo !== undefined) where.activo = activo;

  if (query.rolId !== undefined && query.rolId !== '') {
    where.rolId = parsearId(query.rolId, 'rolId');
  }

  if (typeof query.q === 'string' && query.q.trim()) {
    const q = query.q.trim();
    where.OR = [
      { nombre: { contains: q, mode: 'insensitive' } },
      { correo: { contains: q, mode: 'insensitive' } },
    ];
  }

  const [data, total] = await Promise.all([
    usuarioRepository.listar({ where, skip: paginacion.skip, take: paginacion.limit }),
    usuarioRepository.contar(where),
  ]);
  return respuestaPaginada(data, total, paginacion);
}

async function crear(body = {}) {
  const { nombre, correo, password } = validarNuevoUsuario(body);
  const rol = await obtenerRolOFallar(body.rolId);

  if (await usuarioRepository.buscarPorCorreo(correo)) {
    throw new AppError(409, 'El correo ya está registrado');
  }

  const hash = await bcrypt.hash(password, SALT_ROUNDS);
  try {
    return sinPassword(await usuarioRepository.crear({ nombre, correo, password: hash, rolId: rol.id }));
  } catch (error) {
    if (error.code === 'P2002') throw new AppError(409, 'El correo ya está registrado');
    throw error;
  }
}

async function cambiarRol(idParam, body = {}) {
  const id = parsearId(idParam);
  const usuario = await obtenerOFallar(id);
  const nuevoRol = await obtenerRolOFallar(body.rolId);

  if (usuario.rolId === nuevoRol.id) return sinPassword(usuario);

  if (nuevoRol.nombre !== 'ADMIN' && (await esUltimoAdminActivo(usuario))) {
    throw new AppError(409, ULTIMO_ADMIN);
  }

  if (usuario.rol.nombre === 'ENCARGADO') {
    const espacios = await espacioRepository.contarActivosPorEncargado(id);
    if (espacios > 0) {
      throw new AppError(
        409,
        `No se puede quitar el rol ENCARGADO: tiene ${espacios} espacio(s) activo(s) a su cargo. Reasigna esos espacios a otro encargado primero.`,
      );
    }
  }

  return sinPassword(await usuarioRepository.actualizar(id, { rolId: nuevoRol.id }));
}

async function cambiarEstado(idParam, body = {}) {
  const id = parsearId(idParam);
  const activo = parsearBooleano(body.activo, 'activo');
  if (activo === undefined) throw new AppError(400, 'El campo activo es obligatorio (true o false)');

  const usuario = await obtenerOFallar(id);

  if (!activo && (await esUltimoAdminActivo(usuario))) {
    throw new AppError(409, ULTIMO_ADMIN);
  }

  const data = activo ? { activo: true, intentosFallidos: 0, bloqueadoHasta: null } : { activo: false };
  return sinPassword(await usuarioRepository.actualizar(id, data));
}

module.exports = { listar, crear, cambiarRol, cambiarEstado };
