"use client";

import Link from "next/link";
import { ArrowRight, RotateCw } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";

/**
 * Tarjeta de estadística: ícono, número grande y etiqueta. Con `href` toda la tarjeta es un enlace.
 * `valor` null = cargando (skeleton). Con `error` muestra "Reintentar".
 */
export function TarjetaEstadistica({ etiqueta, valor, icono: Icono, href, textoEnlace, error, onReintentar, destacada = false }) {
  return (
    <div
      className={cn(
        "elevar group relative flex h-full flex-col justify-between gap-4 rounded-2xl border p-5 shadow-suave",
        destacada
          ? "border-transparent bg-gradient-to-br from-teal-600 to-teal-700 text-white"
          : "border-[var(--border-suave)] bg-card hover:border-primary-softer",
      )}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="space-y-1">
          <p className={cn("text-sm font-medium", destacada ? "text-teal-100" : "text-muted-foreground")}>{etiqueta}</p>
          {error ? (
            <button
              type="button"
              onClick={onReintentar}
              className="relative z-10 flex cursor-pointer items-center gap-1 text-sm text-red-700 hover:underline"
            >
              <RotateCw className="size-3.5" aria-hidden="true" />
              Error al cargar. Reintentar
            </button>
          ) : valor === null || valor === undefined ? (
            <Skeleton className={cn("h-10 w-16", destacada && "bg-white/20")} aria-label="Cargando" />
          ) : (
            <p className="animate-fade-in text-4xl font-bold tracking-tight tabular-nums">{valor}</p>
          )}
        </div>
        <span
          className={cn(
            "grid size-12 shrink-0 place-items-center rounded-full transition-colors duration-200",
            destacada
              ? "bg-white/15 text-white"
              : "bg-primary-soft text-primary-strong ring-1 ring-primary-softer group-hover:bg-primary group-hover:text-primary-foreground",
          )}
        >
          <Icono className="size-6" aria-hidden="true" />
        </span>
      </div>
      {href && (
        <Link
          href={href}
          className={cn(
            "flex items-center gap-1 text-sm font-semibold after:absolute after:inset-0 after:rounded-2xl focus-visible:outline-none focus-visible:after:ring-[3px] focus-visible:after:ring-ring/50",
            destacada ? "text-white" : "text-primary-strong",
          )}
        >
          {textoEnlace ?? `Ver ${etiqueta.toLowerCase()}`}
          <ArrowRight className="size-4 transition-transform duration-200 group-hover:translate-x-0.5 motion-reduce:transform-none" aria-hidden="true" />
        </Link>
      )}
    </div>
  );
}
