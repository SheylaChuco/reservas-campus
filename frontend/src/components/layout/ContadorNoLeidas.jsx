import { cn } from "@/lib/utils";

/** Burbuja con la cantidad de notificaciones no leídas. No se muestra si es 0. */
export function ContadorNoLeidas({ total, className }) {
  if (!total) return null;
  return (
    <span
      className={cn(
        "inline-flex min-w-5 animate-fade-in items-center justify-center rounded-full bg-primary px-1.5 py-0.5 text-[11px] leading-none font-semibold text-primary-foreground",
        className,
      )}
    >
      <span aria-hidden="true">{total > 99 ? "99+" : total}</span>
      <span className="sr-only">{total === 1 ? "1 notificación sin leer" : `${total} notificaciones sin leer`}</span>
    </span>
  );
}
