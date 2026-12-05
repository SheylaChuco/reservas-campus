import { AccesosRapidos } from "@/components/panel/AccesosRapidos";
import { BienvenidaPanel } from "@/components/panel/BienvenidaPanel";
import { ResumenEncargado } from "@/components/panel/ResumenEncargado";

export const metadata = {
  title: "Panel del encargado",
  description: "Cantidad de solicitudes pendientes de los espacios a tu cargo.",
};

export default function Panel() {
  return (
    <>
      <BienvenidaPanel accion={{ href: "/encargado/solicitudes", etiqueta: "Ver solicitudes", icono: "Inbox" }} />
      <ResumenEncargado />
      <AccesosRapidos />
    </>
  );
}
