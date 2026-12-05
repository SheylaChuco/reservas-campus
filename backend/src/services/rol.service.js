const rolRepository = require('../repositories/rol.repository');

function listar() {
  return rolRepository.listar();
}

module.exports = { listar };
