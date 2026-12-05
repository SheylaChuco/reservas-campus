const espacioService = require('../services/espacio.service');
const asyncHandler = require('../utils/asyncHandler');

const listar = asyncHandler(async (req, res) => {
  res.json(await espacioService.listar(req.query));
});

const obtener = asyncHandler(async (req, res) => {
  res.json(await espacioService.obtener(req.params.id));
});

const crear = asyncHandler(async (req, res) => {
  res.status(201).json(await espacioService.crear(req.body));
});

const actualizar = asyncHandler(async (req, res) => {
  res.json(await espacioService.actualizar(req.params.id, req.body));
});

const desactivar = asyncHandler(async (req, res) => {
  res.json(await espacioService.desactivar(req.params.id));
});

const disponibilidad = asyncHandler(async (req, res) => {
  res.json(await espacioService.disponibilidad(req.params.id, req.query.fecha));
});

const calendario = asyncHandler(async (req, res) => {
  res.json(await espacioService.calendario(req.usuario, req.params.id, req.query));
});

const activar = asyncHandler(async (req, res) => {
  res.json(await espacioService.activar(req.params.id));
});

module.exports = { listar, obtener, crear, actualizar, desactivar, activar, disponibilidad, calendario };
