"use client";

import { Check, MapPin, SearchX, Users } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { ErrorCarga } from "@/components/comun/ErrorCarga";
import { EstadoVacio } from "@/components/comun/EstadoVacio";
import { CampoBusqueda, FiltroSelect } from "@/components/comun/Filtros";
import { EspacioImagen } from "@/components/espacios/EspacioImagen";
import { cn } from "@/lib/utils";

export const TODAS = "todas";

function TarjetaEspacio({ espacio, seleccionado, onElegir }) {
  return (
    <button
      type="button"
      onClick={() => onElegir(espacio)}
      aria-pressed={seleccionado}
      className={cn(
        "elevar group relative flex h-full w-full cursor-pointer flex-col overflow-hidden rounded-2xl border-2 bg-card text-left shadow-suave outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50",
        seleccionado ? "border-primary shadow-elevado" : "border-transparent hover:border-primary-softer",
      )}
    >
      <EspacioImagen
        categoria={espacio.categoria?.nombre}
        className="h-36 w-full rounded-none"
        sizes="(min-width: 1024px) 30vw, (min-width: 640px) 45vw, 100vw"
      >
        <Badge className="absolute bottom-3 left-3 border-white/30 bg-white/90 text-teal-800 backdrop-blur-sm">
          {espacio.categoria?.nombre}
        </Badge>
        <span
          aria-hidden="true"
          className={cn(
            "absolute top-3 right-3 grid size-8 place-items-center rounded-full bg-primary text-primary-foreground shadow-md transition-all duration-200",
            seleccionado ? "scale-100 opacity-100" : "scale-50 opacity-0",
          )}
        >
          <Check className="size-5" />
        </span>
      </EspacioImagen>
      <div className="flex flex-1 flex-col gap-2 p-4">
        <p className="font-semibold leading-snug">{espacio.nombre}</p>
        <div className="mt-auto space-y-1 text-sm text-muted-foreground">
          <p className="flex items-center gap-1.5">
            <Users className="size-4 shrink-0 text-primary" aria-hidden="true" />
            Hasta {espacio.capacidad} {espacio.capacidad === 1 ? "persona" : "personas"}
          </p>
          <p className="flex items-center gap-1.5">
            <MapPin className="size-4 shrink-0 text-primary" aria-hidden="true" />
            <span className="truncate">{espacio.ubicacion}</span>
          </p>
        </div>
      </div>
      {seleccionado && <span className="sr-only">(seleccionado)</span>}
    </button>
  );
}

/** Paso 1: buscador, filtro por categoría y grilla de espacios activos. */
export function PasoEspacio({ espacios, categorias, busqueda, onBusqueda, categoriaId, onCategoria, seleccionado, onElegir }) {
  const lista = espacios.datos?.data ?? [];

  let contenido;
  if (espacios.error && !espacios.datos) contenido = <ErrorCarga error={espacios.error} onReintentar={espacios.recargar} />;
  else if (!espacios.vigente) {
    contenido = (
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3" aria-busy="true" aria-label="Cargando espacios">
        {Array.from({ length: 6 }).map((_, i) => (
          <div key={i} className="overflow-hidden rounded-2xl border border-[var(--border-suave)] bg-card shadow-suave">
            <Skeleton className="h-36 w-full rounded-none" />
            <div className="space-y-2 p-4">
              <Skeleton className="h-5 w-3/4" />
              <Skeleton className="h-4 w-1/2" />
              <Skeleton className="h-4 w-2/3" />
            </div>
          </div>
        ))}
      </div>
    );
  } else if (lista.length === 0) {
    contenido = (
      <EstadoVacio
        icono={SearchX}
        titulo="No encontramos espacios"
        texto={busqueda || categoriaId !== TODAS ? "Prueba con otro nombre o cambia la categoría." : "Todavía no hay espacios activos para reservar."}
      />
    );
  } else {
    contenido = (
      <>
        <ul className="entrada-escalonada grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {lista.map((e) => (
            <li key={e.id}>
              <TarjetaEspacio espacio={e} seleccionado={seleccionado?.id === e.id} onElegir={onElegir} />
            </li>
          ))}
        </ul>
        {espacios.datos.total > lista.length && (
          <p className="mt-4 text-sm text-muted-foreground">
            Se muestran {lista.length} de {espacios.datos.total} espacios. Usa el buscador para encontrar otro.
          </p>
        )}
      </>
    );
  }

  return (
    <div className="space-y-6">
      <div className="grid gap-3 sm:grid-cols-[2fr_1fr]">
        <CampoBusqueda id="buscar-espacio" etiqueta="Buscar por nombre" placeholder="Ej.: laboratorio" valor={busqueda} onCambiar={onBusqueda} />
        <FiltroSelect
          id="filtro-categoria"
          etiqueta="Categoría"
          valor={categoriaId}
          onCambiar={onCategoria}
          opciones={[
            { valor: TODAS, etiqueta: "Todas las categorías" },
            ...(categorias.datos ?? []).map((c) => ({ valor: String(c.id), etiqueta: c.nombre })),
          ]}
        />
      </div>
      {seleccionado && !lista.some((e) => e.id === seleccionado.id) && espacios.vigente && (
        <p className="rounded-lg bg-primary-soft px-3 py-2 text-sm text-primary-strong">
          Elegiste <span className="font-semibold">{seleccionado.nombre}</span> (no aparece con los filtros actuales).
        </p>
      )}
      {contenido}
    </div>
  );
}
