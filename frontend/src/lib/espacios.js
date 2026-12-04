import { api } from "@/lib/api";

// Límite máximo que acepta el API en los listados paginados.
export const LIMITE_MAXIMO = 50;

/**
 * GET /espacios -> { data, page, limit, total, totalPages }.
 * Sin el filtro "activo" el API devuelve solo los espacios activos.
 * Cada espacio trae categoria { id, nombre } y encargado { id, nombre }.
 */
export function listarEspacios({ categoriaId, q, page, limit = LIMITE_MAXIMO, signal } = {}) {
  return api("/espacios", { query: { categoriaId, q, page, limit }, signal });
}

/** GET /espacios/:id/disponibilidad?fecha= -> { espacioId, fecha, ocupado: [{ reservaId, horaInicio, horaFin }] }. */
export function obtenerDisponibilidad(espacioId, fecha, { signal } = {}) {
  return api(`/espacios/${espacioId}/disponibilidad`, { query: { fecha }, signal });
}

/** GET /espacios/:id -> espacio con categoria y encargado (también si está desactivado). */
export function obtenerEspacio(id, { signal } = {}) {
  return api(`/espacios/${id}`, { signal });
}

/**
 * GET /espacios/:id/calendario?desde=&hasta= (máximo 62 días) ->
 * { espacioId, desde, hasta, reservas: [{ id, fecha, horaInicio, horaFin, esMia, solicitante?, motivo? }] }.
 * Solo las reservas APROBADAS. `solicitante` y `motivo` llegan únicamente al ADMIN y al encargado del espacio.
 */
export function obtenerCalendario(espacioId, desde, hasta, { signal } = {}) {
  return api(`/espacios/${espacioId}/calendario`, { query: { desde, hasta }, signal });
}
