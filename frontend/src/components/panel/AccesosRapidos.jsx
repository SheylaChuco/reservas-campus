"use client";

import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { useAuth } from "@/context/AuthContext";
import { accesosRapidos } from "@/lib/navegacion";

/** Grilla de accesos rápidos a las pantallas del rol (ícono, título y una línea de descripción). */
export function AccesosRapidos() {
  const { usuario } = useAuth();
  const items = accesosRapidos(usuario?.rol?.nombre);

  return (
    <section aria-labelledby="titulo-accesos" className="space-y-4">
      <h2 id="titulo-accesos" className="text-lg font-semibold">
        Accesos rápidos
      </h2>
      {!usuario ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3" aria-hidden="true">
          {Array.from({ length: 3 }).map((_, i) => (
            <Skeleton key={i} className="h-32 rounded-2xl" />
          ))}
        </div>
      ) : (
        <ul className="entrada-escalonada grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {items.map(({ href, etiqueta, descripcion, icono: Icono }) => (
            <li key={href}>
              <Link
                href={href}
                className="elevar group flex h-full items-start gap-4 rounded-2xl border border-[var(--border-suave)] bg-card p-5 shadow-suave outline-none hover:border-primary-softer focus-visible:ring-[3px] focus-visible:ring-ring/50"
              >
                <span className="grid size-12 shrink-0 place-items-center rounded-full bg-primary-soft text-primary-strong ring-1 ring-primary-softer transition-colors duration-200 group-hover:bg-primary group-hover:text-primary-foreground">
                  <Icono className="size-6" aria-hidden="true" />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="flex items-center gap-1 font-semibold">
                    {etiqueta}
                    <ArrowUpRight
                      className="size-4 text-muted-foreground opacity-0 transition-opacity duration-200 group-hover:opacity-100"
                      aria-hidden="true"
                    />
                  </span>
                  <span className="mt-1 block text-sm text-muted-foreground">{descripcion}</span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
