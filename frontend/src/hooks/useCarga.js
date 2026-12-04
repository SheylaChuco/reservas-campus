"use client";

import { useCallback, useEffect, useRef, useState } from "react";

/**
 * Carga datos con una función de src/lib y expone { datos, cargando, error, recargar }.
 * - `clave`: cuando cambia se vuelve a cargar (por ejemplo "APROBADA|2"). Con null no se carga nada.
 * - `cargar(signal)`: función que hace la petición; la anterior se cancela si cambia la clave.
 * Mientras recarga se conservan los datos anteriores. `vigente` indica si esos datos son de la
 * clave actual (true al usar recargar) o de una anterior (false al cambiar de página o filtro),
 * para decidir si mostrar skeletons o dejar la lista visible.
 */
export function useCarga(clave, cargar) {
  const [estado, setEstado] = useState({ datos: null, claveDatos: null, cargando: clave !== null, error: null });
  const [intento, setIntento] = useState(0);
  const cargarRef = useRef(cargar);

  useEffect(() => {
    cargarRef.current = cargar;
  });

  useEffect(() => {
    if (clave === null) {
      setEstado({ datos: null, claveDatos: null, cargando: false, error: null });
      return undefined;
    }

    const controlador = new AbortController();
    setEstado((anterior) => ({ ...anterior, cargando: true, error: null }));

    cargarRef
      .current(controlador.signal)
      .then((datos) => setEstado({ datos, claveDatos: clave, cargando: false, error: null }))
      .catch((error) => {
        if (error.name === "AbortError") return;
        setEstado((anterior) => ({ ...anterior, cargando: false, error }));
      });

    return () => controlador.abort();
  }, [clave, intento]);

  const recargar = useCallback(() => setIntento((n) => n + 1), []);

  const { claveDatos, ...resto } = estado;
  return { ...resto, vigente: estado.datos !== null && claveDatos === clave, recargar };
}
