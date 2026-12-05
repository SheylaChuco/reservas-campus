import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";

/** Relleno con la misma forma que TarjetaReserva (miniatura, título + badge, datos, motivo). */
export function ListaSkeleton({ cantidad = 3 }) {
  return (
    <div aria-busy="true" aria-label="Cargando" className="space-y-4">
      {Array.from({ length: cantidad }).map((_, i) => (
        <Card key={i} className="gap-4">
          <CardHeader>
            <div className="flex items-start justify-between gap-4">
              <div className="flex items-center gap-4">
                <Skeleton className="size-14 rounded-xl" />
                <div className="space-y-2">
                  <Skeleton className="h-5 w-44" />
                  <Skeleton className="h-3.5 w-32" />
                </div>
              </div>
              <Skeleton className="h-5 w-20 rounded-full" />
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid gap-2 sm:grid-cols-2">
              <Skeleton className="h-4 w-48" />
              <Skeleton className="h-4 w-28" />
            </div>
            <Skeleton className="h-11 w-full rounded-lg" />
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
