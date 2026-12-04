"use client";

import { useEffect, useState } from "react";
import dynamic from "next/dynamic";
import { useRouter, useSearchParams } from "next/navigation";
import { Building2, MapPin, MousePointerClick, Tag, Users } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { AlertaError } from "@/components/comun/AlertaError";
import { EstadoVacio } from "@/components/comun/EstadoVacio";
import { SelectorEspacio } from "@/components/calendario/SelectorEspacio";
import { DetalleReservaDialog } from "@/components/calendario/DetalleReservaDialog";
import { useAuth } from "@/context/AuthContext";
import { useCarga } from "@/hooks/useCarga";
import { listarEspacios, obtenerEspacio } from "@/lib/espacios";

// FullCalendar usa el DOM del navegador, así que solo se carga en el cliente.
const CalendarioReservas = dynamic(() => import("@/components/calendario/CalendarioReservas"), {
  ssr: false,
  loading: () => <Skeleton className="h-[640px] w-full rounded-xl" aria-label="Cargando calendario" />,
});

function Leyenda({ conMisReservas }) {
  return (
    <ul className="flex flex-wrap gap-x-5 gap-y-2 text-xs text-muted-foreground" aria-label="Leyenda de colores">
      <li className="flex items-center gap-1.5">
        <span className="size-3 rounded-sm border border-primary/40 bg-primary-softer" aria-hidden="true" />
        Ocupado
      </li>
      {conMisReservas && (
        <li className="flex items-center gap-1.5">
          <span className="size-3 rounded-sm bg-primary" aria-hidden="true" />
          Mi reserva
        </li>
      )}
      <li className="flex items-center gap-1.5">
        <span className="h-0.5 w-3 bg-red-600" aria-hidden="true" />
        Hora actual
      </li>
    </ul>
  );
}

export function VistaCalendario() {
  const router = useRouter();
  const params = useSearchParams();
  const { usuario } = useAuth();
  const esEstudiante = usuario?.rol?.nombre === "ESTUDIANTE";
  const espacioId = params.get("espacioId") ?? "";
  const [reservaAbierta, setReservaAbierta] = useState(null);

  // Sin espacio en la URL se elige el primero de la lista.
  const primero = useCarga(espacioId ? null : "primer-espacio", (signal) => listarEspacios({ limit: 1, signal }));
  const primerId = primero.datos?.data[0]?.id;
  useEffect(() => {
    if (!espacioId && primerId) router.replace(`/calendario?espacioId=${primerId}`, { scroll: false });
  }, [espacioId, primerId, router]);

  const detalle = useCarga(espacioId ? `espacio|${espacioId}` : null, (signal) => obtenerEspacio(espacioId, { signal }));
  const espacio = detalle.datos && String(detalle.datos.id) === espacioId ? detalle.datos : null;

  function cambiarEspacio(id) {
    router.replace(`/calendario?espacioId=${id}`, { scroll: false });
  }

  function reservar({ fecha, horaInicio }) {
    const query = new URLSearchParams({ espacioId, fecha, horaInicio });
    router.push(`/estudiante/reservas/nueva?${query}`);
  }

  const sinEspacios = !espacioId && primero.datos && primero.datos.data.length === 0;

  return (
    <div className="space-y-6">
      <Card className="animate-fade-in">
        <CardContent className="space-y-4">
          <SelectorEspacio valor={espacioId} espacioActual={espacio} onCambiar={cambiarEspacio} />
          {espacio && (
            <ul className="flex flex-wrap gap-x-4 gap-y-1 text-sm text-muted-foreground">
              <li className="flex items-center gap-1.5">
                <Building2 className="size-3.5" aria-hidden="true" />
                <span className="font-medium text-foreground">{espacio.nombre}</span>
              </li>
              <li className="flex items-center gap-1.5">
                <Tag className="size-3.5" aria-hidden="true" />
                {espacio.categoria?.nombre}
              </li>
              <li className="flex items-center gap-1.5">
                <Users className="size-3.5" aria-hidden="true" />
                {espacio.capacidad} personas
              </li>
              <li className="flex items-center gap-1.5">
                <MapPin className="size-3.5" aria-hidden="true" />
                {espacio.ubicacion}
              </li>
            </ul>
          )}
          {detalle.error && <AlertaError mensaje={`No se pudo cargar el espacio: ${detalle.error.message}`} />}
          {espacio && !espacio.activo && (
            <AlertaError mensaje="Este espacio está desactivado: puedes ver su calendario, pero no admite reservas nuevas." />
          )}
          {primero.error && <AlertaError mensaje={primero.error.message} status={primero.error.status} />}
        </CardContent>
      </Card>

      {sinEspacios ? (
        <EstadoVacio titulo="No hay espacios activos" texto="Cuando el administrador registre espacios, podrás ver su calendario aquí." />
      ) : (
        <Card className="animate-fade-in">
          <CardContent className="space-y-4">
            <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
              <Leyenda conMisReservas={esEstudiante} />
              {esEstudiante && espacio?.activo && (
                <p className="flex items-center gap-1.5 text-xs text-primary-strong">
                  <MousePointerClick className="size-3.5" aria-hidden="true" />
                  En Semana o Día, toca un horario libre para reservarlo.
                </p>
              )}
            </div>
            {espacioId ? (
              <CalendarioReservas
                key={espacioId}
                espacioId={espacioId}
                permiteReservar={esEstudiante && Boolean(espacio?.activo)}
                onReservar={reservar}
                onVerReserva={setReservaAbierta}
              />
            ) : (
              <Skeleton className="h-[640px] w-full rounded-xl" aria-label="Cargando calendario" />
            )}
          </CardContent>
        </Card>
      )}

      <DetalleReservaDialog
        reserva={reservaAbierta}
        espacioNombre={espacio?.nombre}
        onCerrar={() => setReservaAbierta(null)}
      />
    </div>
  );
}
