import { ROLES } from "@/lib/roles";

// Lee el payload de un JWT SIN verificar la firma. Solo sirve para decidir qué mostrar
// en la interfaz; quien valida de verdad el token es el API.
export function decodificarPayload(token) {
  try {
    const [, payload] = token.split(".");
    const base64 = payload
      .replace(/-/g, "+")
      .replace(/_/g, "/")
      .padEnd(Math.ceil(payload.length / 4) * 4, "=");
    return JSON.parse(atob(base64));
  } catch {
    return null;
  }
}

// Devuelve { id, rol } si el token tiene un rol válido y no está vencido; si no, null.
export function leerSesionDeToken(token) {
  if (!token) return null;
  const payload = decodificarPayload(token);
  if (!payload || !ROLES.includes(payload.rol)) return null;
  if (typeof payload.exp === "number" && payload.exp * 1000 <= Date.now()) return null;
  return { id: payload.id, rol: payload.rol };
}
