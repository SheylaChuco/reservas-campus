const AppError = require('./AppError');

const REGEX_CORREO = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const MIN_PASSWORD = 8;

function normalizarCorreo(correo) {
  return typeof correo === 'string' ? correo.trim().toLowerCase() : '';
}

// Quita el campo password antes de responder.
function sinPassword(usuario) {
  if (!usuario) return usuario;
  // eslint-disable-next-line no-unused-vars
  const { password, ...resto } = usuario;
  return resto;
}

// Validaciones comunes del registro y de la creación por el ADMIN (400 si no cumple).
function validarNuevoUsuario({ nombre, correo, password } = {}) {
  const nombreLimpio = typeof nombre === 'string' ? nombre.trim() : '';
  const correoLimpio = normalizarCorreo(correo);

  if (!nombreLimpio) throw new AppError(400, 'El nombre es obligatorio');
  if (!REGEX_CORREO.test(correoLimpio)) throw new AppError(400, 'El correo no tiene un formato válido');
  if (typeof password !== 'string' || password.length < MIN_PASSWORD) {
    throw new AppError(400, `La contraseña debe tener al menos ${MIN_PASSWORD} caracteres`);
  }
  return { nombre: nombreLimpio, correo: correoLimpio, password };
}

// Convierte "true"/"false" (query) o true/false (body) a boolean. undefined/'' -> undefined.
function parsearBooleano(valor, campo) {
  if (valor === undefined || valor === '') return undefined;
  if (valor === true || valor === 'true') return true;
  if (valor === false || valor === 'false') return false;
  throw new AppError(400, `El campo ${campo} debe ser true o false`);
}

module.exports = { normalizarCorreo, sinPassword, validarNuevoUsuario, parsearBooleano };
