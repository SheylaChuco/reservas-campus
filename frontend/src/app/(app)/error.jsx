"use client";

import { useEffect } from "react";
import { RotateCw, TriangleAlert } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

export default function ErrorPantalla({ error, reset }) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <Card className="animate-fade-in">
      <CardContent className="flex flex-col items-center gap-3 py-12 text-center">
        <span className="grid size-12 place-items-center rounded-full bg-red-50 text-red-700">
          <TriangleAlert className="size-6" aria-hidden="true" />
        </span>
        <h1 className="text-xl font-semibold">Algo salió mal</h1>
        <p className="max-w-sm text-sm text-muted-foreground">
          No pudimos cargar esta pantalla. Puede ser un problema de conexión; inténtalo de nuevo en un momento.
        </p>
        <Button onClick={() => reset()} className="mt-2">
          <RotateCw aria-hidden="true" />
          Reintentar
        </Button>
      </CardContent>
    </Card>
  );
}
