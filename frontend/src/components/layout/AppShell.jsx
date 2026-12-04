"use client";

import { useState } from "react";
import Link from "next/link";
import { Bell, Menu } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { Marca } from "@/components/layout/Marca";
import { NavegacionLateral } from "@/components/layout/NavegacionLateral";
import { ContadorNoLeidas } from "@/components/layout/ContadorNoLeidas";
import { NotificacionesProvider, useNotificaciones } from "@/context/NotificacionesContext";
import { useAuth } from "@/context/AuthContext";
import { rutaPanel } from "@/lib/roles";

// Estructura de las pantallas con sesión: barra lateral en escritorio y menú tipo sheet en celular.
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
  const rol = usuario?.rol?.nombre;

  const propsNavegacion = { usuario, cargando, noLeidas, onCerrarSesion: logout };

  return (
    <div className="min-h-dvh bg-background">
      <a
        href="#contenido"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:rounded-md focus:bg-card focus:px-4 focus:py-2 focus:shadow-md"
      >
        Saltar al contenido
      </a>

      {/* Escritorio */}
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 border-r bg-card lg:block">
        <NavegacionLateral {...propsNavegacion} />
      </aside>

      {/* Celular y tablet */}
      <header className="sticky top-0 z-20 flex h-16 items-center gap-3 border-b bg-card/90 px-4 backdrop-blur lg:hidden">
        <Sheet open={menuAbierto} onOpenChange={setMenuAbierto}>
          <SheetTrigger asChild>
            <Button variant="ghost" size="icon" aria-label="Abrir menú">
              <Menu className="size-5" aria-hidden="true" />
            </Button>
          </SheetTrigger>
          <SheetContent side="left" className="w-72 p-0">
            <SheetHeader className="sr-only">
              <SheetTitle>Menú</SheetTitle>
              <SheetDescription>Navegación principal</SheetDescription>
            </SheetHeader>
            <NavegacionLateral {...propsNavegacion} onNavegar={() => setMenuAbierto(false)} />
          </SheetContent>
        </Sheet>
        <Marca href={rol ? rutaPanel(rol) : "/"} />
        {usuario && (
          <Button asChild variant="ghost" size="icon" className="relative ml-auto">
            <Link href="/notificaciones" aria-label="Notificaciones">
              <Bell className="size-5" aria-hidden="true" />
              <ContadorNoLeidas total={noLeidas} className="absolute -top-0.5 -right-0.5 min-w-4 px-1 text-[10px]" />
            </Link>
          </Button>
        )}
      </header>

      <main id="contenido" className="lg:pl-64">
        <div className="mx-auto w-full max-w-6xl px-4 py-6 sm:px-6 lg:px-10 lg:py-10">{children}</div>
      </main>
    </div>
  );
}
