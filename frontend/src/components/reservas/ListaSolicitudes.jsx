"use client";

import { useEffect, useState } from "react";
import { Check, Inbox } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { ConfirmarDialog } from "@/components/comun/ConfirmarDialog";
import { ErrorCarga } from "@/components/comun/ErrorCarga";
import { EstadoVacio } from "@/components/comun/EstadoVacio";
import { ListaSkeleton } from "@/components/comun/ListaSkeleton";
import { Paginacion } from "@/components/comun/Paginacion";
import { TarjetaReserva } from "@/components/reservas/TarjetaReserva";
import { RechazarDialog } from "@/components/reservas/RechazarDialog";
import { useCarga } from "@/hooks/useCarga";
import { useCategoriasDeEspacios } from "@/hooks/useCategoriasDeEspacios";
import { formatearFechaLarga, formatearHorario } from "@/lib/fechas";
import { aprobarReserva, listarPendientes, rechazarReserva } from "@/lib/reservas";

const POR_PAGINA = 10;

function describir(reserva) {
  return `${reserva.usuario?.nombre} · ${reserva.espacio.nombre}, ${formatearFechaLarga(reserva.fecha)} de ${formatearHorario(reserva.horaInicio, reserva.horaFin)}.`;
}

/**
 * Reservas pendientes (GET /reservas/pendientes). El encargado ve las de sus espacios y puede
 * aprobarlas o rechazarlas; con `soloLectura` (ADMIN) se muestran sin botones.
 */
export function ListaSolicitudes({ soloLectura = false }) {
  const [page, setPage] = useState(1);
  const categoriaDe = useCategoriasDeEspacios();
  const { datos, cargando, vigente, error, recargar } = useCarga(String(page), (signal) =>
    listarPendientes({ page, limit: POR_PAGINA, signal }),
  );

  // Si al responder la última solicitud de una página esta queda vacía, retrocede una.
  useEffect(() => {
    if (datos && datos.data.length === 0 && page > 1) setPage((p) => p - 1);
  }, [datos, page]);

  async function aprobar(reserva) {
    try {
      await aprobarReserva(reserva.id);
    } catch (error) {
      // 409: se cruza con otra ya aprobada (o ya no está pendiente). Se actualiza la lista por si cambió.
      if (error.status === 409) recargar();
      throw error;
    }
    toast.success("Reserva aprobada", { description: `Se avisó a ${reserva.usuario?.nombre}.` });
    recargar();
  }

  async function rechazar(reserva, motivoRechazo) {
    await rechazarReserva(reserva.id, motivoRechazo);
    toast.success("Reserva rechazada", { description: `Se avisó a ${reserva.usuario?.nombre} con el motivo.` });
    recargar();
  }

  if (error && !vigente) return <ErrorCarga error={error} onReintentar={recargar} />;
  if (!datos) return <ListaSkeleton />;
  if (datos.data.length === 0) {
    return (
      <EstadoVacio
        icono={Inbox}
        titulo="No hay solicitudes pendientes"
        texto={
          soloLectura
            ? "Cuando un estudiante pida un espacio, su solicitud aparecerá aquí."
            : "Cuando un estudiante pida uno de tus espacios, la solicitud aparecerá aquí."
        }
      />
    );
  }

  return (
    <div className="space-y-4">
      {error && <ErrorCarga error={error} onReintentar={recargar} />}
      <p className="text-sm text-muted-foreground" aria-live="polite">
        {datos.total === 1 ? "1 solicitud pendiente" : `${datos.total} solicitudes pendientes`}
      </p>
      {!vigente ? (
        <ListaSkeleton />
      ) : (
        <ul className="space-y-4">
          {datos.data.map((reserva) => (
            <li key={reserva.id}>
              <TarjetaReserva
                reserva={reserva}
                categoria={categoriaDe.get(reserva.espacio.id)}
                mostrarSolicitante
                acciones={
                  !soloLectura && (
                    <>
                      <RechazarDialog descripcion={describir(reserva)} onRechazar={(motivo) => rechazar(reserva, motivo)} />
                      <ConfirmarDialog
                        trigger={
                          <Button>
                            <Check aria-hidden="true" />
                            Aprobar
                          </Button>
                        }
                        titulo="¿Aprobar esta solicitud?"
                        descripcion={`${describir(reserva)} El horario quedará ocupado y se avisará al estudiante.`}
                        textoConfirmar="Sí, aprobar"
                        onConfirmar={() => aprobar(reserva)}
                      />
                    </>
                  )
                }
              />
            </li>
          ))}
        </ul>
      )}
      <Paginacion page={datos.page} totalPages={datos.totalPages} onCambiar={setPage} deshabilitado={cargando} />
    </div>
  );
}
