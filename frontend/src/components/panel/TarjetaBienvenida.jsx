"use client";

import { Sparkles } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { useAuth } from "@/context/AuthContext";
import { ETIQUETA_ROL } from "@/lib/roles";

export function TarjetaBienvenida({ texto }) {
  const { usuario, cargando } = useAuth();

  if (cargando || !usuario) {
    return (
      <Card aria-busy="true">
        <CardHeader className="space-y-3">
          <Skeleton className="h-7 w-56" />
          <Skeleton className="h-4 w-72" />
        </CardHeader>
        <CardContent>
          <Skeleton className="h-6 w-24" />
        </CardContent>
      </Card>
    );
  }

  const rol = usuario.rol?.nombre;

  return (
    <Card className="overflow-hidden border-primary-softer bg-gradient-to-br from-primary-soft to-card transition-shadow duration-200 hover:shadow-md">
      <CardHeader className="flex flex-row items-start gap-4">
        <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-primary text-primary-foreground shadow-sm">
          <Sparkles className="size-5" aria-hidden="true" />
        </span>
        <div className="space-y-1.5">
          <CardTitle className="text-xl">¡Hola, {usuario.nombre}!</CardTitle>
          <CardDescription>{texto}</CardDescription>
        </div>
      </CardHeader>
      <CardContent className="flex flex-wrap items-center gap-2 text-sm text-muted-foreground">
        Ingresaste como
        <Badge className="bg-primary-softer text-primary-strong hover:bg-primary-softer">
          {ETIQUETA_ROL[rol] ?? rol}
        </Badge>
      </CardContent>
    </Card>
  );
}
