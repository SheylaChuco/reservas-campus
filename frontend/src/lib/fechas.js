// Utilidades de fecha y hora. Las fechas del API llegan como "YYYY-MM-DD" y las horas como "HH:mm".
// No usamos new Date("YYYY-MM-DD"): el navegador la interpreta como medianoche UTC y en Perú
// (UTC-5) se mostraría el día anterior. Por eso año, mes y día se leen a mano.

export const ZONA_HORARIA = "America/Lima";

const DIAS = ["domingo", "lunes", "martes", "miércoles", "jueves", "viernes", "sábado"];
const MESES = [
  "enero", "febrero", "marzo", "abril", "mayo", "junio",
  "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre",
];

/** "2026-12-05" -> { anio: 2026, mes: 12, dia: 5 } o null si el texto no es válido. */
export function separarFecha(texto) {
  const coincidencia = /^(\d{4})-(\d{2})-(\d{2})$/.exec(texto ?? "");
  if (!coincidencia) return null;
  const [, anio, mes, dia] = coincidencia.map(Number);
  if (mes < 1 || mes > 12 || dia < 1 || dia > 31) return null;
  return { anio, mes, dia };
}

/** Día de la semana (0 = domingo). Date.UTC solo se usa para el cálculo, nunca para mostrar. */
function diaDeLaSemana({ anio, mes, dia }) {
  return new Date(Date.UTC(anio, mes - 1, dia)).getUTCDay();
}

/** "YYYY-MM-DD" de hoy en hora de Lima. */
export function hoyTexto() {
  return new Date().toLocaleDateString("en-CA", { timeZone: ZONA_HORARIA });
}

/** "HH:mm" de la hora actual en Lima. */
export function horaActualTexto() {
  return new Date().toLocaleTimeString("en-GB", {
    timeZone: ZONA_HORARIA,
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  });
}

/**
 * "2026-12-05" -> "sábado 5 de diciembre". Si la fecha es de otro año se agrega el año
 * ("lunes 4 de enero de 2027"). Con { mayuscula: true } empieza con mayúscula.
 */
export function formatearFechaLarga(texto, { mayuscula = false } = {}) {
  const partes = separarFecha(texto);
  if (!partes) return texto ?? "";
  const anioActual = Number(hoyTexto().slice(0, 4));
  let resultado = `${DIAS[diaDeLaSemana(partes)]} ${partes.dia} de ${MESES[partes.mes - 1]}`;
  if (partes.anio !== anioActual) resultado += ` de ${partes.anio}`;
  return mayuscula ? resultado.charAt(0).toUpperCase() + resultado.slice(1) : resultado;
}

/** "08:00", "10:30" -> "08:00 a 10:30". */
export function formatearHorario(horaInicio, horaFin) {
  return `${horaInicio} a ${horaFin}`;
}

/** "HH:mm" -> minutos desde la medianoche. */
export function horaEnMinutos(hora) {
  const [h, m] = hora.split(":").map(Number);
  return h * 60 + m;
}

/** true si el momento (fecha + hora) ya llegó en hora de Lima. Igual que la regla del backend. */
export function yaPaso(fecha, hora) {
  const hoy = hoyTexto();
  if (fecha < hoy) return true;
  if (fecha > hoy) return false;
  return hora <= horaActualTexto();
}

/** Mismo criterio de cruce que el API: [inicio, fin) se solapan; tocarse en el borde no cuenta. */
export function seCruzan(a, b) {
  return a.horaInicio < b.horaFin && a.horaFin > b.horaInicio;
}

/** Minutos desde la medianoche -> "HH:mm". */
export function minutosAHora(minutos) {
  const h = String(Math.floor(minutos / 60)).padStart(2, "0");
  const m = String(minutos % 60).padStart(2, "0");
  return `${h}:${m}`;
}

/** Date -> "YYYY-MM-DD" con la fecha local del navegador (sin pasar por UTC). */
export function fechaLocalTexto(fecha) {
  const m = String(fecha.getMonth() + 1).padStart(2, "0");
  const d = String(fecha.getDate()).padStart(2, "0");
  return `${fecha.getFullYear()}-${m}-${d}`;
}

/** Date -> "HH:mm" con la hora local del navegador. */
export function horaLocalTexto(fecha) {
  return `${String(fecha.getHours()).padStart(2, "0")}:${String(fecha.getMinutes()).padStart(2, "0")}`;
}

const FORMATO_FECHA_HORA = new Intl.DateTimeFormat("es-PE", {
  timeZone: ZONA_HORARIA,
  weekday: "long",
  day: "numeric",
  month: "long",
  year: "numeric",
  hour: "2-digit",
  minute: "2-digit",
  hourCycle: "h23",
});

/** Fecha y hora completas de un instante ISO (por ejemplo creadoEn), en hora de Lima. */
export function formatearFechaHora(iso) {
  return FORMATO_FECHA_HORA.format(new Date(iso));
}

/**
 * Instante ISO -> texto relativo: "hace un momento", "hace 5 min", "hace 3 h", "ayer a las 14:05"
 * o, si es más antiguo, la fecha ("jueves 3 de diciembre, 14:05").
 */
export function tiempoRelativo(iso, ahora = new Date()) {
  const instante = new Date(iso);
  const minutos = Math.floor((ahora - instante) / 60000);
  if (minutos < 1) return "hace un momento";
  if (minutos < 60) return `hace ${minutos} min`;
  if (minutos < 6 * 60) return `hace ${Math.floor(minutos / 60)} h`;

  const dia = instante.toLocaleDateString("en-CA", { timeZone: ZONA_HORARIA });
  const hora = instante.toLocaleTimeString("en-GB", {
    timeZone: ZONA_HORARIA,
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  });
  const hoy = ahora.toLocaleDateString("en-CA", { timeZone: ZONA_HORARIA });
  const ayer = new Date(ahora.getTime() - 24 * 60 * 60 * 1000).toLocaleDateString("en-CA", { timeZone: ZONA_HORARIA });
  if (dia === hoy) return `hoy a las ${hora}`;
  if (dia === ayer) return `ayer a las ${hora}`;
  return `${formatearFechaLarga(dia)}, ${hora}`;
}

/** "Buenos días" (5:00–11:59), "Buenas tardes" (12:00–18:59) o "Buenas noches", según la hora de Lima. */
export function saludoSegunHora() {
  const hora = Number(horaActualTexto().slice(0, 2));
  if (hora >= 5 && hora < 12) return "Buenos días";
  if (hora >= 12 && hora < 19) return "Buenas tardes";
  return "Buenas noches";
}
