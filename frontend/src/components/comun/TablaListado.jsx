"use client";

import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { ErrorCarga } from "@/components/comun/ErrorCarga";
import { Paginacion } from "@/components/comun/Paginacion";
import { cn } from "@/lib/utils";

/**
 * Tabla con filtros arriba, skeletons, error con "Reintentar", estado vacío y paginación.
 * - `columnas`: [{ clave, titulo, celda: (fila) => contenido, className }]
 * - `listado`: lo que devuelve useListado/useCarga ({ datos, vigente, cargando, error, recargar, setPage }).
 *   `datos` puede ser { data, page, totalPages, total } o un arreglo (sin paginar).
 * - `vacio`: lo que se muestra si no hay filas.
 */
export function TablaListado({ titulo, filtros, columnas, listado, vacio, etiquetaTotal }) {
  const { datos, vigente, cargando, error, recargar, setPage } = listado;
  const filas = Array.isArray(datos) ? datos : (datos?.data ?? []);
  const total = Array.isArray(datos) ? datos.length : datos?.total;

  let cuerpo;
  if (error && !vigente) {
    cuerpo = (
      <div className="px-6">
        <ErrorCarga error={error} onReintentar={recargar} />
      </div>
    );
  } else if (vigente && filas.length === 0) {
    cuerpo = <div className="px-6">{vacio}</div>;
  } else {
    cuerpo = (
      <Table aria-label={titulo} aria-busy={!vigente}>
        <TableHeader>
          <TableRow className="hover:bg-transparent">
            {columnas.map((c) => (
              <TableHead key={c.clave} className={cn("px-4 text-xs font-semibold tracking-wide text-muted-foreground uppercase first:pl-6 last:pr-6", c.className)}>
                {c.titulo}
              </TableHead>
            ))}
          </TableRow>
        </TableHeader>
        <TableBody>
          {!vigente
            ? Array.from({ length: 5 }).map((_, i) => (
                <TableRow key={i} className="hover:bg-transparent">
                  {columnas.map((c) => (
                    <TableCell key={c.clave} className="px-4 py-3 first:pl-6 last:pr-6">
                      <Skeleton className="h-5 w-full max-w-40" />
                    </TableCell>
                  ))}
                </TableRow>
              ))
            : filas.map((fila) => (
                <TableRow key={fila.id} className="animate-fade-in transition-colors duration-200 hover:bg-primary-soft/50">
                  {columnas.map((c) => (
                    <TableCell key={c.clave} className={cn("px-4 py-3 first:pl-6 last:pr-6", c.className)}>
                      {c.celda(fila)}
                    </TableCell>
                  ))}
                </TableRow>
              ))}
        </TableBody>
      </Table>
    );
  }

  return (
    <Card className="animate-fade-in gap-4">
      {filtros && <CardContent>{filtros}</CardContent>}
      {vigente && typeof total === "number" && total > 0 && etiquetaTotal && (
        <p className="px-6 text-sm text-muted-foreground" aria-live="polite">
          {etiquetaTotal(total)}
        </p>
      )}
      {error && vigente && (
        <div className="px-6">
          <ErrorCarga error={error} onReintentar={recargar} />
        </div>
      )}
      <div className="border-t">{cuerpo}</div>
      {!Array.isArray(datos) && datos && setPage && (
        <div className="px-6">
          <Paginacion page={datos.page} totalPages={datos.totalPages} onCambiar={setPage} deshabilitado={cargando} />
        </div>
      )}
    </Card>
  );
}
