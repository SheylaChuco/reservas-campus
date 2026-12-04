"use client";

import { Building2, CalendarDays, Clock, MessageSquareText, User } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { formatearFechaLarga, formatearHorario } from "@/lib/fechas";
import { cn } from "@/lib/utils";

function Fila({ icono: Icono, etiqueta, children }) {
  return (
    <div className="flex items-start gap-3">
      <Icono className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden="true" />
      <div>
        <dt className="text-xs text-muted-foreground">{etiqueta}</dt>
        <dd className="text-sm">{children}</dd>
      </div>
    </div>
  );
}

/** Detalle de una reserva del calendario. Solicitante y motivo solo aparecen si el API los envió. */
export function DetalleReservaDialog({ reserva, espacioNombre, onCerrar }) {
  return (
    <Dialog open={Boolean(reserva)} onOpenChange={(abierto) => !abierto && onCerrar()}>
      <DialogContent>
        {reserva && (
          <>
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2">
                {reserva.esMia ? "Mi reserva" : "Horario ocupado"}
                <Badge
                  variant="outline"
                  className={cn(
                    reserva.esMia
                      ? "border-primary bg-primary text-primary-foreground"
                      : "border-primary-softer bg-primary-soft text-primary-strong",
                  )}
                >
                  Aprobada
                </Badge>
              </DialogTitle>
              <DialogDescription>
                {reserva.esMia
                  ? "Esta reserva es tuya y ya fue aprobada."
                  : "Este horario ya está reservado y no se puede volver a pedir."}
              </DialogDescription>
            </DialogHeader>
            <dl className="space-y-3">
              {espacioNombre && (
                <Fila icono={Building2} etiqueta="Espacio">
                  {espacioNombre}
                </Fila>
              )}
              <Fila icono={CalendarDays} etiqueta="Fecha">
                {formatearFechaLarga(reserva.fecha, { mayuscula: true })}
              </Fila>
              <Fila icono={Clock} etiqueta="Horario">
                {formatearHorario(reserva.horaInicio, reserva.horaFin)}
              </Fila>
              {reserva.solicitante && (
                <Fila icono={User} etiqueta="Solicitante">
                  {reserva.solicitante}
                </Fila>
              )}
              {reserva.motivo && (
                <Fila icono={MessageSquareText} etiqueta="Motivo">
                  {reserva.motivo}
                </Fila>
              )}
            </dl>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}
