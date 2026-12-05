import Link from "next/link";
import { MapPinOff } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Marca } from "@/components/layout/Marca";

export const metadata = {
  title: "Página no encontrada",
  description: "La página que buscas no existe.",
};

export default function NoEncontrado() {
  return (
    <main className="grid min-h-dvh place-items-center px-4">
      <div className="flex max-w-md animate-entrada flex-col items-center text-center">
        <Marca alto={36} href="/" className="mb-10" />
        <span className="grid size-20 place-items-center rounded-full bg-primary-soft text-primary-strong ring-8 ring-primary-soft/50">
          <MapPinOff className="size-9" aria-hidden="true" />
        </span>
        <p className="mt-6 text-sm font-semibold text-primary-strong">Error 404</p>
        <h1 className="mt-1 text-3xl font-bold tracking-tight">Página no encontrada</h1>
        <p className="mt-3 text-muted-foreground">
          La dirección no existe o fue movida. Revisa el enlace o vuelve al inicio.
        </p>
        <Button asChild size="lg" className="mt-8">
          <Link href="/">Volver al inicio</Link>
        </Button>
      </div>
    </main>
  );
}
