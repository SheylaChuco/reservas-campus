import Link from "next/link";
import { CalendarPlus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { EncabezadoPagina } from "@/components/comun/EncabezadoPagina";
import { MisReservas } from "@/components/reservas/MisReservas";

export const metadata = {
  title: "Mis reservas",
  description: "Revisa el estado de tus reservas.",
};

export default function MisReservasPage() {
  return (
    <section className="animate-fade-in">
      <EncabezadoPagina titulo="Mis reservas" descripcion="Revisa el estado de tus solicitudes y cancela las que ya no necesites.">
        <Button asChild>
          <Link href="/estudiante/reservas/nueva">
            <CalendarPlus aria-hidden="true" />
            Nueva reserva
          </Link>
        </Button>
      </EncabezadoPagina>
      <MisReservas />
    </section>
  );
}
