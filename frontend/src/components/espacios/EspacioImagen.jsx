"use client";

import { useState } from "react";
import Image from "next/image";
import { Building2 } from "lucide-react";
import { imagenDeCategoria } from "@/lib/imagenesEspacio";
import { cn } from "@/lib/utils";

/**
 * Foto de un espacio según su categoría, con object-cover y esquinas redondeadas.
 * - `degradado`: sombra oscura suave abajo (para poner texto o badges encima).
 * - Si la imagen falla, queda un fondo teal con un ícono.
 * - `sizes`: ancho aproximado en pantalla, para que Next sirva un tamaño adecuado.
 * El tamaño lo define `className` (por ejemplo "h-40 w-full" o "size-12").
 */
export function EspacioImagen({
  categoria,
  alt = "",
  className,
  sizes = "(min-width: 1024px) 33vw, 100vw",
  degradado = true,
  prioridad = false,
  children,
}) {
  const [fallo, setFallo] = useState(false);

  return (
    <div className={cn("relative overflow-hidden rounded-xl bg-gradient-to-br from-teal-500 to-teal-800", className)}>
      {fallo ? (
        <div className="absolute inset-0 grid place-items-center text-white/80" aria-hidden={!alt}>
          <Building2 className="size-1/3 max-h-10 max-w-10" aria-hidden="true" />
          {alt && <span className="sr-only">{alt}</span>}
        </div>
      ) : (
        <Image
          src={imagenDeCategoria(categoria)}
          alt={alt}
          fill
          sizes={sizes}
          priority={prioridad}
          className="object-cover"
          onError={() => setFallo(true)}
        />
      )}
      {degradado && (
        <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 bottom-0 h-2/3 bg-gradient-to-t from-black/45 via-black/10 to-transparent" />
      )}
      {children}
    </div>
  );
}
