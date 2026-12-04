const notificacionService = require('../services/notificacion.service');
const asyncHandler = require('../utils/asyncHandler');

const listar = asyncHandler(async (req, res) => {
  res.json(await notificacionService.listarPropias(req.usuario, req.query));
});

const noLeidas = asyncHandler(async (req, res) => {
  res.json(await notificacionService.contarNoLeidas(req.usuario));
});

const marcarLeida = asyncHandler(async (req, res) => {
  res.json(await notificacionService.marcarLeida(req.usuario, req.params.id));
});

module.exports = { listar, noLeidas, marcarLeida };
