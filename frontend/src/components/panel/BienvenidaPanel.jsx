"use client";

import Link from "next/link";
import { BarChart3, CalendarDays, CalendarPlus, Inbox } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useAuth } from "@/context/AuthContext";
import { formatearFechaLarga, hoyTexto, saludoSegunHora } from "@/lib/fechas";
import { ETIQUETA_ROL } from "@/lib/roles";

/**
 * Encabezado de los paneles: degradado teal, saludo según la hora de Lima, nombre, fecha de hoy,
 * rol y un botón principal blanco (`accion`: { href, etiqueta, icono }). `icono` es el nombre de un
 * ícono de ICONOS (texto), porque las páginas de servidor no pueden pasar componentes a uno de cliente.
 * El saludo y la fecha se calculan en el navegador (solo cuando ya se cargó el usuario).
 */
const ICONOS = { CalendarPlus, Inbox, BarChart3 };

export function BienvenidaPanel({ accion }) {
  const { usuario } = useAuth();
  const IconoAccion = ICONOS[accion.icono] ?? CalendarPlus;

  return (
    <section
      aria-label="Bienvenida"
      className="relative mb-8 animate-entrada overflow-hidden rounded-2xl bg-gradient-to-br from-teal-600 to-teal-800 px-6 py-7 text-white shadow-elevado sm:px-8 sm:py-9"
    >
      {/* Círculos decorativos */}
      <span aria-hidden="true" className="pointer-events-none absolute -top-16 -right-10 size-56 rounded-full bg-white/10" />
      <span aria-hidden="true" className="pointer-events-none absolute -right-20 -bottom-24 size-64 rounded-full bg-teal-400/20" />

      <div className="relative flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
        {usuario ? (
          <div className="space-y-3">
            <p className="flex items-center gap-2 text-sm font-medium text-teal-100">
              <CalendarDays className="size-4" aria-hidden="true" />
              {formatearFechaLarga(hoyTexto(), { mayuscula: true })}
            </p>
            <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
              {saludoSegunHora()}, {usuario.nombre.split(" ")[0]}
            </h1>
            <span className="inline-flex rounded-full bg-white/15 px-3 py-1 text-xs font-semibold ring-1 ring-white/25">
              {ETIQUETA_ROL[usuario.rol?.nombre] ?? usuario.rol?.nombre}
            </span>
          </div>
        ) : (
          <div className="space-y-3" aria-busy="true" aria-label="Cargando">
            <Skeleton className="h-4 w-40 bg-white/20" />
            <Skeleton className="h-8 w-64 bg-white/20" />
            <Skeleton className="h-6 w-24 rounded-full bg-white/20" />
          </div>
        )}

        <Button
          asChild
          size="lg"
          className="bg-white text-teal-800 shadow-md hover:bg-teal-50 hover:text-teal-900 hover:shadow-lg"
        >
          <Link href={accion.href}>
            <IconoAccion aria-hidden="true" />
            {accion.etiqueta}
          </Link>
        </Button>
      </div>
    </section>
  );
}
