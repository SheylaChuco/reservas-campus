"use client";

import { CalendarCheck, CircleAlert, Clock, TriangleAlert } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { ErrorCarga } from "@/components/comun/ErrorCarga";
import { LineaTiempo } from "@/components/reservas/asistente/LineaTiempo";
import { formatearFechaLarga, formatearHorario } from "@/lib/fechas";
import {
  TEXTO_AYUDA_HORARIO,
  duracionMinutos,
  formatearDuracion,
  opcionesHoraFin,
  opcionesHoraInicio,
} from "@/lib/reglasReserva";

const HORAS_INICIO = opcionesHoraInicio(); // 07:00 ... 21:30

function SelectHora({ id, etiqueta, valor, onCambiar, opciones, placeholder, detalle, invalido, deshabilitado }) {
  return (
    <div className="space-y-2">
      <Label htmlFor={id}>{etiqueta}</Label>
      <Select value={valor} onValueChange={onCambiar} disabled={deshabilitado}>
        <SelectTrigger id={id} className="w-full" aria-invalid={invalido || undefined}>
          <SelectValue placeholder={placeholder} />
        </SelectTrigger>
        <SelectContent>
          {opciones.map((hora) => (
            <SelectItem key={hora} value={hora}>
              {hora}
              {detalle?.(hora) && <span className="text-muted-foreground">· {detalle(hora)}</span>}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
}

/** Paso 2: fecha, línea de tiempo de ocupación y horario con validación en vivo. */
export function PasoHorario({ hoy, fecha, horaInicio, horaFin, onCambiar, ocupacion, ocupadas, problema, cruces }) {
  const fechaElegida = /^\d{4}-\d{2}-\d{2}$/.test(fecha) && hoy && fecha >= hoy;
  const duracion = horaInicio && horaFin && horaFin > horaInicio ? duracionMinutos(horaInicio, horaFin) : 0;

  return (
    <div className="space-y-6">
      <div className="max-w-xs space-y-2">
        <Label htmlFor="fecha-reserva">Fecha</Label>
        <Input
          id="fecha-reserva"
          type="date"
          min={hoy || undefined}
          value={fecha}
          onChange={(e) => onCambiar("fecha", e.target.value)}
          aria-invalid={Boolean(fecha && hoy && fecha < hoy) || undefined}
        />
        {fecha && hoy && fecha < hoy && <p className="text-sm text-destructive">No puedes reservar en un día que ya pasó.</p>}
      </div>

      <section aria-labelledby="titulo-ocupacion" className="rounded-2xl border border-[var(--border-suave)] bg-background/60 p-4 sm:p-5">
        <h3 id="titulo-ocupacion" className="mb-4 flex items-center gap-2 text-sm font-semibold">
          <CalendarCheck className="size-4 text-primary" aria-hidden="true" />
          {fechaElegida ? `Ocupación del ${formatearFechaLarga(fecha)}` : "Ocupación del día"}
        </h3>
        {!fechaElegida ? (
          <p className="text-sm text-muted-foreground">Elige una fecha para ver qué horarios ya están ocupados.</p>
        ) : ocupacion.error && !ocupadas ? (
          <ErrorCarga error={ocupacion.error} onReintentar={ocupacion.recargar} />
        ) : !ocupadas ? (
          <div className="space-y-2" aria-busy="true" aria-label="Cargando ocupación">
            <Skeleton className="h-14 w-full rounded-xl" />
            <Skeleton className="h-4 w-full" />
          </div>
        ) : (
          <div className="animate-fade-in space-y-3">
            <LineaTiempo ocupadas={ocupadas} seleccion={{ horaInicio, horaFin }} conflicto={cruces.length > 0 || Boolean(problema)} />
            <p className="text-sm text-muted-foreground">
              {ocupadas.length === 0
                ? "Todo el día está libre."
                : `${ocupadas.length === 1 ? "Hay 1 tramo ocupado" : `Hay ${ocupadas.length} tramos ocupados`}. Pasa el cursor sobre los tramos rojos para ver el horario.`}
            </p>
          </div>
        )}
      </section>

      <div className="grid gap-4 sm:grid-cols-2">
        <SelectHora
          id="hora-inicio"
          etiqueta="Hora de inicio"
          valor={horaInicio}
          onCambiar={(v) => onCambiar("horaInicio", v)}
          opciones={HORAS_INICIO}
          placeholder="Inicio"
          invalido={Boolean(problema || cruces.length)}
        />
        <SelectHora
          id="hora-fin"
          etiqueta="Hora de fin"
          valor={horaFin}
          onCambiar={(v) => onCambiar("horaFin", v)}
          // Solo de inicio + 30 min a inicio + 2 h, sin pasar del cierre (reglasReserva.js).
          opciones={opcionesHoraFin(horaInicio)}
          deshabilitado={!horaInicio}
          placeholder={horaInicio ? "Fin" : "Elige primero el inicio"}
          detalle={(hora) => formatearDuracion(duracionMinutos(horaInicio, hora))}
          invalido={Boolean(problema || cruces.length)}
        />
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="flex items-center gap-1.5 text-sm text-muted-foreground">
          <Clock className="size-3.5" aria-hidden="true" />
          {TEXTO_AYUDA_HORARIO}
        </p>
        {duracion > 0 && (
          <Badge
            variant="outline"
            className={problema ? "border-red-200 bg-red-50 text-red-700" : "border-primary-softer bg-primary-soft text-primary-strong"}
          >
            Duración: {formatearDuracion(duracion)}
          </Badge>
        )}
      </div>

      {/* Avisos en vivo */}
      <div aria-live="polite" className="space-y-2">
        {problema && (
          <div role="alert" className="flex animate-fade-in gap-3 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">
            <CircleAlert className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
            <p>{problema}</p>
          </div>
        )}
        {!problema && cruces.length > 0 && (
          <div role="alert" className="flex animate-fade-in gap-3 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900">
            <TriangleAlert className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
            <p>
              Ese horario choca con {cruces.length === 1 ? "una reserva aprobada" : `${cruces.length} reservas aprobadas`} (
              {cruces.map((c) => formatearHorario(c.horaInicio, c.horaFin)).join(", ")}). Elige un tramo libre para continuar.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
