import { Hammer } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { EncabezadoPagina } from "@/components/comun/EncabezadoPagina";

// Pantalla provisional para las rutas que todavía no están hechas.
export function EnConstruccion({ titulo }) {
  return (
    <section className="animate-fade-in">
      <EncabezadoPagina titulo={titulo} />
      <Card>
        <CardContent className="flex flex-col items-center gap-3 py-10 text-center">
          <span className="grid size-12 place-items-center rounded-full bg-primary-soft text-primary-strong">
            <Hammer className="size-6" aria-hidden="true" />
          </span>
          <p className="text-lg font-semibold">En construcción</p>
          <p className="max-w-sm text-sm text-muted-foreground">
            Esta pantalla todavía no está lista. Pronto vas a poder usarla desde aquí.
          </p>
        </CardContent>
      </Card>
    </section>
  );
}
