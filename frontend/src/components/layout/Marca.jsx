import Image from "next/image";
import Link from "next/link";
import { cn } from "@/lib/utils";

// Logos de Openspace (public/logo). El SVG completo mide 330 x 64; el ícono 64 x 64.
const LOGOS = {
  claro: { src: "/logo/openspace-logo.svg", ancho: 330, alto: 64 }, // para fondos claros
  blanco: { src: "/logo/openspace-logo-blanco.svg", ancho: 330, alto: 64 }, // para fondos oscuros
  icono: { src: "/logo/openspace-icon.svg", ancho: 64, alto: 64 },
};

/**
 * Logo de Openspace. `variante`: "claro" (por defecto), "blanco" o "icono".
 * `alto` es la altura en px; el ancho se calcula con la proporción del SVG.
 * Con `href` el logo es un enlace.
 */
export function Marca({ variante = "claro", alto = 32, href, className, prioridad = false, onClick }) {
  const logo = LOGOS[variante];
  const imagen = (
    <Image
      src={logo.src}
      alt="Openspace"
      width={Math.round((logo.ancho / logo.alto) * alto)}
      height={alto}
      priority={prioridad}
      unoptimized // SVG: no necesita optimización
      className="h-auto max-w-none select-none"
      draggable={false}
    />
  );

  if (!href) return <span className={cn("inline-flex", className)}>{imagen}</span>;
  return (
    <Link
      href={href}
      onClick={onClick}
      className={cn(
        "inline-flex rounded-lg outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50",
        className,
      )}
    >
      {imagen}
    </Link>
  );
}
