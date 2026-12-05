"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { LogOut } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { Marca } from "@/components/layout/Marca";
import { AvatarIniciales } from "@/components/layout/AvatarIniciales";
import { ContadorNoLeidas } from "@/components/layout/ContadorNoLeidas";
import { hrefActivo, itemsDeNavegacion } from "@/lib/navegacion";
import { ETIQUETA_ROL, rutaPanel } from "@/lib/roles";
import { cn } from "@/lib/utils";

/**
 * Contenido de la navegación con fondo teal oscuro (se usa en la barra lateral de escritorio y
 * en el sheet del celular). Recibe los datos por props; no llama al API.
 */
export function NavegacionLateral({ usuario, cargando, noLeidas = 0, onCerrarSesion, onNavegar }) {
  const pathname = usePathname();
  const rol = usuario?.rol?.nombre;
  const items = itemsDeNavegacion(rol);
  const activo = hrefActivo(items, pathname);

  return (
    <div className="flex h-full flex-col bg-teal-950 text-teal-50">
      <div className="px-6 pt-7 pb-6">
        <Marca variante="blanco" alto={34} href={rol ? rutaPanel(rol) : "/"} onClick={onNavegar} />
        <p className="mt-2 text-xs font-medium text-teal-200/70">Reservas de espacios del campus</p>
      </div>

      <nav aria-label="Navegación principal" className="flex-1 overflow-y-auto px-3">
        {cargando ? (
          <div className="space-y-2 px-2" aria-hidden="true">
            {Array.from({ length: 5 }).map((_, i) => (
              <Skeleton key={i} className="h-10 w-full rounded-xl bg-white/10" />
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
                      "group relative flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium outline-none transition-colors duration-200 focus-visible:ring-[3px] focus-visible:ring-teal-300/60",
                      esActivo
                        ? "bg-teal-800/70 text-white shadow-sm"
                        : "text-teal-100/75 hover:bg-white/[0.06] hover:text-white",
                    )}
                  >
                    {/* Barra de acento del ítem activo */}
                    <span
                      aria-hidden="true"
                      className={cn(
                        "absolute top-2 bottom-2 left-0 w-1 rounded-full bg-teal-300 transition-opacity duration-200",
                        esActivo ? "opacity-100" : "opacity-0",
                      )}
                    />
                    <Icono
                      className={cn("size-[18px] shrink-0", esActivo ? "text-teal-200" : "text-teal-300/70 group-hover:text-teal-200")}
                      aria-hidden="true"
                    />
                    <span className="flex-1">{etiqueta}</span>
                    {href === "/notificaciones" && <ContadorNoLeidas total={noLeidas} className="bg-teal-400 text-teal-950" />}
                  </Link>
                </li>
              );
            })}
          </ul>
        )}
      </nav>

      <div className="p-4">
        {cargando || !usuario ? (
          <div className="flex items-center gap-3 rounded-2xl bg-white/5 p-3" aria-hidden="true">
            <Skeleton className="size-10 rounded-full bg-white/10" />
            <div className="flex-1 space-y-2">
              <Skeleton className="h-4 w-28 bg-white/10" />
              <Skeleton className="h-4 w-16 bg-white/10" />
            </div>
          </div>
        ) : (
          <div className="flex items-center gap-3 rounded-2xl border border-white/10 bg-white/[0.06] p-3">
            <AvatarIniciales nombre={usuario.nombre} className="size-10" />
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-semibold text-white">{usuario.nombre}</p>
              <span className="mt-1 inline-flex rounded-full bg-teal-400/15 px-2 py-0.5 text-[11px] font-semibold text-teal-200">
                {ETIQUETA_ROL[rol] ?? rol}
              </span>
            </div>
            <button
              type="button"
              onClick={onCerrarSesion}
              aria-label="Cerrar sesión"
              title="Cerrar sesión"
              className="grid size-9 shrink-0 cursor-pointer place-items-center rounded-lg text-teal-200/80 outline-none transition-colors duration-200 hover:bg-white/10 hover:text-white focus-visible:ring-[3px] focus-visible:ring-teal-300/60"
            >
              <LogOut className="size-4" aria-hidden="true" />
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
