const ZONA_HORARIA = 'America/Lima';

// "YYYY-MM-DD" de hoy en Lima.
function hoyTexto() {
  return new Date().toLocaleDateString('en-CA', { timeZone: ZONA_HORARIA });
}

// Fecha de hoy en Lima como Date a medianoche UTC (igual que se guardan las columnas @db.Date).
function hoyComoFecha() {
  return new Date(`${hoyTexto()}T00:00:00.000Z`);
}

// "HH:MM" de la hora actual en Lima.
function horaActualTexto() {
  return new Date().toLocaleTimeString('en-GB', {
    timeZone: ZONA_HORARIA,
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
  });
}

// "HH:MM" -> Date 1970-01-01THH:MM:00Z (formato de las columnas @db.Time).
function horaComoFecha(texto) {
  return new Date(`1970-01-01T${texto}:00.000Z`);
}

// Las columnas @db.Time llegan como Date del 1970-01-01 en UTC; devuelve "HH:MM".
function formatearHora(fecha) {
  return fecha.toISOString().slice(11, 16);
}

// Las columnas @db.Date llegan como Date a medianoche UTC; devuelve "YYYY-MM-DD".
function formatearFecha(fecha) {
  return fecha.toISOString().slice(0, 10);
}

// true si el inicio (fecha "YYYY-MM-DD" + hora "HH:MM") ya pasó en hora de Lima.
function yaEmpezo(fechaTexto, horaTexto) {
  const hoy = hoyTexto();
  if (fechaTexto < hoy) return true;
  if (fechaTexto > hoy) return false;
  return horaTexto <= horaActualTexto();
}

module.exports = {
  ZONA_HORARIA,
  hoyTexto,
  hoyComoFecha,
  horaActualTexto,
  horaComoFecha,
  formatearHora,
  formatearFecha,
  yaEmpezo,
};
