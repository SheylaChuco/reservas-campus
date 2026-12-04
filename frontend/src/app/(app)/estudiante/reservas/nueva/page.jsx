import { EncabezadoPagina } from "@/components/comun/EncabezadoPagina";
import { NuevaReservaForm } from "@/components/reservas/NuevaReservaForm";

export const metadata = {
  title: "Nueva reserva",
  description: "Solicita la reserva de un espacio del campus.",
};

export default function NuevaReservaPage() {
  return (
    <section className="animate-fade-in">
      <EncabezadoPagina
        titulo="Nueva reserva"
        descripcion="Elige el espacio, el día y el horario. Tu solicitud quedará pendiente hasta que el encargado la apruebe."
      />
      <NuevaReservaForm />
    </section>
  );
}
