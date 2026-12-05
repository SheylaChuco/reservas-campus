"use client";

import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { formatearHorario, horaEnMinutos } from "@/lib/fechas";
import { HORA_APERTURA, HORA_CIERRE } from "@/lib/reglasReserva";
import { cn } from "@/lib/utils";

const INICIO = horaEnMinutos(HORA_APERTURA);
const FIN = horaEnMinutos(HORA_CIERRE);
const DURACION = FIN - INICIO;
const HORAS = Array.from({ length: DURACION / 60 + 1 }, (_, i) => INICIO / 60 + i); // 7 ... 22

function posicion(horaInicio, horaFin) {
  const ini = Math.max(horaEnMinutos(horaInicio), INICIO);
  const fin = Math.min(horaEnMinutos(horaFin), FIN);
  return { left: `${((ini - INICIO) / DURACION) * 100}%`, width: `${(Math.max(fin - ini, 0) / DURACION) * 100}%` };
}

/**
 * Ocupación de un día de 07:00 a 22:00. Libre en teal suave, ocupado (reservas APROBADAS) en
 * rojo suave con tooltip, y el tramo que se está eligiendo en teal fuerte (rojo si choca).
 */
export function LineaTiempo({ ocupadas, seleccion, conflicto }) {
  const haySeleccion = seleccion?.horaInicio && seleccion?.horaFin && seleccion.horaFin > seleccion.horaInicio;

  return (
    <TooltipProvider delayDuration={100}>
      <div className="space-y-2">
        <div className="relative h-14 overflow-hidden rounded-xl bg-teal-100/80 ring-1 ring-teal-200/70 ring-inset">
          {/* Marcas cada hora */}
          {HORAS.slice(1, -1).map((h) => (
            <span
              key={h}
              aria-hidden="true"
              className="absolute inset-y-0 w-px bg-white/70"
              style={{ left: `${((h * 60 - INICIO) / DURACION) * 100}%` }}
            />
          ))}

          {ocupadas.map((o) => (
            <Tooltip key={o.id}>
              <TooltipTrigger asChild>
                <span
                  tabIndex={0}
                  aria-label={`Ocupado ${formatearHorario(o.horaInicio, o.horaFin).replace(" a ", " – ")}`}
                  className="absolute inset-y-0 cursor-help border-x border-red-300 bg-red-200/90 outline-none transition-colors duration-200 hover:bg-red-300/90 focus-visible:ring-2 focus-visible:ring-red-500 focus-visible:ring-inset"
                  style={posicion(o.horaInicio, o.horaFin)}
                />
              </TooltipTrigger>
              <TooltipContent>
                Ocupado {o.horaInicio} – {o.horaFin}
                {o.esMia ? " (tu reserva)" : ""}
              </TooltipContent>
            </Tooltip>
          ))}

          {haySeleccion && (
            <span
              aria-hidden="true"
              className={cn(
                "pointer-events-none absolute inset-y-1.5 rounded-lg border-2 shadow-md transition-all duration-300 ease-out",
                conflicto
                  ? "border-red-600 bg-red-500/45 bg-[repeating-linear-gradient(135deg,transparent_0_6px,rgb(255_255_255/0.25)_6px_12px)]"
                  : "border-teal-800 bg-teal-600/85",
              )}
              style={posicion(seleccion.horaInicio, seleccion.horaFin)}
            />
          )}
        </div>

        {/* Horas: todas en pantallas medianas; cada 3 horas en celular */}
        <div className="relative h-4 text-[11px] text-muted-foreground" aria-hidden="true">
          {HORAS.map((h, i) => (
            <span
              key={h}
              className={cn(
                "absolute -translate-x-1/2 tabular-nums",
                i === 0 && "translate-x-0",
                i === HORAS.length - 1 && "-translate-x-full",
                i % 3 !== 0 && i !== HORAS.length - 1 && "hidden md:inline",
              )}
              style={{ left: `${((h * 60 - INICIO) / DURACION) * 100}%` }}
            >
              {String(h).padStart(2, "0")}
            </span>
          ))}
        </div>

        <ul className="flex flex-wrap gap-x-5 gap-y-1 pt-1 text-xs text-muted-foreground" aria-label="Leyenda">
          <li className="flex items-center gap-1.5">
            <span aria-hidden="true" className="size-3 rounded-sm bg-teal-100 ring-1 ring-teal-200" /> Libre
          </li>
          <li className="flex items-center gap-1.5">
            <span aria-hidden="true" className="size-3 rounded-sm bg-red-200 ring-1 ring-red-300" /> Ocupado
          </li>
          <li className="flex items-center gap-1.5">
            <span aria-hidden="true" className="size-3 rounded-sm bg-teal-600" /> Tu horario
          </li>
        </ul>

        {/* Para lectores de pantalla */}
        <p className="sr-only">
          {ocupadas.length === 0
            ? "Todo el día está libre."
            : `Horarios ocupados: ${ocupadas.map((o) => formatearHorario(o.horaInicio, o.horaFin)).join(", ")}.`}
        </p>
      </div>
    </TooltipProvider>
  );
}
