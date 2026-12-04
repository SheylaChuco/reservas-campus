import { api } from "@/lib/api";

export function iniciarSesion(correo, password) {
  return api("/auth/login", { method: "POST", body: { correo, password } });
}

export function registrarUsuario({ nombre, correo, password }) {
  return api("/auth/register", { method: "POST", body: { nombre, correo, password } });
}

export function obtenerUsuarioActual() {
  return api("/auth/me");
}
