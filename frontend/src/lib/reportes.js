import { api } from "@/lib/api";

// Reportes (ADMIN ve todo el campus; ENCARGADO solo sus espacios: el API filtra por rol).
// "Espacios más usados" y "por mes" cuentan solo reservas APROBADAS; "por estado" cuenta todas.

/** GET /reportes/espacios-mas-usados -> [{ espacioId, nombre, totalReservas, horasReservadas }]. */
export function espaciosMasUsados({ desde, hasta, limit, signal } = {}) {
  return api("/reportes/espacios-mas-usados", { query: { desde, hasta, limit }, signal });
}

/** GET /reportes/reservas-por-mes?anio= -> 12 elementos [{ mes, nombreMes, total }]. */
export function reservasPorMes({ anio, signal } = {}) {
  return api("/reportes/reservas-por-mes", { query: { anio }, signal });
}

/** GET /reportes/reservas-por-estado -> { PENDIENTE, APROBADA, RECHAZADA, CANCELADA }. */
export function reservasPorEstado({ desde, hasta, signal } = {}) {
  return api("/reportes/reservas-por-estado", { query: { desde, hasta }, signal });
}
