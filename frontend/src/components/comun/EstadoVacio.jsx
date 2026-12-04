import { Inbox } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";

/** Mensaje amable cuando una lista no tiene datos. `children` sirve para un botón de acción. */
export function EstadoVacio({ icono: Icono = Inbox, titulo, texto, children }) {
  return (
    <Card className="animate-fade-in border-dashed shadow-none">
      <CardContent className="flex flex-col items-center gap-3 py-12 text-center">
        <span className="relative grid size-16 place-items-center">
          <span className="absolute inset-0 rounded-full bg-primary-soft" aria-hidden="true" />
          <span className="absolute inset-2 rounded-full bg-primary-softer" aria-hidden="true" />
          <Icono className="relative size-7 text-primary-strong" aria-hidden="true" />
        </span>
        <p className="text-lg font-semibold">{titulo}</p>
        {texto && <p className="max-w-sm text-sm text-muted-foreground">{texto}</p>}
        {children && <div className="mt-2">{children}</div>}
      </CardContent>
    </Card>
  );
}
