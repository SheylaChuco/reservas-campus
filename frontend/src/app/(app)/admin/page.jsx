import { EncabezadoPagina } from "@/components/comun/EncabezadoPagina";
import { TarjetaBienvenida } from "@/components/panel/TarjetaBienvenida";

export const metadata = {
  title: "Panel del administrador",
  description: "Desde aquí vas a poder gestionar espacios, categorías, usuarios y ver los reportes del campus.",
};

export default function Panel() {
  return (
    <section className="animate-fade-in">
      <EncabezadoPagina titulo="Panel" descripcion="Resumen de tu actividad en el sistema de reservas." />
      <TarjetaBienvenida texto="Desde aquí vas a poder gestionar espacios, categorías, usuarios y ver los reportes del campus." />
    </section>
  );
}
