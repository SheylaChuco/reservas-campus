"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { CalendarPlus, CalendarSearch, X } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ConfirmarDialog } from "@/components/comun/ConfirmarDialog";
import { ErrorCarga } from "@/components/comun/ErrorCarga";
import { EstadoVacio } from "@/components/comun/EstadoVacio";
import { ListaSkeleton } from "@/components/comun/ListaSkeleton";
import { Paginacion } from "@/components/comun/Paginacion";
import { TarjetaReserva } from "@/components/reservas/TarjetaReserva";
import { useCarga } from "@/hooks/useCarga";
import { useCategoriasDeEspacios } from "@/hooks/useCategoriasDeEspacios";
import { ESTADOS_RESERVA } from "@/lib/estados";
import { formatearFechaLarga, formatearHorario, yaPaso } from "@/lib/fechas";
import { cancelarReserva, listarMisReservas } from "@/lib/reservas";

const TODAS = "TODAS";
const PESTANAS = [
  { valor: TODAS, etiqueta: "Todas" },
  ...Object.entries(ESTADOS_RESERVA).map(([valor, { plural }]) => ({ valor, etiqueta: plural })),
];
const POR_PAGINA = 10;

function textoVacio(estado) {
  if (estado === TODAS) return "Aún no tienes reservas";
  return `No tienes reservas ${ESTADOS_RESERVA[estado].plural.toLowerCase()}`;
}

export function MisReservas() {
  const [estado, setEstado] = useState(TODAS);
  const [page, setPage] = useState(1);
  const categoriaDe = useCategoriasDeEspacios();

  const { datos, cargando, vigente, error, recargar } = useCarga(`${estado}|${page}`, (signal) =>
    listarMisReservas({ estado: estado === TODAS ? undefined : estado, page, limit: POR_PAGINA, signal }),
  );

  // Si al cancelar se vacía la última página, retrocede una.
  useEffect(() => {
    if (datos && datos.data.length === 0 && page > 1) setPage((p) => p - 1);
  }, [datos, page]);

  function cambiarPestana(valor) {
    setEstado(valor);
    setPage(1);
  }

  async function cancelar(reserva) {
    await cancelarReserva(reserva.id);
    toast.success("Reserva cancelada", {
      description: `${reserva.espacio.nombre}, ${formatearFechaLarga(reserva.fecha)}. Ese horario quedó libre.`,
    });
    recargar();
  }

  function contenido() {
    if (error && !vigente) return <ErrorCarga error={error} onReintentar={recargar} />;
    // Al cambiar de pestaña o página se muestran skeletons; al recargar tras cancelar, la lista sigue visible.
    if (!vigente) return <ListaSkeleton />;
    if (datos.data.length === 0) {
      return (
        <EstadoVacio
          icono={CalendarSearch}
          titulo={textoVacio(estado)}
          texto="Busca un espacio libre y envía tu solicitud; el encargado del espacio la revisará."
        >
          <Button asChild>
            <Link href="/estudiante/reservas/nueva">
              <CalendarPlus aria-hidden="true" />
              Hacer una reserva
            </Link>
          </Button>
        </EstadoVacio>
      );
    }

    return (
      <div className="space-y-4">
        {error && <ErrorCarga error={error} onReintentar={recargar} />}
        <ul className="space-y-4">
          {datos.data.map((reserva) => {
            const cancelable = reserva.estado === "APROBADA" && !yaPaso(reserva.fecha, reserva.horaInicio);
            return (
              <li key={reserva.id}>
                <TarjetaReserva
                  reserva={reserva}
                  categoria={categoriaDe.get(reserva.espacio.id)}
                  acciones={
                    cancelable && (
                      <ConfirmarDialog
                        trigger={
                          <Button variant="outline" className="text-red-700 hover:bg-red-50 hover:text-red-800">
                            <X aria-hidden="true" />
                            Cancelar
                          </Button>
                        }
                        titulo="¿Cancelar esta reserva?"
                        descripcion={`${reserva.espacio.nombre}, ${formatearFechaLarga(reserva.fecha)} de ${formatearHorario(reserva.horaInicio, reserva.horaFin)}. El horario quedará libre para otras personas y no podrás deshacerlo.`}
                        textoConfirmar="Sí, cancelar"
                        variante="destructive"
                        onConfirmar={() => cancelar(reserva)}
                      />
                    )
                  }
                />
              </li>
            );
          })}
        </ul>
        <Paginacion page={datos.page} totalPages={datos.totalPages} onCambiar={setPage} deshabilitado={cargando} />
      </div>
    );
  }

  return (
    <Tabs value={estado} onValueChange={cambiarPestana} className="gap-4">
      <div className="-mx-1 overflow-x-auto px-1 pb-1">
        <TabsList aria-label="Filtrar por estado">
          {PESTANAS.map((p) => (
            <TabsTrigger key={p.valor} value={p.valor} className="px-3">
              {p.etiqueta}
            </TabsTrigger>
          ))}
        </TabsList>
      </div>
      {PESTANAS.map((p) => (
        <TabsContent key={p.valor} value={p.valor} className="focus-visible:outline-none">
          {p.valor === estado && contenido()}
        </TabsContent>
      ))}
    </Tabs>
  );
}
