"use client";

import { useEffect, useState } from "react";
import { useCarga } from "@/hooks/useCarga";
import { useValorDiferido } from "@/hooks/useValorDiferido";

/**
 * Estado de un listado paginado con filtros: { filtros, cambiarFiltro, page, setPage, datos, ... }.
 * - El filtro `q` (búsqueda) se aplica con una pequeña espera para no llamar al API en cada tecla.
 * - Cambiar un filtro vuelve a la página 1.
 * - `cargar({ ...filtros, page, signal })` debe devolver { data, page, limit, total, totalPages }.
 */
export function useListado(filtrosIniciales, cargar) {
  const [filtros, setFiltros] = useState(filtrosIniciales);
  const [page, setPage] = useState(1);
  const q = useValorDiferido((filtros.q ?? "").trim());

  const aplicados = { ...filtros, q };
  const carga = useCarga(JSON.stringify({ ...aplicados, page }), (signal) => cargar({ ...aplicados, page, signal }));

  // Si una acción deja vacía la última página, retrocede una.
  useEffect(() => {
    if (carga.datos && carga.datos.data.length === 0 && page > 1) setPage((p) => p - 1);
  }, [carga.datos, page]);

  function cambiarFiltro(nombre, valor) {
    setFiltros((anteriores) => ({ ...anteriores, [nombre]: valor }));
    setPage(1);
  }

  return { filtros, cambiarFiltro, page, setPage, ...carga };
}
