import { Skeleton } from "@/components/ui/skeleton";

// Mientras carga una pantalla: encabezado y tarjetas con la forma real del contenido.
export default function Cargando() {
  return (
    <div aria-busy="true" aria-label="Cargando" className="space-y-8">
      <div className="space-y-2">
        <Skeleton className="h-8 w-56" />
        <Skeleton className="h-4 w-80 max-w-full" />
      </div>
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className="flex items-start justify-between rounded-2xl border border-[var(--border-suave)] bg-card p-5 shadow-suave">
            <div className="space-y-2">
              <Skeleton className="h-4 w-24" />
              <Skeleton className="h-10 w-14" />
            </div>
            <Skeleton className="size-12 rounded-full" />
          </div>
        ))}
      </div>
      <div className="space-y-3">
        {Array.from({ length: 3 }).map((_, i) => (
          <div key={i} className="flex items-center gap-4 rounded-2xl border border-[var(--border-suave)] bg-card p-4 shadow-suave">
            <Skeleton className="size-12 rounded-full" />
            <div className="flex-1 space-y-2">
              <Skeleton className="h-4 w-48" />
              <Skeleton className="h-3 w-64 max-w-full" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
