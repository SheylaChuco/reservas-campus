const ZONA_HORARIA = 'America/Lima';

// Fecha de hoy en Lima como Date a medianoche UTC (igual que se guardan las columnas @db.Date).
function hoyComoFecha() {
  const hoy = new Date().toLocaleDateString('en-CA', { timeZone: ZONA_HORARIA }); // YYYY-MM-DD
  return new Date(`${hoy}T00:00:00.000Z`);
}

// Las columnas @db.Time llegan como Date del 1970-01-01 en UTC; devuelve "HH:MM".
function formatearHora(fecha) {
  return fecha.toISOString().slice(11, 16);
}

module.exports = { ZONA_HORARIA, hoyComoFecha, formatearHora };
