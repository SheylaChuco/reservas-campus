import { PageHeader } from "@/components/layout/PageHeader";
import { ReportesCliente } from "@/components/reportes/ReportesCliente";

export const metadata = {
  title: "Reportes",
  description: "Estadísticas de uso de los espacios a tu cargo.",
};

export default function ReportesPage() {
  return (
    <section className="animate-fade-in">
      <PageHeader titulo="Reportes" descripcion="Tus espacios: estadísticas de las reservas de los espacios a tu cargo." />
      <ReportesCliente />
    </section>
  );
}
