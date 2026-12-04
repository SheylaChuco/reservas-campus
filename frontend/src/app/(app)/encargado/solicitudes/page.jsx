import { EncabezadoPagina } from "@/components/comun/EncabezadoPagina";
import { ListaSolicitudes } from "@/components/reservas/ListaSolicitudes";

export const metadata = {
  title: "Solicitudes",
  description: "Aprueba o rechaza las reservas de tus espacios.",
};

export default function SolicitudesPage() {
  return (
    <section className="animate-fade-in">
      <EncabezadoPagina
        titulo="Solicitudes"
        descripcion="Reservas pendientes de los espacios a tu cargo, de la más próxima a la más lejana."
      />
      <ListaSolicitudes />
    </section>
  );
}
