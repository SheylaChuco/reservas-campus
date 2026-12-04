import { CircleAlert, Clock } from "lucide-react";
import { cn } from "@/lib/utils";

/**
 * Muestra el error de una petición. Con status 429 (cuenta bloqueada) usa un estilo
 * de aviso y un título propio.
 */
export function AlertaError({ mensaje, status, className }) {
  if (!mensaje) return null;
  const bloqueo = status === 429;
  const Icono = bloqueo ? Clock : CircleAlert;

  return (
    <div
      role="alert"
      className={cn(
        "flex gap-3 rounded-lg border px-4 py-3 text-sm animate-fade-in",
        bloqueo
          ? "border-amber-200 bg-amber-50 text-amber-900"
          : "border-red-200 bg-red-50 text-red-800",
        className,
      )}
    >
      <Icono className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
      <div>
        {bloqueo && <p className="font-semibold">Cuenta bloqueada temporalmente</p>}
        <p>{mensaje}</p>
      </div>
    </div>
  );
}
