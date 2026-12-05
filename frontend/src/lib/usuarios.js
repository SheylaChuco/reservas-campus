import { api } from "@/lib/api";

// Todo esto es solo para el ADMIN. Los usuarios llegan sin password, con
// rol { id, nombre }, activo, intentosFallidos y bloqueadoHasta (ISO o null).

/** GET /roles -> [{ id, nombre }]. */
export function listarRoles({ signal } = {}) {
  return api("/roles", { signal });
}

/** GET /usuarios?q=&rolId=&activo=&page=&limit= -> { data, page, limit, total, totalPages }. */
export function listarUsuarios({ q, rolId, activo, page, limit, signal } = {}) {
  return api("/usuarios", { query: { q, rolId, activo, page, limit }, signal });
}

/** POST /usuarios con { nombre, correo, password, rolId }. 409 si el correo ya existe. */
export function crearUsuario({ nombre, correo, password, rolId }) {
  return api("/usuarios", { method: "POST", body: { nombre, correo, password, rolId: Number(rolId) } });
}

/** PATCH /usuarios/:id/rol. 409 si es el último admin o un encargado con espacios activos. */
export function cambiarRolUsuario(id, rolId) {
  return api(`/usuarios/${id}/rol`, { method: "PATCH", body: { rolId: Number(rolId) } });
}

/** PATCH /usuarios/:id/estado. 409 si es el último admin activo. */
export function cambiarEstadoUsuario(id, activo) {
  return api(`/usuarios/${id}/estado`, { method: "PATCH", body: { activo } });
}

/** true si la cuenta está bloqueada por intentos fallidos (bloqueadoHasta en el futuro). */
export function estaBloqueado(usuario, ahora = Date.now()) {
  return Boolean(usuario.bloqueadoHasta) && new Date(usuario.bloqueadoHasta).getTime() > ahora;
}
