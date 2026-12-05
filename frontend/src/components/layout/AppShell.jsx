"use client";

import { useState } from "react";
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { NavegacionLateral } from "@/components/layout/NavegacionLateral";
import { BarraSuperior } from "@/components/layout/BarraSuperior";
import { NotificacionesProvider, useNotificaciones } from "@/context/NotificacionesContext";
import { useAuth } from "@/context/AuthContext";

// Estructura de las pantallas con sesión: barra lateral oscura en escritorio (sheet en celular),
// cabecera superior con migas, campana y menú del usuario, y el contenido con ancho máximo cómodo.
export function AppShell({ children }) {
  return (
    <NotificacionesProvider>
      <Estructura>{children}</Estructura>
    </NotificacionesProvider>
  );
}

function Estructura({ children }) {
  const { usuario, cargando, logout } = useAuth();
  const { noLeidas } = useNotificaciones();
  const [menuAbierto, setMenuAbierto] = useState(false);

  const propsNavegacion = { usuario, cargando, noLeidas, onCerrarSesion: logout };

  return (
    <div className="min-h-dvh bg-background">
      <a
        href="#contenido"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:rounded-lg focus:bg-card focus:px-4 focus:py-2 focus:shadow-md"
      >
        Saltar al contenido
      </a>

      {/* Escritorio */}
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-72 lg:block">
        <NavegacionLateral {...propsNavegacion} />
      </aside>

      {/* Celular y tablet: el mismo menú en un sheet */}
      <Sheet open={menuAbierto} onOpenChange={setMenuAbierto}>
        <SheetContent side="left" className="w-72 border-none bg-teal-950 p-0 text-teal-50 [&>button]:text-teal-100">
          <SheetHeader className="sr-only">
            <SheetTitle>Menú</SheetTitle>
            <SheetDescription>Navegación principal de Openspace</SheetDescription>
          </SheetHeader>
          <NavegacionLateral {...propsNavegacion} onNavegar={() => setMenuAbierto(false)} />
        </SheetContent>
      </Sheet>

      <div className="lg:pl-72">
        <BarraSuperior usuario={usuario} noLeidas={noLeidas} onCerrarSesion={logout} onAbrirMenu={() => setMenuAbierto(true)} />
        <main id="contenido" className="mx-auto w-full max-w-6xl px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
          {children}
        </main>
      </div>
    </div>
  );
}
