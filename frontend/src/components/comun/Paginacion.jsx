"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";

/**
 * Controles anterior/siguiente para respuestas { data, page, limit, total, totalPages }.
 * No se muestra si todo cabe en una página.
 */
export function Paginacion({ page, totalPages, onCambiar, deshabilitado = false }) {
  if (!totalPages || totalPages <= 1) return null;

  return (
    <nav aria-label="Paginación" className="flex items-center justify-between gap-3 pt-2">
      <Button
        variant="outline"
        size="sm"
        onClick={() => onCambiar(page - 1)}
        disabled={deshabilitado || page <= 1}
      >
        <ChevronLeft aria-hidden="true" />
        Anterior
      </Button>
      <p className="text-sm text-muted-foreground" aria-live="polite">
        Página <span className="font-medium text-foreground">{page}</span> de{" "}
        <span className="font-medium text-foreground">{totalPages}</span>
      </p>
      <Button
        variant="outline"
        size="sm"
        onClick={() => onCambiar(page + 1)}
        disabled={deshabilitado || page >= totalPages}
      >
        Siguiente
        <ChevronRight aria-hidden="true" />
      </Button>
    </nav>
  );
}
