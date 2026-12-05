import { CalendarDays, Clock, MapPin, MessageSquareText, User } from "lucide-react";
import { Card, CardAction, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { EstadoBadge } from "@/components/comun/EstadoBadge";
import { EspacioImagen } from "@/components/espacios/EspacioImagen";
import { formatearFechaLarga, formatearHorario } from "@/lib/fechas";

function Dato({ icono: Icono, etiqueta, children }) {
  return (
    <div className="flex items-start gap-2">
      <Icono className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden="true" />
      <div>
        <dt className="sr-only">{etiqueta}</dt>
        <dd>{children}</dd>
      </div>
    </div>
  );
}

/**
 * Tarjeta de una reserva tal como la devuelve el API.
 * `mostrarSolicitante` muestra el estudiante (viene en /reservas/pendientes) y `acciones` los botones.
 * `categoria` (nombre) elige la miniatura del espacio; sin ella se usa la foto genérica.
 */
export function TarjetaReserva({ reserva, categoria, mostrarSolicitante = false, acciones }) {
  const { espacio, usuario, fecha, horaInicio, horaFin, motivo, estado, motivoRechazo } = reserva;

  return (
    <Card className="elevar animate-fade-in gap-4 hover:border-primary-softer">
      <CardHeader>
        <div className="flex items-center gap-4">
          <EspacioImagen categoria={categoria} className="size-14 shrink-0 rounded-xl shadow-sm" sizes="56px" degradado={false} />
          <div className="min-w-0 space-y-1.5">
            <CardTitle className="text-lg leading-snug">{espacio?.nombre}</CardTitle>
            {espacio?.ubicacion && (
              <CardDescription className="flex items-center gap-1.5">
                <MapPin className="size-3.5 shrink-0" aria-hidden="true" />
                <span className="truncate">{espacio.ubicacion}</span>
              </CardDescription>
            )}
          </div>
        </div>
        <CardAction>
          <EstadoBadge estado={estado} />
        </CardAction>
      </CardHeader>

      <CardContent className="space-y-4 text-sm">
        <dl className="grid gap-2 sm:grid-cols-2">
          <Dato icono={CalendarDays} etiqueta="Fecha">
            {formatearFechaLarga(fecha, { mayuscula: true })}
          </Dato>
          <Dato icono={Clock} etiqueta="Horario">
            {formatearHorario(horaInicio, horaFin)}
          </Dato>
          {mostrarSolicitante && usuario && (
            <Dato icono={User} etiqueta="Estudiante">
              <span className="font-medium">{usuario.nombre}</span>
              <span className="block text-muted-foreground">{usuario.correo}</span>
            </Dato>
          )}
        </dl>

        <div className="flex items-start gap-2 rounded-lg bg-muted/60 px-3 py-2.5">
          <MessageSquareText className="mt-0.5 size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
          <p>
            <span className="sr-only">Motivo: </span>
            {motivo}
          </p>
        </div>

        {estado === "RECHAZADA" && motivoRechazo && (
          <div className="rounded-lg border border-red-200 bg-red-50 px-3 py-2.5 text-red-800">
            <p className="font-semibold">Motivo del rechazo</p>
            <p>{motivoRechazo}</p>
          </div>
        )}
      </CardContent>

      {acciones && <CardFooter className="flex-wrap justify-end gap-2 border-t pt-4 [.border-t]:pt-4">{acciones}</CardFooter>}
    </Card>
  );
}
