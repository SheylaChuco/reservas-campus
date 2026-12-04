export const ROLES = ["ESTUDIANTE", "ENCARGADO", "ADMIN"];

export const ETIQUETA_ROL = {
  ESTUDIANTE: "Estudiante",
  ENCARGADO: "Encargado",
  ADMIN: "Administrador",
};

const PANEL_POR_ROL = {
  ESTUDIANTE: "/estudiante",
  ENCARGADO: "/encargado",
  ADMIN: "/admin",
};

// Ruta del panel de un rol. Si el rol no es válido, manda al login.
export function rutaPanel(rol) {
  return PANEL_POR_ROL[rol] ?? "/login";
}

// Prefijo de ruta -> rol que puede entrar.
export const PREFIJOS_POR_ROL = [
  { prefijo: "/estudiante", rol: "ESTUDIANTE" },
  { prefijo: "/encargado", rol: "ENCARGADO" },
  { prefijo: "/admin", rol: "ADMIN" },
];
