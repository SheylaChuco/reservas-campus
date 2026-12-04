"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { usePathname } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { contarNoLeidas } from "@/lib/notificaciones";

const INTERVALO_MS = 60 * 1000;
const NotificacionesContext = createContext({ noLeidas: 0, actualizar: () => {} });

/**
 * Cantidad de notificaciones no leídas del usuario con sesión.
 * Se actualiza al cargar, al cambiar de pantalla y cada 60 segundos.
 */
export function NotificacionesProvider({ children }) {
  const { usuario } = useAuth();
  const pathname = usePathname();
  const [noLeidas, setNoLeidas] = useState(0);

  const actualizar = useCallback(async () => {
    try {
      const { total } = await contarNoLeidas();
      setNoLeidas(total);
    } catch {
      // Si falla, se mantiene el último valor; se reintenta en la siguiente actualización.
    }
  }, []);

  const conSesion = Boolean(usuario);

  useEffect(() => {
    if (conSesion) actualizar();
  }, [conSesion, pathname, actualizar]);

  useEffect(() => {
    if (!conSesion) return undefined;
    const id = setInterval(actualizar, INTERVALO_MS);
    return () => clearInterval(id);
  }, [conSesion, actualizar]);

  const valor = useMemo(() => ({ noLeidas: conSesion ? noLeidas : 0, actualizar }), [conSesion, noLeidas, actualizar]);
  return <NotificacionesContext.Provider value={valor}>{children}</NotificacionesContext.Provider>;
}

export function useNotificaciones() {
  return useContext(NotificacionesContext);
}
