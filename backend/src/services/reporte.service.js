const AppError = require('../utils/AppError');
const { parsearFecha } = require('../utils/validaciones');
const { hoyTexto } = require('../utils/fechas');
const reporteRepository = require('../repositories/reporte.repository');

const LIMIT_DEFAULT = 5;
const LIMIT_MAX = 20;
const ESTADOS = ['PENDIENTE', 'APROBADA', 'RECHAZADA', 'CANCELADA'];
const MESES = [
  'Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio',
  'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre',
];

// ADMIN ve todo el campus; ENCARGADO solo sus espacios.
function alcance(usuario) {
  return usuario.rol === 'ADMIN' ? undefined : usuario.id;
}

function parsearRango(query) {
  const desde = query.desde ? parsearFecha(query.desde, 'desde') : undefined;
  const hasta = query.hasta ? parsearFecha(query.hasta, 'hasta') : undefined;
  if (desde && hasta && desde > hasta) {
    throw new AppError(400, 'La fecha desde no puede ser posterior a hasta');
  }
  return { desde, hasta };
}

async function espaciosMasUsados(usuario, query = {}) {
  const { desde, hasta } = parsearRango(query);

  let limit = LIMIT_DEFAULT;
  if (query.limit !== undefined && query.limit !== '') {
    const n = Number(query.limit);
    if (!Number.isInteger(n) || n <= 0) throw new AppError(400, 'El parámetro limit debe ser un entero mayor a 0');
    limit = Math.min(n, LIMIT_MAX);
  }

  return reporteRepository.espaciosMasUsados({ encargadoId: alcance(usuario), desde, hasta, limit });
}

async function reservasPorMes(usuario, query = {}) {
  let anio = Number(hoyTexto().slice(0, 4));
  if (query.anio !== undefined && query.anio !== '') {
    anio = Number(query.anio);
    if (!Number.isInteger(anio) || anio < 2000 || anio > 2100) {
      throw new AppError(400, 'El parámetro anio debe ser un año válido (2000-2100)');
    }
  }

  const filas = await reporteRepository.reservasPorMes({
    encargadoId: alcance(usuario),
    desde: new Date(`${anio}-01-01T00:00:00.000Z`),
    hasta: new Date(`${anio}-12-31T00:00:00.000Z`),
  });
  const porMes = new Map(filas.map((f) => [f.mes, f.total]));

  return MESES.map((nombreMes, i) => ({ mes: i + 1, nombreMes, total: porMes.get(i + 1) || 0 }));
}

async function reservasPorEstado(usuario, query = {}) {
  const { desde, hasta } = parsearRango(query);
  const grupos = await reporteRepository.reservasPorEstado({ encargadoId: alcance(usuario), desde, hasta });

  const resultado = Object.fromEntries(ESTADOS.map((e) => [e, 0]));
  for (const g of grupos) resultado[g.estado] = g._count._all;
  return resultado;
}

module.exports = { espaciosMasUsados, reservasPorMes, reservasPorEstado };
