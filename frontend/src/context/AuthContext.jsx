"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { iniciarSesion, obtenerUsuarioActual, registrarUsuario } from "@/lib/auth";
import { borrarToken, guardarToken, obtenerToken } from "@/lib/session";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const router = useRouter();
  const [usuario, setUsuario] = useState(null);
  const [cargando, setCargando] = useState(true);

  // Carga inicial: si hay token, pide el usuario actual al API.
  useEffect(() => {
    let activo = true;

    async function cargarUsuario() {
      if (!obtenerToken()) {
        setCargando(false);
        return;
      }
      try {
        const actual = await obtenerUsuarioActual();
        if (activo) setUsuario(actual);
      } catch {
        if (activo) {
          borrarToken();
          setUsuario(null);
        }
      } finally {
        if (activo) setCargando(false);
      }
    }

    cargarUsuario();
    return () => {
      activo = false;
    };
  }, []);

  const login = useCallback(async (correo, password) => {
    const { token, usuario: datos } = await iniciarSesion(correo, password);
    guardarToken(token);
    setUsuario(datos);
    return datos;
  }, []);

  const registrar = useCallback(
    async ({ nombre, correo, password }) => {
      await registrarUsuario({ nombre, correo, password });
      return login(correo, password);
    },
    [login],
  );

  const logout = useCallback(() => {
    borrarToken();
    setUsuario(null);
    router.replace("/login");
    router.refresh();
  }, [router]);

  const valor = useMemo(
    () => ({ usuario, cargando, login, registrar, logout }),
    [usuario, cargando, login, registrar, logout],
  );

  return <AuthContext.Provider value={valor}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const contexto = useContext(AuthContext);
  if (!contexto) throw new Error("useAuth debe usarse dentro de <AuthProvider>");
  return contexto;
}
