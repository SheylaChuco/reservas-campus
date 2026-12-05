// Colores de los gráficos (hex, porque recharts los escribe como atributos SVG).
// Son los mismos tonos de Tailwind que usa la interfaz.
export const TEAL = {
  100: "#ccfbf1",
  300: "#5eead4",
  500: "#14b8a6",
  600: "#0d9488",
  700: "#0f766e",
  800: "#115e59",
};

export const GRIS = { 200: "#e5e7eb", 500: "#6b7280" };

// Igual que EstadoBadge: PENDIENTE ámbar, APROBADA teal, RECHAZADA rojo suave, CANCELADA gris.
export const COLOR_ESTADO = {
  PENDIENTE: "#fbbf24", // amber-400
  APROBADA: TEAL[600],
  RECHAZADA: "#f87171", // red-400
  CANCELADA: "#9ca3af", // gray-400
};
