import { api } from "@/lib/api";

/** GET /categorias -> [{ id, nombre }] (sin paginar). */
export function listarCategorias({ signal } = {}) {
  return api("/categorias", { signal });
}

/** POST /categorias (solo ADMIN). 409 si el nombre ya existe. */
export function crearCategoria(nombre) {
  return api("/categorias", { method: "POST", body: { nombre } });
}

/** PUT /categorias/:id (solo ADMIN). 409 si el nombre ya existe. */
export function actualizarCategoria(id, nombre) {
  return api(`/categorias/${id}`, { method: "PUT", body: { nombre } });
}
