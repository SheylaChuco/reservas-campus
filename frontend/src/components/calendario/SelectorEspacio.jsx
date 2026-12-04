"use client";

import { useMemo, useState } from "react";
import { Search } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { ErrorCarga } from "@/components/comun/ErrorCarga";
import { useCarga } from "@/hooks/useCarga";
import { useValorDiferido } from "@/hooks/useValorDiferido";
import { listarEspacios } from "@/lib/espacios";

/**
 * Búsqueda por nombre + lista de espacios activos. `valor` es el id elegido (texto) y
 * `espacioActual` el objeto, para no perderlo de la lista cuando la búsqueda no lo incluye.
 */
export function SelectorEspacio({ valor, espacioActual, onCambiar }) {
  const [busqueda, setBusqueda] = useState("");
  const texto = useValorDiferido(busqueda.trim());
  const espacios = useCarga(`espacios|${texto}`, (signal) => listarEspacios({ q: texto, signal }));

  const lista = useMemo(() => {
    const datos = espacios.datos?.data ?? [];
    return espacioActual && !datos.some((e) => e.id === espacioActual.id) ? [espacioActual, ...datos] : datos;
  }, [espacios.datos, espacioActual]);

  return (
    <div className="grid gap-3 sm:grid-cols-[minmax(0,1fr)_minmax(0,1.4fr)]">
      <div className="space-y-2">
        <Label htmlFor="buscar-espacio-calendario">Buscar espacio</Label>
        <div className="relative">
          <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
          <Input
            id="buscar-espacio-calendario"
            type="search"
            placeholder="Ej.: auditorio"
            className="pl-9"
            value={busqueda}
            onChange={(e) => setBusqueda(e.target.value)}
          />
        </div>
      </div>
      <div className="space-y-2">
        <Label htmlFor="espacio-calendario">Espacio</Label>
        {espacios.error && !espacios.datos ? (
          <ErrorCarga error={espacios.error} onReintentar={espacios.recargar} />
        ) : !espacios.datos ? (
          <Skeleton className="h-9 w-full" />
        ) : (
          <Select value={valor} onValueChange={(id) => onCambiar(id, lista.find((e) => String(e.id) === id) ?? null)}>
            <SelectTrigger id="espacio-calendario" className="w-full">
              <SelectValue placeholder="Selecciona un espacio" />
            </SelectTrigger>
            <SelectContent>
              {lista.length === 0 ? (
                <p className="px-2 py-3 text-center text-sm text-muted-foreground">No hay espacios que coincidan.</p>
              ) : (
                lista.map((e) => (
                  <SelectItem key={e.id} value={String(e.id)}>
                    {e.nombre}
                    <span className="text-muted-foreground">· {e.categoria?.nombre}</span>
                  </SelectItem>
                ))
              )}
            </SelectContent>
          </Select>
        )}
      </div>
    </div>
  );
}
