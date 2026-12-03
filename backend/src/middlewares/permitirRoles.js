const AppError = require('../utils/AppError');

// Uso: router.get('/ruta', verificarToken, permitirRoles('ADMIN', 'ENCARGADO'), handler)
function permitirRoles(...roles) {
  return (req, res, next) => {
    if (!req.usuario || !roles.includes(req.usuario.rol)) {
      return next(new AppError(403, 'No tienes permiso para realizar esta acción'));
    }
    next();
  };
}

module.exports = permitirRoles;
