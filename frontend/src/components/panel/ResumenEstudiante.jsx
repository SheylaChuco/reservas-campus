"use client";

import Link from "next/link";
import { ArrowRight, CalendarCheck, Clock, MapPin } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { ErrorCarga } from "@/components/comun/ErrorCarga";
import { EstadoBadge } from "@/components/comun/EstadoBadge";
import { EstadoVacio } from "@/components/comun/EstadoVacio";
import { EspacioImagen } from "@/components/espacios/EspacioImagen";
import { useCategoriasDeEspacios } from "@/hooks/useCategoriasDeEspacios";
import { useCarga } from "@/hooks/useCarga";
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

function SkeletonItem() {
  return (
    <div className="flex items-center gap-4 rounded-2xl border border-[var(--border-suave)] bg-card p-4 shadow-suave">
      <Skeleton className="size-14 rounded-xl" />
      <div className="flex-1 space-y-2">
        <Skeleton className="h-4 w-40" />
        <Skeleton className="h-3 w-56" />
      </div>
      <Skeleton className="hidden h-5 w-20 rounded-full sm:block" />
    </div>
  );
}

export function ResumenEstudiante() {
  const { datos, error, recargar } = useCarga("proximas", (signal) =>
    listarMisReservas({ estado: "APROBADA", limit: LIMITE_MAXIMO, signal }),
  );
  const lista = datos ? proximas(datos.data) : [];
  const categoriaDe = useCategoriasDeEspacios();

  return (
    <section aria-labelledby="titulo-proximas" className="mb-10 space-y-4">
      <div className="flex items-center justify-between gap-3">
        <h2 id="titulo-proximas" className="text-lg font-semibold">
          Tus próximas reservas aprobadas
        </h2>
        <Button asChild variant="ghost" size="sm" className="text-primary-strong">
          <Link href="/estudiante/reservas">
            Ver todas
            <ArrowRight aria-hidden="true" />
          </Link>
        </Button>
      </div>

      {error && !datos ? (
        <ErrorCarga error={error} onReintentar={recargar} />
      ) : !datos ? (
        <div className="space-y-3" aria-busy="true" aria-label="Cargando">
          <SkeletonItem />
          <SkeletonItem />
        </div>
      ) : lista.length === 0 ? (
        <EstadoVacio
          icono={CalendarCheck}
          titulo="No tienes reservas aprobadas próximas"
          texto="Cuando el encargado apruebe una de tus solicitudes, aparecerá aquí."
        >
          <Button asChild variant="outline">
            <Link href="/calendario">Ver disponibilidad</Link>
          </Button>
        </EstadoVacio>
      ) : (
        <ul className="entrada-escalonada space-y-3">
          {lista.map((r) => (
            <li
              key={r.id}
              className="elevar flex flex-col gap-3 rounded-2xl border border-[var(--border-suave)] bg-card p-4 shadow-suave hover:border-primary-softer sm:flex-row sm:items-center"
            >
              <EspacioImagen
                categoria={categoriaDe.get(r.espacio.id)}
                className="size-14 shrink-0 rounded-xl shadow-sm"
                sizes="56px"
                degradado={false}
              />
              <div className="min-w-0 flex-1">
                <p className="font-semibold">{r.espacio.nombre}</p>
                <p className="mt-0.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-muted-foreground">
                  <span className="font-medium text-primary-strong">{formatearFechaLarga(r.fecha, { mayuscula: true })}</span>
                  <span className="flex items-center gap-1">
                    <Clock className="size-3.5" aria-hidden="true" />
                    {formatearHorario(r.horaInicio, r.horaFin)}
                  </span>
                  <span className="flex items-center gap-1">
                    <MapPin className="size-3.5" aria-hidden="true" />
                    {r.espacio.ubicacion}
                  </span>
                </p>
              </div>
              <EstadoBadge estado={r.estado} />
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
