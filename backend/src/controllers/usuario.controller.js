const usuarioService = require('../services/usuario.service');
const asyncHandler = require('../utils/asyncHandler');

const listar = asyncHandler(async (req, res) => {
  res.json(await usuarioService.listar(req.query));
});

const crear = asyncHandler(async (req, res) => {
  res.status(201).json(await usuarioService.crear(req.body));
});

const cambiarRol = asyncHandler(async (req, res) => {
  res.json(await usuarioService.cambiarRol(req.params.id, req.body));
});

const cambiarEstado = asyncHandler(async (req, res) => {
  res.json(await usuarioService.cambiarEstado(req.params.id, req.body));
});

module.exports = { listar, crear, cambiarRol, cambiarEstado };
