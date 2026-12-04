import { Suspense } from "react";
import { Skeleton } from "@/components/ui/skeleton";
import { EncabezadoPagina } from "@/components/comun/EncabezadoPagina";
import { VistaCalendario } from "@/components/calendario/VistaCalendario";

export const metadata = {
  title: "Calendario",
  description: "Consulta la disponibilidad de los espacios por fecha.",
};

export default function CalendarioPage() {
  return (
    <section className="animate-fade-in">
      <EncabezadoPagina titulo="Calendario" descripcion="Horarios ya ocupados de cada espacio del campus." />
      {/* useSearchParams necesita un Suspense para que la página se pueda prerenderizar. */}
      <Suspense fallback={<Skeleton className="h-[720px] w-full rounded-xl" />}>
        <VistaCalendario />
      </Suspense>
    </section>
  );
}
