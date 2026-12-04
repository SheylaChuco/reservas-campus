"use client";

import Link from "next/link";
import { ArrowRight, CalendarCheck, CalendarPlus, Clock, MapPin } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardAction, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { ErrorCarga } from "@/components/comun/ErrorCarga";
import { useCarga } from "@/hooks/useCarga";
import { useAuth } from "@/context/AuthContext";
import { formatearFechaLarga, formatearHorario, yaPaso } from "@/lib/fechas";
import { listarMisReservas } from "@/lib/reservas";
import { LIMITE_MAXIMO } from "@/lib/espacios";

const MAXIMO_PROXIMAS = 3;

// El API ordena por fecha de creación, así que se piden las aprobadas y aquí se eligen
// las que todavía no terminan, ordenadas por cuándo ocurren.
function proximas(reservas) {
  return reservas
    .filter((r) => !yaPaso(r.fecha, r.horaFin))
    .sort((a, b) => `${a.fecha} ${a.horaInicio}`.localeCompare(`${b.fecha} ${b.horaInicio}`))
    .slice(0, MAXIMO_PROXIMAS);
}

export function ResumenEstudiante() {
  const { usuario } = useAuth();
  const { datos, error, recargar } = useCarga("proximas", (signal) =>
    listarMisReservas({ estado: "APROBADA", limit: LIMITE_MAXIMO, signal }),
  );
  const lista = datos ? proximas(datos.data) : [];

  return (
    <Card className="animate-fade-in">
      <CardHeader>
        <CardTitle className="text-xl">{usuario ? `¡Hola, ${usuario.nombre}!` : "¡Hola!"}</CardTitle>
        <CardDescription>Estas son tus próximas reservas aprobadas.</CardDescription>
        <CardAction>
          <Button asChild>
            <Link href="/estudiante/reservas/nueva">
              <CalendarPlus aria-hidden="true" />
              Nueva reserva
            </Link>
          </Button>
        </CardAction>
      </CardHeader>
      <CardContent className="space-y-3">
        {error && !datos ? (
          <ErrorCarga error={error} onReintentar={recargar} />
        ) : !datos ? (
          <div aria-busy="true" aria-label="Cargando" className="space-y-3">
            {Array.from({ length: 2 }).map((_, i) => (
              <Skeleton key={i} className="h-16 w-full rounded-lg" />
            ))}
          </div>
        ) : lista.length === 0 ? (
          <div className="flex flex-col items-center gap-2 rounded-lg border border-dashed py-8 text-center">
            <CalendarCheck className="size-8 text-primary" aria-hidden="true" />
            <p className="font-medium">No tienes reservas aprobadas próximas</p>
            <p className="max-w-xs text-sm text-muted-foreground">
              Cuando el encargado apruebe una de tus solicitudes, aparecerá aquí.
            </p>
          </div>
        ) : (
          <ul className="space-y-3">
            {lista.map((r) => (
              <li
                key={r.id}
                className="flex animate-fade-in flex-col gap-1 rounded-lg border border-primary-softer bg-primary-soft/50 px-4 py-3 transition-colors duration-200 hover:bg-primary-soft sm:flex-row sm:items-center sm:justify-between"
              >
                <div>
                  <p className="font-medium">{r.espacio.nombre}</p>
                  <p className="flex items-center gap-1.5 text-sm text-muted-foreground">
                    <MapPin className="size-3.5" aria-hidden="true" />
                    {r.espacio.ubicacion}
                  </p>
                </div>
                <div className="text-sm sm:text-right">
                  <p className="font-medium text-primary-strong">{formatearFechaLarga(r.fecha, { mayuscula: true })}</p>
                  <p className="flex items-center gap-1.5 text-muted-foreground sm:justify-end">
                    <Clock className="size-3.5" aria-hidden="true" />
                    {formatearHorario(r.horaInicio, r.horaFin)}
                  </p>
                </div>
              </li>
            ))}
          </ul>
        )}
        <Button asChild variant="link" className="px-0">
          <Link href="/estudiante/reservas">
            Ver todas mis reservas
            <ArrowRight aria-hidden="true" />
          </Link>
        </Button>
      </CardContent>
    </Card>
  );
}
