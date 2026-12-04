"use client";

import { RotateCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { AlertaError } from "@/components/comun/AlertaError";

/** Error al cargar una lista, con botón para volver a intentarlo. */
export function ErrorCarga({ error, onReintentar }) {
  return (
    <div className="space-y-3">
      <AlertaError mensaje={error?.message || "No se pudieron cargar los datos."} status={error?.status} />
      <Button variant="outline" onClick={onReintentar}>
        <RotateCw aria-hidden="true" />
        Reintentar
      </Button>
    </div>
  );
}
