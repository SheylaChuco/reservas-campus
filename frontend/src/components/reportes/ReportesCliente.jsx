"use client";

import dynamic from "next/dynamic";
import { Skeleton } from "@/components/ui/skeleton";

// recharts mide el tamaño del contenedor en el navegador; para evitar diferencias entre el HTML
// del servidor y el del cliente (errores de hidratación), los reportes se dibujan solo en el cliente.
const PanelReportes = dynamic(() => import("@/components/reportes/PanelReportes").then((m) => m.PanelReportes), {
  ssr: false,
  loading: () => (
    <div className="space-y-6" aria-busy="true" aria-label="Cargando reportes">
      <Skeleton className="h-28 w-full rounded-xl" />
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <Skeleton key={i} className="h-24 rounded-xl" />
        ))}
      </div>
      <div className="grid gap-6 lg:grid-cols-2">
        <Skeleton className="h-80 rounded-xl" />
        <Skeleton className="h-80 rounded-xl" />
      </div>
    </div>
  ),
});

export function ReportesCliente() {
  return <PanelReportes />;
}
