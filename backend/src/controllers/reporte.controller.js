const reporteService = require('../services/reporte.service');
const asyncHandler = require('../utils/asyncHandler');

const espaciosMasUsados = asyncHandler(async (req, res) => {
  res.json(await reporteService.espaciosMasUsados(req.usuario, req.query));
});

const reservasPorMes = asyncHandler(async (req, res) => {
  res.json(await reporteService.reservasPorMes(req.usuario, req.query));
});

const reservasPorEstado = asyncHandler(async (req, res) => {
  res.json(await reporteService.reservasPorEstado(req.usuario, req.query));
});

module.exports = { espaciosMasUsados, reservasPorMes, reservasPorEstado };
