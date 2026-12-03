const reservaService = require('../services/reserva.service');
const asyncHandler = require('../utils/asyncHandler');

const crear = asyncHandler(async (req, res) => {
  res.status(201).json(await reservaService.crear(req.usuario, req.body));
});

const listarMias = asyncHandler(async (req, res) => {
  res.json(await reservaService.listarMias(req.usuario, req.query));
});

const listarPendientes = asyncHandler(async (req, res) => {
  res.json(await reservaService.listarPendientes(req.usuario, req.query));
});

const cancelar = asyncHandler(async (req, res) => {
  res.json(await reservaService.cancelar(req.usuario, req.params.id));
});

const aprobar = asyncHandler(async (req, res) => {
  res.json(await reservaService.aprobar(req.usuario, req.params.id));
});

const rechazar = asyncHandler(async (req, res) => {
  res.json(await reservaService.rechazar(req.usuario, req.params.id, req.body));
});

module.exports = { crear, listarMias, listarPendientes, cancelar, aprobar, rechazar };
