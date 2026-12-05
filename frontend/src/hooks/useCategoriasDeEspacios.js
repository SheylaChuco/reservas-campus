"use client";

import { useMemo } from "react";
import { useCarga } from "@/hooks/useCarga";
import { LIMITE_MAXIMO, listarEspacios } from "@/lib/espacios";

/**
 * Map espacioId -> nombre de su categoría, para elegir la foto de cada espacio en listas de
 * reservas (las reservas traen el espacio sin su categoría). Usa GET /espacios con activos e
 * inactivos. Mientras carga (o si falla) el Map está vacío y se usa la foto genérica.
 */
export function useCategoriasDeEspacios() {
  const { datos } = useCarga("categorias-de-espacios", async (signal) => {
    const [activos, inactivos] = await Promise.all([
      listarEspacios({ activo: "true", limit: LIMITE_MAXIMO, signal }),
      listarEspacios({ activo: "false", limit: LIMITE_MAXIMO, signal }),
    ]);
    return [...activos.data, ...inactivos.data];
  });

  return useMemo(() => new Map((datos ?? []).map((e) => [e.id, e.categoria?.nombre])), [datos]);
}
