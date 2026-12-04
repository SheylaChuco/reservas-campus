import { EncabezadoPagina } from "@/components/comun/EncabezadoPagina";
import { ResumenEncargado } from "@/components/panel/ResumenEncargado";

export const metadata = {
  title: "Panel del encargado",
  description: "Cantidad de solicitudes pendientes de los espacios a tu cargo.",
};

export default function Panel() {
  return (
    <section className="animate-fade-in">
      <EncabezadoPagina titulo="Panel" descripcion="Resumen de tu actividad en el sistema de reservas." />
      <ResumenEncargado />
    </section>
  );
}
