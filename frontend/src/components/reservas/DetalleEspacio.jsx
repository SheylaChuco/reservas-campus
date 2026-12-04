import { Building2, MapPin, Tag, Users } from "lucide-react";

/** Resumen del espacio elegido: nombre, categoría, capacidad, ubicación y descripción. */
export function DetalleEspacio({ espacio }) {
  return (
    <div className="animate-fade-in rounded-xl border border-primary-softer bg-primary-soft/60 p-4">
      <div className="flex items-start gap-3">
        <span className="grid size-10 shrink-0 place-items-center rounded-lg bg-primary text-primary-foreground">
          <Building2 className="size-5" aria-hidden="true" />
        </span>
        <div className="min-w-0 space-y-2">
          <p className="font-semibold">{espacio.nombre}</p>
          <ul className="flex flex-wrap gap-x-4 gap-y-1 text-sm text-muted-foreground">
            <li className="flex items-center gap-1.5">
              <Tag className="size-3.5" aria-hidden="true" />
              {espacio.categoria?.nombre}
            </li>
            <li className="flex items-center gap-1.5">
              <Users className="size-3.5" aria-hidden="true" />
              Capacidad: {espacio.capacidad} {espacio.capacidad === 1 ? "persona" : "personas"}
            </li>
            <li className="flex items-center gap-1.5">
              <MapPin className="size-3.5" aria-hidden="true" />
              {espacio.ubicacion}
            </li>
          </ul>
          {espacio.descripcion && <p className="text-sm">{espacio.descripcion}</p>}
        </div>
      </div>
    </div>
  );
}
