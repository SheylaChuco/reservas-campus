"use client";

import Link from "next/link";
import { ArrowRight, ClipboardList } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { ErrorCarga } from "@/components/comun/ErrorCarga";
import { useCarga } from "@/hooks/useCarga";
import { useAuth } from "@/context/AuthContext";
import { listarPendientes } from "@/lib/reservas";

export function ResumenEncargado() {
  const { usuario } = useAuth();
  // Solo interesa el total, así que se pide una sola fila.
  const { datos, error, recargar } = useCarga("pendientes", (signal) => listarPendientes({ limit: 1, signal }));
  const total = datos?.total ?? 0;

  return (
    <Card className="animate-fade-in overflow-hidden border-primary-softer bg-gradient-to-br from-primary-soft to-card">
      <CardHeader>
        <CardTitle className="text-xl">{usuario ? `¡Hola, ${usuario.nombre}!` : "¡Hola!"}</CardTitle>
        <CardDescription>Solicitudes de reserva de los espacios a tu cargo.</CardDescription>
      </CardHeader>
      <CardContent>
        {error && !datos ? (
          <ErrorCarga error={error} onReintentar={recargar} />
        ) : (
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-4">
              <span className="grid size-14 shrink-0 place-items-center rounded-xl bg-primary text-primary-foreground shadow-sm">
                <ClipboardList className="size-7" aria-hidden="true" />
              </span>
              {!datos ? (
                <div aria-busy="true" aria-label="Cargando" className="space-y-2">
                  <Skeleton className="h-8 w-16" />
                  <Skeleton className="h-4 w-40" />
                </div>
              ) : (
                <div className="animate-fade-in">
                  <p className="text-3xl font-bold text-primary-strong">{total}</p>
                  <p className="text-sm text-muted-foreground">
                    {total === 0
                      ? "No tienes solicitudes por revisar"
                      : total === 1
                        ? "solicitud pendiente por revisar"
                        : "solicitudes pendientes por revisar"}
                  </p>
                </div>
              )}
            </div>
            <Button asChild size="lg">
              <Link href="/encargado/solicitudes">
                Ver solicitudes
                <ArrowRight aria-hidden="true" />
              </Link>
            </Button>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
