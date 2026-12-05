import { PageHeader } from "@/components/layout/PageHeader";
import { ReportesCliente } from "@/components/reportes/ReportesCliente";

export const metadata = {
  title: "Reportes",
  description: "Estadísticas de uso de los espacios de todo el campus.",
};

export default function ReportesPage() {
  return (
    <section className="animate-fade-in">
      <PageHeader titulo="Reportes" descripcion="Todo el campus: estadísticas de las reservas de todos los espacios." />
      <ReportesCliente />
    </section>
  );
}
