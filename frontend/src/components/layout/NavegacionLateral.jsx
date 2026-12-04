"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { LogOut } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";
import { Marca } from "@/components/layout/Marca";
import { ContadorNoLeidas } from "@/components/layout/ContadorNoLeidas";
import { hrefActivo, itemsDeNavegacion } from "@/lib/navegacion";
import { ETIQUETA_ROL, rutaPanel } from "@/lib/roles";
import { cn } from "@/lib/utils";

/**
 * Contenido de la navegación (se usa en la barra lateral de escritorio y en el sheet del celular).
 * Recibe los datos por props; no llama al API.
 */
export function NavegacionLateral({ usuario, cargando, noLeidas = 0, onCerrarSesion, onNavegar }) {
  const pathname = usePathname();
  const rol = usuario?.rol?.nombre;
  const items = itemsDeNavegacion(rol);
  const activo = hrefActivo(items, pathname);

  return (
    <div className="flex h-full flex-col">
      <div className="px-5 py-5">
        <Marca href={rol ? rutaPanel(rol) : "/"} />
      </div>

      <nav aria-label="Navegación principal" className="flex-1 overflow-y-auto px-3">
        {cargando ? (
          <div className="space-y-2 px-2" aria-hidden="true">
            {Array.from({ length: 5 }).map((_, i) => (
              <Skeleton key={i} className="h-9 w-full" />
            ))}
          </div>
        ) : (
          <ul className="space-y-1">
            {items.map(({ href, etiqueta, icono: Icono }) => {
              const esActivo = href === activo;
              return (
                <li key={href}>
                  <Link
                    href={href}
                    onClick={onNavegar}
                    aria-current={esActivo ? "page" : undefined}
                    className={cn(
                      "flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium outline-none transition-colors duration-200 focus-visible:ring-[3px] focus-visible:ring-ring/50",
                      esActivo
                        ? "bg-primary-softer text-primary-strong"
                        : "text-muted-foreground hover:bg-primary-soft hover:text-primary-strong",
                    )}
                  >
                    <Icono className="size-4 shrink-0" aria-hidden="true" />
                    <span className="flex-1">{etiqueta}</span>
                    {href === "/notificaciones" && <ContadorNoLeidas total={noLeidas} />}
                  </Link>
                </li>
              );
            })}
          </ul>
        )}
      </nav>

      <div className="p-4">
        <Separator className="mb-4" />
        {cargando || !usuario ? (
          <div className="space-y-2" aria-hidden="true">
            <Skeleton className="h-4 w-32" />
            <Skeleton className="h-5 w-20" />
          </div>
        ) : (
          <div className="space-y-3">
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold">{usuario.nombre}</p>
              <p className="truncate text-xs text-muted-foreground">{usuario.correo}</p>
              <Badge className="mt-2 bg-primary-softer text-primary-strong hover:bg-primary-softer">
                {ETIQUETA_ROL[rol] ?? rol}
              </Badge>
            </div>
            <Button variant="outline" className="w-full justify-start" onClick={onCerrarSesion}>
              <LogOut aria-hidden="true" />
              Cerrar sesión
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}
