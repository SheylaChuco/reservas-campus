"use client";

import { ChevronDown, LogOut } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Skeleton } from "@/components/ui/skeleton";
import { AvatarIniciales } from "@/components/layout/AvatarIniciales";
import { ETIQUETA_ROL } from "@/lib/roles";

/** Menú desplegable del usuario: avatar, nombre, correo, rol y "Cerrar sesión". */
export function MenuUsuario({ usuario, onCerrarSesion }) {
  if (!usuario) return <Skeleton className="size-9 rounded-full" aria-hidden="true" />;
  const rol = usuario.rol?.nombre;

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        className="flex cursor-pointer items-center gap-2 rounded-full py-1 pr-2 pl-1 outline-none transition-colors duration-200 hover:bg-primary-soft focus-visible:ring-[3px] focus-visible:ring-ring/50"
        aria-label={`Menú de ${usuario.nombre}`}
      >
        <AvatarIniciales nombre={usuario.nombre} />
        <span className="hidden max-w-36 truncate text-sm font-medium md:block">{usuario.nombre}</span>
        <ChevronDown className="hidden size-4 text-muted-foreground md:block" aria-hidden="true" />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-64 rounded-xl p-1.5">
        <DropdownMenuLabel className="flex items-center gap-3 p-2 font-normal">
          <AvatarIniciales nombre={usuario.nombre} className="size-10" />
          <div className="min-w-0">
            <p className="truncate text-sm font-semibold">{usuario.nombre}</p>
            <p className="truncate text-xs text-muted-foreground">{usuario.correo}</p>
            <span className="mt-1 inline-flex rounded-full bg-primary-softer px-2 py-0.5 text-[11px] font-semibold text-primary-strong">
              {ETIQUETA_ROL[rol] ?? rol}
            </span>
          </div>
        </DropdownMenuLabel>
        <DropdownMenuSeparator />
        <DropdownMenuItem onSelect={onCerrarSesion} className="cursor-pointer rounded-lg text-red-700 focus:bg-red-50 focus:text-red-800">
          <LogOut aria-hidden="true" />
          Cerrar sesión
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
