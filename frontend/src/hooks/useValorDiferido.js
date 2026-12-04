"use client";

import { useEffect, useState } from "react";

/** Devuelve `valor` después de `ms` sin cambios (para no llamar al API en cada tecla). */
export function useValorDiferido(valor, ms = 300) {
  const [diferido, setDiferido] = useState(valor);
  useEffect(() => {
    const t = setTimeout(() => setDiferido(valor), ms);
    return () => clearTimeout(t);
  }, [valor, ms]);
  return diferido;
}
