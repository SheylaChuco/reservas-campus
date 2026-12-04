import { CalendarCheck, CalendarX } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { ErrorCarga } from "@/components/comun/ErrorCarga";
import { formatearHorario, horaEnMinutos } from "@/lib/fechas";
import { HORA_APERTURA, HORA_CIERRE } from "@/lib/reglasReserva";

const INICIO = horaEnMinutos(HORA_APERTURA);
const DURACION = horaEnMinutos(HORA_CIERRE) - INICIO;
const MARCAS = ["07:00", "10:00", "13:00", "16:00", "19:00", "22:00"];

// Posición en % dentro de la línea de 07:00 a 22:00 (recortada a ese rango).
function posicion(horaInicio, horaFin) {
  const ini = Math.max(horaEnMinutos(horaInicio), INICIO);
  const fin = Math.min(horaEnMinutos(horaFin), INICIO + DURACION);
  return { left: `${((ini - INICIO) / DURACION) * 100}%`, width: `${(Math.max(fin - ini, 0) / DURACION) * 100}%` };
}

/**
 * Franjas ya ocupadas (reservas aprobadas) de un espacio en un día, como línea de tiempo y como lista.
 * `seleccion` es el horario que está eligiendo el estudiante, para compararlo.
 */
export function DisponibilidadDia({ ocupado, cargando, error, onReintentar, seleccion }) {
  if (error) return <ErrorCarga error={error} onReintentar={onReintentar} />;

  if (cargando || !ocupado) {
    return (
      <div aria-busy="true" aria-label="Cargando disponibilidad" className="space-y-2">
        <Skeleton className="h-8 w-full" />
        <Skeleton className="h-4 w-48" />
      </div>
    );
  }

  const seleccionValida = seleccion?.horaInicio && seleccion?.horaFin && seleccion.horaFin > seleccion.horaInicio;

  return (
    <div className="animate-fade-in space-y-3">
      <div aria-hidden="true">
        <div className="relative h-8 overflow-hidden rounded-lg border bg-primary-soft/50">
          {ocupado.map((franja) => (
            <div
              key={franja.reservaId}
              className="absolute inset-y-0 bg-gray-300"
              style={posicion(franja.horaInicio, franja.horaFin)}
            />
          ))}
          {seleccionValida && (
            <div
              className="absolute inset-y-1 rounded-md border-2 border-primary bg-primary/15 transition-all duration-200"
              style={posicion(seleccion.horaInicio, seleccion.horaFin)}
            />
          )}
        </div>
        <div className="relative mt-1 h-4 text-[11px] text-muted-foreground">
          {MARCAS.map((hora, i) => (
            <span
              key={hora}
              className="absolute -translate-x-1/2 first:translate-x-0 last:-translate-x-full"
              style={{ left: `${(i / (MARCAS.length - 1)) * 100}%` }}
            >
              {hora}
            </span>
          ))}
        </div>
        <div className="mt-2 flex flex-wrap gap-4 text-xs text-muted-foreground">
          <span className="flex items-center gap-1.5">
            <span className="size-3 rounded-sm bg-gray-300" /> Ocupado
          </span>
          <span className="flex items-center gap-1.5">
            <span className="size-3 rounded-sm border-2 border-primary bg-primary/15" /> Tu horario
          </span>
        </div>
      </div>

      {ocupado.length === 0 ? (
        <p className="flex items-center gap-2 text-sm text-primary-strong">
          <CalendarCheck className="size-4" aria-hidden="true" />
          Sin reservas ese día. Todo el horario está libre.
        </p>
      ) : (
        <div className="text-sm">
          <p className="mb-1.5 flex items-center gap-2 font-medium">
            <CalendarX className="size-4 text-muted-foreground" aria-hidden="true" />
            Franjas ocupadas ese día:
          </p>
          <ul className="flex flex-wrap gap-2">
            {ocupado.map((franja) => (
              <li key={franja.reservaId} className="rounded-full border bg-muted px-3 py-1 text-xs font-medium">
                {formatearHorario(franja.horaInicio, franja.horaFin)}
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
