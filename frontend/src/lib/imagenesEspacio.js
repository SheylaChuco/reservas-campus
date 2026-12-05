// Foto de un espacio según el nombre de su categoría (sin distinguir mayúsculas ni tildes).
const POR_CATEGORIA = {
  aula: "/images/aula.jpg",
  laboratorio: "/images/laboratorio.jpg",
  auditorio: "/images/auditorio.jpg",
  "sala de reuniones": "/images/sala-reuniones.jpg",
  "cancha deportiva": "/images/cancha.jpg",
};
export const IMAGEN_POR_DEFECTO = "/images/espacio.jpg";

/** "Laboratório " -> "laboratorio" (minúsculas, sin tildes ni espacios extra). */
export function normalizarTexto(texto = "") {
  return texto
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .trim()
    .replace(/\s+/g, " ");
}

/** Ruta de la foto para una categoría: "Sala de Reuniones" -> "/images/sala-reuniones.jpg". */
export function imagenDeCategoria(nombreCategoria) {
  return POR_CATEGORIA[normalizarTexto(nombreCategoria ?? "")] ?? IMAGEN_POR_DEFECTO;
}
