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
