import { Suspense } from "react";
import { PageHeader } from "@/components/layout/PageHeader";
import { Skeleton } from "@/components/ui/skeleton";
import { AsistenteReserva } from "@/components/reservas/asistente/AsistenteReserva";

export const metadata = {
  title: "Nueva reserva",
  description: "Solicita la reserva de un espacio del campus.",
};

export default function NuevaReservaPage() {
  return (
    <section className="animate-fade-in">
      <PageHeader
        titulo="Nueva reserva"
        descripcion="En tres pasos: elige el espacio, el horario y confirma. Tu solicitud quedará pendiente hasta que el encargado la apruebe."
      />
      {/* El asistente lee ?espacioId=&fecha=&horaInicio= (useSearchParams necesita Suspense). */}
      <Suspense fallback={<Skeleton className="mx-auto h-[560px] max-w-5xl rounded-2xl" />}>
        <AsistenteReserva />
      </Suspense>
    </section>
  );
}
