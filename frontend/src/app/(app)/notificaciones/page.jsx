import { EncabezadoPagina } from "@/components/comun/EncabezadoPagina";
import { ListaNotificaciones } from "@/components/notificaciones/ListaNotificaciones";

export const metadata = {
  title: "Notificaciones",
  description: "Avisos sobre tus reservas y solicitudes.",
};

export default function NotificacionesPage() {
  return (
    <section className="animate-fade-in">
      <EncabezadoPagina
        titulo="Notificaciones"
        descripcion="Toca una notificación para marcarla como leída e ir a la pantalla relacionada."
      />
      <ListaNotificaciones />
    </section>
  );
}
