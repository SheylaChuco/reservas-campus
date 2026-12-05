import { Check } from "lucide-react";
import { cn } from "@/lib/utils";

/** Círculos numerados unidos por una línea. El actual en teal; los completados con check. */
export function IndicadorPasos({ pasos, actual }) {
  return (
    <nav aria-label="Progreso de la reserva" className="mb-8">
      <ol className="flex items-start">
        {pasos.map((titulo, i) => {
          const numero = i + 1;
          const completado = numero < actual;
          const esActual = numero === actual;
          return (
            <li key={titulo} className="relative flex flex-1 flex-col items-center text-center" aria-current={esActual ? "step" : undefined}>
              {/* Línea hacia el paso siguiente */}
              {numero < pasos.length && (
                <span aria-hidden="true" className="absolute top-5 left-1/2 h-0.5 w-full bg-border">
                  <span
                    className={cn(
                      "block h-full bg-primary transition-[width] duration-500 ease-out",
                      completado ? "w-full" : "w-0",
                    )}
                  />
                </span>
              )}
              <span
                className={cn(
                  "relative grid size-10 place-items-center rounded-full border-2 text-sm font-bold transition-all duration-300",
                  completado && "border-primary bg-primary text-primary-foreground",
                  esActual && "border-primary bg-card text-primary-strong shadow-[0_0_0_6px] shadow-primary-soft",
                  !completado && !esActual && "border-border bg-card text-muted-foreground",
                )}
              >
                {completado ? <Check className="size-5" aria-hidden="true" /> : numero}
              </span>
              <span
                className={cn(
                  "mt-2 px-1 text-xs font-medium sm:text-sm",
                  esActual ? "text-primary-strong" : completado ? "text-foreground" : "text-muted-foreground",
                )}
              >
                <span className="sr-only">{completado ? "Completado: " : esActual ? "Paso actual: " : "Pendiente: "}</span>
                {titulo}
              </span>
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
