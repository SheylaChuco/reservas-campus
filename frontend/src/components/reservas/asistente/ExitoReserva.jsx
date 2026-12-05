"use client";

import Link from "next/link";
import { Check, ClipboardList, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ResumenReserva } from "@/components/reservas/asistente/PasoConfirmar";

/** Pantalla final después de enviar la solicitud. */
export function ExitoReserva({ reserva, onOtra }) {
  return (
    <div className="mx-auto max-w-2xl animate-entrada space-y-6 text-center">
      <div className="flex flex-col items-center gap-4">
        <span className="relative grid size-24 place-items-center">
          <span aria-hidden="true" className="absolute inset-0 rounded-full bg-primary-soft motion-safe:animate-ping motion-safe:[animation-iteration-count:2]" />
          <span className="relative grid size-24 place-items-center rounded-full bg-primary text-primary-foreground shadow-elevado animate-in zoom-in-50 fade-in duration-500">
            <Check className="size-12" strokeWidth={2.5} aria-hidden="true" />
          </span>
        </span>
        <div>
          <h2 className="text-2xl font-bold tracking-tight">¡Solicitud enviada!</h2>
          <p className="mt-2 text-muted-foreground">
            Tu reserva quedó <span className="font-semibold text-amber-700">pendiente de aprobación</span>. El encargado del
            espacio la revisará y te avisaremos en Notificaciones.
          </p>
        </div>
      </div>
      <div className="text-left">
        <ResumenReserva {...reserva} />
      </div>
      <div className="flex flex-col-reverse justify-center gap-3 sm:flex-row">
        <Button variant="outline" size="lg" onClick={onOtra}>
          <Plus aria-hidden="true" />
          Hacer otra reserva
        </Button>
        <Button asChild size="lg">
          <Link href="/estudiante/reservas">
            <ClipboardList aria-hidden="true" />
            Ver mis reservas
          </Link>
        </Button>
      </div>
    </div>
  );
}
