import { api } from "@/lib/api";

// Todas las reservas llegan con fecha "YYYY-MM-DD", horaInicio/horaFin "HH:mm",
// motivo, estado, motivoRechazo y espacio { id, nombre, ubicacion, encargadoId }.

/** POST /reservas (solo ESTUDIANTE). Queda en estado PENDIENTE. */
export function crearReserva({ espacioId, fecha, horaInicio, horaFin, motivo }) {
  return api("/reservas", {
    method: "POST",
    body: { espacioId: Number(espacioId), fecha, horaInicio, horaFin, motivo },
  });
}

/** GET /reservas/mias?estado=&page=&limit= (solo ESTUDIANTE), ordenadas de la más nueva a la más antigua. */
export function listarMisReservas({ estado, page, limit, signal } = {}) {
  return api("/reservas/mias", { query: { estado, page, limit }, signal });
}

/**
 * GET /reservas/pendientes?page=&limit= (ENCARGADO ve las de sus espacios, ADMIN todas).
 * Además trae usuario { id, nombre, correo } del estudiante.
 */
export function listarPendientes({ page, limit, signal } = {}) {
  return api("/reservas/pendientes", { query: { page, limit }, signal });
}

/** PATCH /reservas/:id/cancelar (ESTUDIANTE, solo reservas APROBADAS que no empezaron). */
export function cancelarReserva(id) {
  return api(`/reservas/${id}/cancelar`, { method: "PATCH" });
}

/** PATCH /reservas/:id/aprobar (ENCARGADO). Responde 409 si se cruza con otra aprobada. */
export function aprobarReserva(id) {
  return api(`/reservas/${id}/aprobar`, { method: "PATCH" });
}

/** PATCH /reservas/:id/rechazar (ENCARGADO) con { motivoRechazo }. */
export function rechazarReserva(id, motivoRechazo) {
  return api(`/reservas/${id}/rechazar`, { method: "PATCH", body: { motivoRechazo } });
}
