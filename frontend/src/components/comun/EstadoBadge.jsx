import { Badge } from "@/components/ui/badge";
import { ESTADOS_RESERVA } from "@/lib/estados";
import { cn } from "@/lib/utils";

const ESTILOS = {
  PENDIENTE: "border-amber-200 bg-amber-50 text-amber-800",
  APROBADA: "border-primary-softer bg-primary-soft text-primary-strong",
  RECHAZADA: "border-red-200 bg-red-50 text-red-700",
  CANCELADA: "border-gray-200 bg-gray-100 text-gray-700",
};

/** Badge con el color y el texto en español del estado de una reserva. */
export function EstadoBadge({ estado, className }) {
  return (
    <Badge variant="outline" className={cn(ESTILOS[estado], className)}>
      {ESTADOS_RESERVA[estado]?.etiqueta ?? estado}
    </Badge>
  );
}
