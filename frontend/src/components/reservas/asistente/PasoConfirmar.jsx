"use client";

import { CalendarDays, Clock, MapPin, Timer, Users } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { AlertaError } from "@/components/comun/AlertaError";
import { EspacioImagen } from "@/components/espacios/EspacioImagen";
import { formatearFechaLarga, formatearHorario } from "@/lib/fechas";
import { duracionMinutos, formatearDuracion } from "@/lib/reglasReserva";

function Dato({ icono: Icono, etiqueta, children }) {
  return (
    <div className="flex items-start gap-3">
      <span className="grid size-9 shrink-0 place-items-center rounded-full bg-primary-soft text-primary-strong">
        <Icono className="size-4" aria-hidden="true" />
      </span>
      <div>
        <dt className="text-xs text-muted-foreground">{etiqueta}</dt>
        <dd className="font-medium">{children}</dd>
      </div>
    </div>
  );
}

/** Resumen de la reserva (foto, espacio, fecha, horario y duración). Lo usan el paso 3 y la pantalla de éxito. */
export function ResumenReserva({ espacio, fecha, horaInicio, horaFin }) {
  return (
    <div className="overflow-hidden rounded-2xl border border-[var(--border-suave)] bg-card shadow-suave">
      <EspacioImagen categoria={espacio.categoria?.nombre} className="h-40 w-full rounded-none sm:h-48" sizes="(min-width: 768px) 640px, 100vw">
        <div className="absolute inset-x-0 bottom-0 p-4 text-white">
          <Badge className="mb-2 border-white/30 bg-white/90 text-teal-800">{espacio.categoria?.nombre}</Badge>
          <p className="text-xl font-bold drop-shadow-sm">{espacio.nombre}</p>
        </div>
      </EspacioImagen>
      <dl className="grid gap-4 p-5 sm:grid-cols-2">
        <Dato icono={CalendarDays} etiqueta="Fecha">
          {formatearFechaLarga(fecha, { mayuscula: true })}
        </Dato>
        <Dato icono={Clock} etiqueta="Horario">
          {formatearHorario(horaInicio, horaFin)}
        </Dato>
        <Dato icono={Timer} etiqueta="Duración">
          {formatearDuracion(duracionMinutos(horaInicio, horaFin))}
        </Dato>
        <Dato icono={MapPin} etiqueta="Ubicación">
          {espacio.ubicacion}
        </Dato>
        <Dato icono={Users} etiqueta="Capacidad">
          Hasta {espacio.capacidad} personas
        </Dato>
      </dl>
    </div>
  );
}

/** Paso 3: resumen y motivo. */
export function PasoConfirmar({ reserva, motivo, onMotivo, errorMotivo, errorApi }) {
  return (
    <div className="space-y-6">
      <ResumenReserva {...reserva} />
      <div className="space-y-2">
        <Label htmlFor="motivo-reserva">¿Para qué necesitas el espacio?</Label>
        <Textarea
          id="motivo-reserva"
          rows={4}
          value={motivo}
          onChange={(e) => onMotivo(e.target.value)}
          placeholder="Ej.: Reunión del grupo para el proyecto final del curso."
          aria-invalid={Boolean(errorMotivo) || undefined}
          aria-describedby="ayuda-motivo"
        />
        {errorMotivo ? (
          <p id="ayuda-motivo" className="text-sm text-destructive">
            {errorMotivo}
          </p>
        ) : (
          <p id="ayuda-motivo" className="text-sm text-muted-foreground">
            El encargado del espacio lo leerá para aprobar tu solicitud.
          </p>
        )}
      </div>
      <AlertaError mensaje={errorApi?.mensaje} status={errorApi?.status} />
    </div>
  );
}
