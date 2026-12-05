"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Bell, ChevronRight, Menu } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Marca } from "@/components/layout/Marca";
import { MenuUsuario } from "@/components/layout/MenuUsuario";
import { ContadorNoLeidas } from "@/components/layout/ContadorNoLeidas";
import { migasDe } from "@/lib/navegacion";
import { rutaPanel } from "@/lib/roles";

/**
 * Cabecera del área de contenido. En escritorio: migas a la izquierda; campana y menú del usuario
 * a la derecha. En celular: botón de menú y el ícono de Openspace en lugar de las migas.
 */
export function BarraSuperior({ usuario, noLeidas, onCerrarSesion, onAbrirMenu }) {
  const pathname = usePathname();
  const rol = usuario?.rol?.nombre;
  const migas = rol ? migasDe(pathname, rol) : [];

  return (
    <header className="sticky top-0 z-20 border-b border-[var(--border-suave)] bg-background/85 backdrop-blur-md">
      <div className="mx-auto flex h-16 w-full max-w-6xl items-center gap-3 px-4 sm:px-6 lg:px-8">
        {/* Celular y tablet */}
        <Button variant="ghost" size="icon" className="-ml-2 lg:hidden" aria-label="Abrir menú" onClick={onAbrirMenu}>
          <Menu className="size-5" aria-hidden="true" />
        </Button>
        <Marca variante="icono" alto={32} href={rol ? rutaPanel(rol) : "/"} className="lg:hidden" />

        {/* Escritorio: migas */}
        <nav aria-label="Migas de pan" className="hidden min-w-0 lg:block">
          <ol className="flex items-center gap-1.5 text-sm text-muted-foreground">
            {migas.map((miga, i) => {
              const ultima = i === migas.length - 1;
              return (
                <li key={miga.href} className="flex min-w-0 items-center gap-1.5">
                  {i > 0 && <ChevronRight className="size-3.5 shrink-0 text-muted-foreground/60" aria-hidden="true" />}
                  {ultima ? (
                    <span aria-current="page" className="truncate font-semibold text-foreground">
                      {miga.etiqueta}
                    </span>
                  ) : (
                    <Link href={miga.href} className="truncate rounded transition-colors duration-200 hover:text-primary-strong">
                      {miga.etiqueta}
                    </Link>
                  )}
                </li>
              );
            })}
          </ol>
        </nav>

        <div className="ml-auto flex items-center gap-1.5">
          {usuario && (
            <Button asChild variant="ghost" size="icon" className="relative rounded-full">
              <Link href="/notificaciones" aria-label="Notificaciones">
                <Bell className="size-5" aria-hidden="true" />
                <ContadorNoLeidas total={noLeidas} className="absolute -top-0.5 -right-0.5 min-w-4 px-1 text-[10px]" />
              </Link>
            </Button>
          )}
          <MenuUsuario usuario={usuario} onCerrarSesion={onCerrarSesion} />
        </div>
      </div>
    </header>
  );
}
