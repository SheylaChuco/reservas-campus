import { api } from "@/lib/api";

// Límite máximo que acepta el API en los listados paginados.
export const LIMITE_MAXIMO = 50;

/**
 * GET /espacios -> { data, page, limit, total, totalPages }.
 * Sin el filtro `activo` ("true" o "false") el API devuelve solo los espacios activos.
 * Cada espacio trae categoria { id, nombre } y encargado { id, nombre }.
 */
export function listarEspacios({ categoriaId, q, activo, page, limit = LIMITE_MAXIMO, signal } = {}) {
  return api("/espacios", { query: { categoriaId, q, activo, page, limit }, signal });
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

// ---------- Administración (solo ADMIN) ----------

function cuerpoEspacio({ nombre, categoriaId, encargadoId, capacidad, ubicacion, descripcion }) {
  return {
    nombre,
    categoriaId: Number(categoriaId),
    encargadoId: Number(encargadoId),
    capacidad: Number(capacidad),
    ubicacion,
    descripcion: descripcion?.trim() ? descripcion : null,
  };
}

/** POST /espacios. */
export function crearEspacio(datos) {
  return api("/espacios", { method: "POST", body: cuerpoEspacio(datos) });
}

/** PUT /espacios/:id (no cambia `activo`). */
export function actualizarEspacio(id, datos) {
  return api(`/espacios/${id}`, { method: "PUT", body: cuerpoEspacio(datos) });
}

/** PATCH /espacios/:id/desactivar (409 si tiene reservas futuras pendientes o aprobadas). */
export function desactivarEspacio(id) {
  return api(`/espacios/${id}/desactivar`, { method: "PATCH" });
}

/** PATCH /espacios/:id/activar (409 si su encargado ya no es un ENCARGADO activo). */
export function activarEspacio(id) {
  return api(`/espacios/${id}/activar`, { method: "PATCH" });
}
