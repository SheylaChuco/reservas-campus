const categoriaService = require('../services/categoria.service');
const asyncHandler = require('../utils/asyncHandler');

const listar = asyncHandler(async (req, res) => {
  res.json(await categoriaService.listar());
});

const crear = asyncHandler(async (req, res) => {
  res.status(201).json(await categoriaService.crear(req.body));
});

const actualizar = asyncHandler(async (req, res) => {
  res.json(await categoriaService.actualizar(req.params.id, req.body));
});

module.exports = { listar, crear, actualizar };
