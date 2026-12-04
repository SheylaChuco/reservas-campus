import { Info } from "lucide-react";
import { EncabezadoPagina } from "@/components/comun/EncabezadoPagina";
import { ListaSolicitudes } from "@/components/reservas/ListaSolicitudes";

export const metadata = {
  title: "Reservas",
  description: "Consulta las reservas pendientes del campus.",
};

export default function ReservasPage() {
  return (
    <section className="animate-fade-in">
      <EncabezadoPagina titulo="Reservas pendientes" descripcion="Todas las solicitudes del campus que esperan respuesta." />
      <div className="mb-6 flex gap-3 rounded-lg border border-primary-softer bg-primary-soft px-4 py-3 text-sm text-primary-strong">
        <Info className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
        <p>
          Esta vista es solo de consulta. La aprobación o el rechazo de cada solicitud la hace el encargado del
          espacio correspondiente.
        </p>
      </div>
      <ListaSolicitudes soloLectura />
    </section>
  );
}
