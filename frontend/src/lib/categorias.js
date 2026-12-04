import { api } from "@/lib/api";

/** GET /categorias -> [{ id, nombre }] (sin paginar). */
export function listarCategorias({ signal } = {}) {
  return api("/categorias", { signal });
}
