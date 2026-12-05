"use client";

import { useCarga } from "@/hooks/useCarga";
import { listarCategorias } from "@/lib/categorias";
import { LIMITE_MAXIMO } from "@/lib/espacios";
import { listarRoles, listarUsuarios } from "@/lib/usuarios";

/** Roles del sistema (GET /roles). */
export function useRoles() {
  return useCarga("roles", (signal) => listarRoles({ signal }));
}

/** Categorías (GET /categorias). */
export function useCategorias() {
  return useCarga("categorias", (signal) => listarCategorias({ signal }));
}

/**
 * Usuarios activos con rol ENCARGADO: se busca el id del rol con GET /roles y luego
 * GET /usuarios?rolId=&activo=true. Devuelve { encargados, cargando, error, recargar }.
 */
export function useEncargados() {
  const roles = useRoles();
  const rolId = roles.datos?.find((r) => r.nombre === "ENCARGADO")?.id;
  const usuarios = useCarga(rolId ? `encargados|${rolId}` : null, (signal) =>
    listarUsuarios({ rolId, activo: "true", limit: LIMITE_MAXIMO, signal }),
  );
  return {
    encargados: usuarios.datos?.data ?? [],
    cargando: !roles.datos || !usuarios.datos,
    error: roles.error || usuarios.error,
    recargar: roles.error ? roles.recargar : usuarios.recargar,
  };
}
