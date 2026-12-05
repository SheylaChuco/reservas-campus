import { AccesosRapidos } from "@/components/panel/AccesosRapidos";
import { BienvenidaPanel } from "@/components/panel/BienvenidaPanel";
import { ResumenAdmin } from "@/components/panel/ResumenAdmin";

export const metadata = {
  title: "Panel del administrador",
  description: "Resumen de espacios, usuarios, reservas pendientes y notificaciones del campus.",
};

export default function Panel() {
  return (
    <>
      <BienvenidaPanel accion={{ href: "/admin/reportes", etiqueta: "Ver reportes", icono: "BarChart3" }} />
      <ResumenAdmin />
      <AccesosRapidos />
    </>
  );
}
