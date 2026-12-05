const rolService = require('../services/rol.service');
const asyncHandler = require('../utils/asyncHandler');

const listar = asyncHandler(async (req, res) => {
  res.json(await rolService.listar());
});

module.exports = { listar };
