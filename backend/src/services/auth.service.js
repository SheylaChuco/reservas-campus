const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const env = require('../config/env');
const AppError = require('../utils/AppError');
const usuarioRepository = require('../repositories/usuario.repository');
const rolRepository = require('../repositories/rol.repository');

const MAX_INTENTOS = 5;
const MINUTOS_BLOQUEO = 15;
const SALT_ROUNDS = 10;
const REGEX_CORREO = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const CREDENCIALES_INCORRECTAS = 'Credenciales incorrectas';

function sinPassword(usuario) {
  if (!usuario) return usuario;
  // eslint-disable-next-line no-unused-vars
  const { password, ...resto } = usuario;
  return resto;
}

function normalizarCorreo(correo) {
  return typeof correo === 'string' ? correo.trim().toLowerCase() : '';
}

async function registrar({ nombre, correo, password } = {}) {
  const nombreLimpio = typeof nombre === 'string' ? nombre.trim() : '';
  const correoLimpio = normalizarCorreo(correo);

  if (!nombreLimpio) throw new AppError(400, 'El nombre es obligatorio');
  if (!REGEX_CORREO.test(correoLimpio)) throw new AppError(400, 'El correo no tiene un formato válido');
  if (typeof password !== 'string' || password.length < 8) {
    throw new AppError(400, 'La contraseña debe tener al menos 8 caracteres');
  }

  const existente = await usuarioRepository.buscarPorCorreo(correoLimpio);
  if (existente) throw new AppError(409, 'El correo ya está registrado');

  const rol = await rolRepository.buscarPorNombre('ESTUDIANTE');
  if (!rol) throw new Error('No existe el rol ESTUDIANTE (¿se corrió el seed?)');

  const hash = await bcrypt.hash(password, SALT_ROUNDS);

  try {
    const usuario = await usuarioRepository.crear({
      nombre: nombreLimpio,
      correo: correoLimpio,
      password: hash,
      rolId: rol.id,
    });
    return sinPassword(usuario);
  } catch (error) {
    // Dos registros simultáneos con el mismo correo: choca el índice único.
    if (error.code === 'P2002') throw new AppError(409, 'El correo ya está registrado');
    throw error;
  }
}

async function login({ correo, password } = {}) {
  const correoLimpio = normalizarCorreo(correo);
  if (!correoLimpio || typeof password !== 'string' || !password) {
    throw new AppError(401, CREDENCIALES_INCORRECTAS);
  }

  // a) El usuario existe
  const usuario = await usuarioRepository.buscarPorCorreo(correoLimpio);
  if (!usuario) throw new AppError(401, CREDENCIALES_INCORRECTAS);

  // b) Bloqueo temporal vigente
  if (usuario.bloqueadoHasta && usuario.bloqueadoHasta > new Date()) {
    const hora = usuario.bloqueadoHasta.toLocaleTimeString('es-PE', {
      hour: '2-digit',
      minute: '2-digit',
      timeZone: 'America/Lima',
    });
    throw new AppError(429, `Cuenta bloqueada temporalmente por intentos fallidos. Intenta de nuevo después de las ${hora}`);
  }

  // c) Usuario inactivo
  if (!usuario.activo) throw new AppError(401, CREDENCIALES_INCORRECTAS);

  // d) Contraseña incorrecta
  const coincide = await bcrypt.compare(password, usuario.password);
  if (!coincide) {
    const actualizado = await usuarioRepository.incrementarIntentosFallidos(usuario.id);
    if (actualizado.intentosFallidos >= MAX_INTENTOS) {
      const hasta = new Date(Date.now() + MINUTOS_BLOQUEO * 60 * 1000);
      await usuarioRepository.bloquearHasta(usuario.id, hasta);
    }
    throw new AppError(401, CREDENCIALES_INCORRECTAS);
  }

  // e) Login correcto
  if (usuario.intentosFallidos !== 0 || usuario.bloqueadoHasta !== null) {
    await usuarioRepository.reiniciarIntentos(usuario.id);
  }

  const token = jwt.sign({ id: usuario.id, rol: usuario.rol.nombre }, env.JWT_SECRET, {
    expiresIn: env.JWT_EXPIRES_IN,
  });

  return {
    token,
    usuario: sinPassword({ ...usuario, intentosFallidos: 0, bloqueadoHasta: null }),
  };
}

async function obtenerPerfil(id) {
  const usuario = await usuarioRepository.buscarPorId(id);
  if (!usuario) throw new AppError(404, 'Usuario no encontrado');
  return sinPassword(usuario);
}

module.exports = { registrar, login, obtenerPerfil };
