const jwt = require('jsonwebtoken');
const env = require('../config/env');
const AppError = require('../utils/AppError');
const asyncHandler = require('../utils/asyncHandler');
const usuarioRepository = require('../repositories/usuario.repository');

const verificarToken = asyncHandler(async (req, res, next) => {
  const header = req.headers.authorization || '';
  const [tipo, token] = header.split(' ');

  if (tipo !== 'Bearer' || !token) {
    throw new AppError(401, 'Token no proporcionado');
  }

  let payload;
  try {
    payload = jwt.verify(token, env.JWT_SECRET);
  } catch {
    throw new AppError(401, 'Token inválido o expirado');
  }

  const usuario = await usuarioRepository.buscarPorId(payload.id);
  if (!usuario || !usuario.activo) {
    throw new AppError(401, 'Token inválido o expirado');
  }

  // Se usa el rol actual de la base por si cambió después de emitir el token.
  req.usuario = { id: usuario.id, rol: usuario.rol.nombre };
  next();
});

module.exports = verificarToken;
