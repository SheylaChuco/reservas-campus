const PAGE_DEFAULT = 1;
const LIMIT_DEFAULT = 10;
const LIMIT_MAX = 50;

function aEnteroPositivo(valor, porDefecto) {
  const n = Number(valor);
  return Number.isInteger(n) && n > 0 ? n : porDefecto;
}

// Lee ?page y ?limit de la query. Valores inválidos usan el valor por defecto.
function obtenerPaginacion(query = {}) {
  const page = aEnteroPositivo(query.page, PAGE_DEFAULT);
  const limit = Math.min(aEnteroPositivo(query.limit, LIMIT_DEFAULT), LIMIT_MAX);
  return { page, limit, skip: (page - 1) * limit };
}

function respuestaPaginada(data, total, { page, limit }) {
  return {
    data,
    page,
    limit,
    total,
    totalPages: Math.ceil(total / limit),
  };
}

module.exports = { obtenerPaginacion, respuestaPaginada };
