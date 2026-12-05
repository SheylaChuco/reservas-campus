"use client";

import { ClipboardList } from "lucide-react";
import { TarjetaEstadistica } from "@/components/panel/TarjetaEstadistica";
import { useCarga } from "@/hooks/useCarga";
import { listarPendientes } from "@/lib/reservas";

export function ResumenEncargado() {
  // Solo interesa el total, así que se pide una sola fila.
  const { datos, error, recargar } = useCarga("pendientes", (signal) => listarPendientes({ limit: 1, signal }));
  const total = datos?.total ?? null;

  return (
    <section aria-label="Resumen" className="entrada-escalonada mb-10 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
      <TarjetaEstadistica
        destacada
        etiqueta={total === 1 ? "Solicitud pendiente" : "Solicitudes pendientes"}
        valor={total}
        icono={ClipboardList}
        href="/encargado/solicitudes"
        textoEnlace={total === 0 ? "No hay nada por revisar" : "Revisar ahora"}
        error={error && !datos}
        onReintentar={recargar}
      />
    </section>
  );
}
