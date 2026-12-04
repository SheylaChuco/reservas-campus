import { EncabezadoPagina } from "@/components/comun/EncabezadoPagina";
import { ResumenEstudiante } from "@/components/panel/ResumenEstudiante";

export const metadata = {
  title: "Panel del estudiante",
  description: "Tus próximas reservas aprobadas y acceso rápido para reservar un espacio.",
};

export default function Panel() {
  return (
    <section className="animate-fade-in">
      <EncabezadoPagina titulo="Panel" descripcion="Resumen de tu actividad en el sistema de reservas." />
      <ResumenEstudiante />
    </section>
  );
}
