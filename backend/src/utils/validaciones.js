const AppError = require('./AppError');

// Convierte un id (de params, query o body) a entero positivo o lanza 400.
function parsearId(valor, campo = 'id') {
  const n = Number(valor);
  if (valor === null || valor === undefined || valor === '' || !Number.isInteger(n) || n <= 0) {
    throw new AppError(400, `El campo ${campo} debe ser un número entero válido`);
  }
  return n;
}

function textoObligatorio(valor, campo) {
  const limpio = typeof valor === 'string' ? valor.trim() : '';
  if (!limpio) throw new AppError(400, `El campo ${campo} es obligatorio`);
  return limpio;
}

// Valida "YYYY-MM-DD" y que sea una fecha real (rechaza 2026-02-30). Devuelve Date en UTC.
function parsearFecha(valor, campo = 'fecha') {
  if (typeof valor !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(valor)) {
    throw new AppError(400, `El campo ${campo} es obligatorio y debe tener el formato YYYY-MM-DD`);
  }
  const fecha = new Date(`${valor}T00:00:00.000Z`);
  if (Number.isNaN(fecha.getTime()) || fecha.toISOString().slice(0, 10) !== valor) {
    throw new AppError(400, `El campo ${campo} no es una fecha válida`);
  }
  return fecha;
}

module.exports = { parsearId, textoObligatorio, parsearFecha };
