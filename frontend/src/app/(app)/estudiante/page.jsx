import { AccesosRapidos } from "@/components/panel/AccesosRapidos";
import { BienvenidaPanel } from "@/components/panel/BienvenidaPanel";
import { ResumenEstudiante } from "@/components/panel/ResumenEstudiante";

export const metadata = {
  title: "Panel del estudiante",
  description: "Tus próximas reservas aprobadas y acceso rápido para reservar un espacio.",
};

export default function Panel() {
  return (
    <>
      <BienvenidaPanel accion={{ href: "/estudiante/reservas/nueva", etiqueta: "Nueva reserva", icono: "CalendarPlus" }} />
      <ResumenEstudiante />
      <AccesosRapidos />
    </>
  );
}
