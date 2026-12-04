import Cookies from "js-cookie";

export const NOMBRE_COOKIE_TOKEN = "token";

export function obtenerToken() {
  return Cookies.get(NOMBRE_COOKIE_TOKEN);
}

export function guardarToken(token) {
  Cookies.set(NOMBRE_COOKIE_TOKEN, token, {
    expires: 1, // 1 día
    sameSite: "lax",
    secure: typeof window !== "undefined" && window.location.protocol === "https:",
  });
}

export function borrarToken() {
  Cookies.remove(NOMBRE_COOKIE_TOKEN);
}
