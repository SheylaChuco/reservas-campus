// Convierte los PNG originales a JPG livianos para la web.
// Uso (desde frontend/): npm run optimizar:imagenes
// - Si hay PNG en public/images/, primero se mueven a imagenes-originales/ (fuera de public).
// - Desde imagenes-originales/ se generan public/images/<nombre>.jpg (calidad 80, progresivo,
//   ancho máximo 1600 px; campus-hero hasta 1920 px). Si un JPG pasa de 400 KB, se baja la calidad.
import { mkdir, readdir, rename, stat } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";

const RAIZ = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const PUBLICAS = path.join(RAIZ, "public", "images");
const ORIGINALES = path.join(RAIZ, "imagenes-originales");
const LIMITE_BYTES = 400 * 1024;
const CALIDAD = 80;
const CALIDAD_MINIMA = 50;
const ANCHO = { "campus-hero": 1920 };
const ANCHO_POR_DEFECTO = 1600;

const kb = (bytes) => `${(bytes / 1024).toFixed(0)} KB`;
const mb = (bytes) => `${(bytes / 1024 / 1024).toFixed(2)} MB`;

async function moverOriginales() {
  await mkdir(ORIGINALES, { recursive: true });
  for (const archivo of await readdir(PUBLICAS)) {
    if (archivo.toLowerCase().endsWith(".png")) {
      await rename(path.join(PUBLICAS, archivo), path.join(ORIGINALES, archivo));
      console.log(`Movido a imagenes-originales/: ${archivo}`);
    }
  }
}

async function convertir(archivo) {
  const nombre = path.parse(archivo).name;
  const origen = path.join(ORIGINALES, archivo);
  const destino = path.join(PUBLICAS, `${nombre}.jpg`);
  const ancho = ANCHO[nombre] ?? ANCHO_POR_DEFECTO;

  let calidad = CALIDAD;
  let datos;
  for (;;) {
    datos = await sharp(origen)
      .rotate() // respeta la orientación EXIF
      .resize({ width: ancho, withoutEnlargement: true })
      .flatten({ background: "#ffffff" }) // JPG no tiene transparencia
      .jpeg({ quality: calidad, progressive: true, mozjpeg: true })
      .toBuffer();
    if (datos.length <= LIMITE_BYTES || calidad <= CALIDAD_MINIMA) break;
    calidad -= 5;
  }
  await sharp(datos).toFile(destino);

  const antes = (await stat(origen)).size;
  return { nombre, antes, despues: datos.length, calidad };
}

await mkdir(PUBLICAS, { recursive: true });
await moverOriginales();

const pngs = (await readdir(ORIGINALES)).filter((a) => a.toLowerCase().endsWith(".png"));
if (pngs.length === 0) {
  console.log("No hay PNG en imagenes-originales/. Nada que convertir.");
  process.exit(0);
}

let totalAntes = 0;
let totalDespues = 0;
console.log("\nImagen              PNG original   JPG optimizado   Calidad");
for (const archivo of pngs) {
  const r = await convertir(archivo);
  totalAntes += r.antes;
  totalDespues += r.despues;
  const aviso = r.despues > LIMITE_BYTES ? "  (supera 400 KB)" : "";
  console.log(`${r.nombre.padEnd(20)}${mb(r.antes).padStart(12)}   ${kb(r.despues).padStart(14)}   ${String(r.calidad).padStart(7)}${aviso}`);
}
console.log(`${"Total".padEnd(20)}${mb(totalAntes).padStart(12)}   ${kb(totalDespues).padStart(14)}`);
