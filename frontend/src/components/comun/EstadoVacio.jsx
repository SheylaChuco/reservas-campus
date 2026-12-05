import { Inbox } from "lucide-react";
import { cn } from "@/lib/utils";

/**
 * Mensaje amable cuando una lista no tiene datos: círculo teal suave con un ícono grande,
 * título, texto y (opcional) un botón de acción como hijo.
 */
export function EstadoVacio({ icono: Icono = Inbox, titulo, texto, children, className }) {
  return (
    <div
      className={cn(
        "flex animate-entrada flex-col items-center gap-3 rounded-2xl border border-dashed border-primary-softer bg-card/70 px-6 py-14 text-center",
        className,
      )}
    >
      <span className="relative mb-2 grid size-20 place-items-center">
        <span aria-hidden="true" className="absolute inset-0 rounded-full bg-primary-soft" />
        <span aria-hidden="true" className="absolute inset-2.5 rounded-full bg-primary-softer/80" />
        <Icono className="relative size-9 text-primary-strong" strokeWidth={1.75} aria-hidden="true" />
      </span>
      <p className="text-lg font-semibold">{titulo}</p>
      {texto && <p className="max-w-sm text-sm text-muted-foreground">{texto}</p>}
      {children && <div className="mt-3 flex flex-wrap justify-center gap-2">{children}</div>}
    </div>
  );
}
