import { EncabezadoPagina } from "@/components/comun/EncabezadoPagina";
import { TarjetaBienvenida } from "@/components/panel/TarjetaBienvenida";

export const metadata = {
  title: "Panel del encargado",
  description: "Desde aquí vas a poder revisar y responder las solicitudes de los espacios a tu cargo.",
};

export default function Panel() {
  return (
    <section className="animate-fade-in">
      <EncabezadoPagina titulo="Panel" descripcion="Resumen de tu actividad en el sistema de reservas." />
      <TarjetaBienvenida texto="Desde aquí vas a poder revisar y responder las solicitudes de los espacios a tu cargo." />
    </section>
  );
}
