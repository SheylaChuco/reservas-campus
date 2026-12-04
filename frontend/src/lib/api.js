import { obtenerToken, borrarToken } from "@/lib/session";

const API_URL = (process.env.NEXT_PUBLIC_API_URL || "http://localhost:3001/api").replace(/\/$/, "");

// Rutas donde un 401 significa "datos incorrectos", no "sesión vencida".
const RUTAS_SIN_SESION = ["/auth/login", "/auth/register"];

export class ApiError extends Error {
  constructor(mensaje, status, datos = null) {
    super(mensaje);
    this.name = "ApiError";
    this.status = status;
    this.datos = datos;
  }
}

function construirUrl(ruta, query) {
  const url = new URL(API_URL + ruta);
  if (query) {
    for (const [clave, valor] of Object.entries(query)) {
      if (valor !== undefined && valor !== null && valor !== "") url.searchParams.set(clave, valor);
    }
  }
  return url;
}

function cerrarSesionYRedirigir() {
  borrarToken();
  if (typeof window !== "undefined" && window.location.pathname !== "/login") {
    window.location.assign("/login");
  }
}

/**
 * Llama al backend. Agrega el token, envía/recibe JSON y convierte las respuestas
 * de error { error } en ApiError(mensaje, status).
 */
export async function api(ruta, { method = "GET", body, query, signal } = {}) {
  const token = obtenerToken();
  const headers = { Accept: "application/json" };
  if (body !== undefined) headers["Content-Type"] = "application/json";
  if (token) headers.Authorization = `Bearer ${token}`;

  let respuesta;
  try {
    respuesta = await fetch(construirUrl(ruta, query), {
      method,
      headers,
      body: body !== undefined ? JSON.stringify(body) : undefined,
      signal,
    });
  } catch (error) {
    if (error.name === "AbortError") throw error;
    throw new ApiError("No se pudo conectar con el servidor. Revisa tu conexión e inténtalo de nuevo.", 0);
  }

  const datos = await respuesta.json().catch(() => null);

  if (!respuesta.ok) {
    if (respuesta.status === 401 && token && !RUTAS_SIN_SESION.includes(ruta)) {
      cerrarSesionYRedirigir();
    }
    throw new ApiError(datos?.error || `Error inesperado (${respuesta.status})`, respuesta.status, datos);
  }

  return datos;
}
