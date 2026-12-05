"use client";

import { Search } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

/** Campo de búsqueda con ícono y etiqueta. */
export function CampoBusqueda({ id, etiqueta = "Buscar", placeholder, valor, onCambiar }) {
  return (
    <div className="space-y-2">
      <Label htmlFor={id}>{etiqueta}</Label>
      <div className="relative">
        <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
        <Input id={id} type="search" placeholder={placeholder} className="pl-9" value={valor} onChange={(e) => onCambiar(e.target.value)} />
      </div>
    </div>
  );
}

/** Select de filtro. `opciones`: [{ valor, etiqueta }] (los valores deben ser textos no vacíos). */
export function FiltroSelect({ id, etiqueta, valor, onCambiar, opciones }) {
  return (
    <div className="space-y-2">
      <Label htmlFor={id}>{etiqueta}</Label>
      <Select value={valor} onValueChange={onCambiar}>
        <SelectTrigger id={id} className="w-full">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          {opciones.map((o) => (
            <SelectItem key={o.valor} value={o.valor}>
              {o.etiqueta}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
}
