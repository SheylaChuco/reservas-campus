import { api } from "@/lib/api";

// Cada notificación llega con id, mensaje, leida, creadoEn (ISO) y reserva
// ({ id, fecha, horaInicio, horaFin, estado, espacio: { id, nombre } } o null).

/** GET /notificaciones/no-leidas -> { total }. */
export function contarNoLeidas({ signal } = {}) {
  return api("/notificaciones/no-leidas", { signal });
}

/** GET /notificaciones?leida=&page=&limit= -> { data, page, limit, total, totalPages }, de la más nueva a la más antigua. */
export function listarNotificaciones({ leida, page, limit, signal } = {}) {
  return api("/notificaciones", { query: { leida, page, limit }, signal });
}

/** PATCH /notificaciones/:id/leida. */
export function marcarLeida(id) {
  return api(`/notificaciones/${id}/leida`, { method: "PATCH" });
}

// Pantalla a la que lleva una notificación según el rol de quien la recibe.
const DESTINO_POR_ROL = {
  ESTUDIANTE: "/estudiante/reservas",
  ENCARGADO: "/encargado/solicitudes",
};

export function destinoNotificacion(rol) {
  return DESTINO_POR_ROL[rol] ?? null;
}
