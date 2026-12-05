import { horaEnMinutos, minutosAHora } from "@/lib/fechas";

// Reglas de duración y horario de las reservas.
// IMPORTANTE: deben coincidir con backend/src/config/reservas.js. El backend es quien valida;
// aquí solo se usan para ofrecer opciones válidas en el formulario.
export const DURACION_MIN_MINUTOS = 30;
export const DURACION_MAX_MINUTOS = 120;
export const INTERVALO_MINUTOS = 30;
export const HORA_APERTURA = "07:00";
export const HORA_CIERRE = "22:00";

/** 30 -> "30 min", 120 -> "2 h", 90 -> "1 h 30 min". */
export function formatearDuracion(minutos) {
  const horas = Math.floor(minutos / 60);
  const resto = minutos % 60;
  if (horas === 0) return `${resto} min`;
  return resto === 0 ? `${horas} h` : `${horas} h ${resto} min`;
}

function duracionEnTexto(minutos) {
  if (minutos % 60 === 0) {
    const horas = minutos / 60;
    return `${horas} ${horas === 1 ? "hora" : "horas"}`;
  }
  return minutos < 60 ? `${minutos} minutos` : formatearDuracion(minutos);
}

export const TEXTO_AYUDA_HORARIO = `Reservas de ${duracionEnTexto(DURACION_MIN_MINUTOS)} a ${duracionEnTexto(
  DURACION_MAX_MINUTOS,
)}, entre ${HORA_APERTURA} y ${HORA_CIERRE}`;

function horasEntre(desdeMin, hastaMin) {
  const horas = [];
  for (let m = desdeMin; m <= hastaMin; m += INTERVALO_MINUTOS) horas.push(minutosAHora(m));
  return horas;
}

/** Horas de inicio: desde la apertura hasta la duración mínima antes del cierre (07:00 ... 21:30). */
export function opcionesHoraInicio() {
  return horasEntre(horaEnMinutos(HORA_APERTURA), horaEnMinutos(HORA_CIERRE) - DURACION_MIN_MINUTOS);
}

/** Horas de fin para un inicio dado: de inicio + mínimo a inicio + máximo, sin pasar del cierre. */
export function opcionesHoraFin(horaInicio) {
  if (!horaInicio) return [];
  const inicio = horaEnMinutos(horaInicio);
  return horasEntre(
    inicio + DURACION_MIN_MINUTOS,
    Math.min(inicio + DURACION_MAX_MINUTOS, horaEnMinutos(HORA_CIERRE)),
  );
}

/** Minutos entre dos horas "HH:mm" (0 si falta alguna o el fin no es posterior). */
export function duracionMinutos(horaInicio, horaFin) {
  if (!horaInicio || !horaFin) return 0;
  return Math.max(horaEnMinutos(horaFin) - horaEnMinutos(horaInicio), 0);
}

/** 30 -> "00:30:00" (formato de duración que usa el calendario). */
export function minutosComoDuracion(minutos) {
  return `${minutosAHora(minutos)}:00`;
}

/**
 * Revisa un horario con las reglas de duración y horario. Devuelve el mensaje del primer
 * problema o null si es válido. (El backend vuelve a validar; esto es para avisar en vivo).
 */
export function problemaDeHorario(horaInicio, horaFin) {
  if (!horaInicio || !horaFin) return null;
  if (horaFin <= horaInicio) return "La hora de fin debe ser posterior a la de inicio.";
  const duracion = duracionMinutos(horaInicio, horaFin);
  if (duracion < DURACION_MIN_MINUTOS) {
    return `La reserva debe durar como mínimo ${formatearDuracion(DURACION_MIN_MINUTOS)}.`;
  }
  if (duracion > DURACION_MAX_MINUTOS) {
    return `La reserva puede durar como máximo ${formatearDuracion(DURACION_MAX_MINUTOS)}; ahora dura ${formatearDuracion(duracion)}.`;
  }
  if (horaEnMinutos(horaInicio) % INTERVALO_MINUTOS || horaEnMinutos(horaFin) % INTERVALO_MINUTOS) {
    return `Las horas deben ir en bloques de ${formatearDuracion(INTERVALO_MINUTOS)}.`;
  }
  if (horaInicio < HORA_APERTURA || horaFin > HORA_CIERRE) {
    return `El horario debe estar entre ${HORA_APERTURA} y ${HORA_CIERRE}.`;
  }
  return null;
}
