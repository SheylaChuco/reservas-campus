"use client";

import { Search } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { useCarga } from "@/hooks/useCarga";
import { listarCategorias } from "@/lib/categorias";

export const TODAS = "todas";

/** Búsqueda por nombre y filtro por categoría para el selector de espacios. */
export function FiltrosEspacio({ busqueda, onBusqueda, categoriaId, onCategoria }) {
  const categorias = useCarga("categorias", (signal) => listarCategorias({ signal }));

  return (
    <div className="grid gap-3 sm:grid-cols-2">
      <div className="space-y-2">
        <Label htmlFor="buscar-espacio">Buscar por nombre</Label>
        <div className="relative">
          <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
          <Input
            id="buscar-espacio"
            type="search"
            placeholder="Ej.: laboratorio"
            className="pl-9"
            value={busqueda}
            onChange={(e) => onBusqueda(e.target.value)}
          />
        </div>
      </div>

      <div className="space-y-2">
        <Label htmlFor="filtro-categoria">Categoría</Label>
        {categorias.cargando && !categorias.datos ? (
          <Skeleton className="h-9 w-full" />
        ) : (
          <Select value={categoriaId} onValueChange={onCategoria}>
            <SelectTrigger id="filtro-categoria" className="w-full">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value={TODAS}>Todas las categorías</SelectItem>
              {(categorias.datos ?? []).map((c) => (
                <SelectItem key={c.id} value={String(c.id)}>
                  {c.nombre}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        )}
        {categorias.error && (
          <p className="text-xs text-red-700">
            No se pudieron cargar las categorías.{" "}
            <button type="button" className="cursor-pointer font-medium underline" onClick={categorias.recargar}>
              Reintentar
            </button>
          </p>
        )}
      </div>
    </div>
  );
}
