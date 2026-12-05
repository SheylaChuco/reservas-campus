"use client";

import { Card, CardContent } from "@/components/ui/card";
import { ErrorCarga } from "@/components/comun/ErrorCarga";
import { Paginacion } from "@/components/comun/Paginacion";

/**
 * Como TablaListado, pero con una grilla de tarjetas: filtros arriba, skeletons, error con
 * "Reintentar", estado vacío y paginación.
 * - `listado`: lo que devuelve useListado ({ datos, vigente, cargando, error, recargar, setPage }).
 * - `renderTarjeta(fila)` dibuja cada elemento; `skeleton` es la tarjeta de relleno.
 */
export function ListadoTarjetas({ filtros, listado, renderTarjeta, skeleton, vacio, etiquetaTotal }) {
  const { datos, vigente, cargando, error, recargar, setPage } = listado;
  const filas = datos?.data ?? [];

  let cuerpo;
  if (error && !vigente) cuerpo = <ErrorCarga error={error} onReintentar={recargar} />;
  else if (!vigente) {
    cuerpo = (
      <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3" aria-busy="true" aria-label="Cargando">
        {Array.from({ length: 6 }).map((_, i) => (
          <div key={i}>{skeleton}</div>
        ))}
      </div>
    );
  } else if (filas.length === 0) cuerpo = vacio;
  else {
    cuerpo = (
      <ul className="entrada-escalonada grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
        {filas.map((fila) => (
          <li key={fila.id}>{renderTarjeta(fila)}</li>
        ))}
      </ul>
    );
  }

  return (
    <div className="space-y-5">
      {filtros && (
        <Card className="animate-fade-in py-5">
          <CardContent className="px-5">{filtros}</CardContent>
        </Card>
      )}
      {vigente && datos?.total > 0 && etiquetaTotal && (
        <p className="text-sm text-muted-foreground" aria-live="polite">
          {etiquetaTotal(datos.total)}
        </p>
      )}
      {error && vigente && <ErrorCarga error={error} onReintentar={recargar} />}
      {cuerpo}
      {datos && <Paginacion page={datos.page} totalPages={datos.totalPages} onCambiar={setPage} deshabilitado={cargando} />}
    </div>
  );
}
