"use client";

// Se carga solo en el navegador (dynamic import con ssr: false desde VistaCalendario).
import { useCallback, useRef, useState } from "react";
import FullCalendar from "@fullcalendar/react";
import dayGridPlugin from "@fullcalendar/daygrid";
import timeGridPlugin from "@fullcalendar/timegrid";
import interactionPlugin from "@fullcalendar/interaction";
import esLocale from "@fullcalendar/core/locales/es";
import { Loader2, RotateCw } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { AlertaError } from "@/components/comun/AlertaError";
import { obtenerCalendario } from "@/lib/espacios";
import { fechaLocalTexto, horaLocalTexto, yaPaso } from "@/lib/fechas";
import { HORA_APERTURA, HORA_CIERRE, INTERVALO_MINUTOS, minutosComoDuracion } from "@/lib/reglasReserva";
import { cn } from "@/lib/utils";

const VISTAS_CON_HORAS = ["timeGridWeek", "timeGridDay"];
const FORMATO_HORA = { hour: "2-digit", minute: "2-digit", hour12: false };

// Reserva del API -> evento de FullCalendar. Las fechas sin zona se leen como hora local.
function aEvento(reserva) {
  return {
    id: String(reserva.id),
    start: `${reserva.fecha}T${reserva.horaInicio}`,
    end: `${reserva.fecha}T${reserva.horaFin}`,
    title: reserva.esMia ? "Mi reserva" : "Ocupado",
    classNames: [reserva.esMia ? "evento-mio" : "evento-ocupado"],
    extendedProps: { reserva },
  };
}

function ContenidoEvento({ evento, vista, horario }) {
  const { solicitante, motivo } = evento.extendedProps.reserva;
  if (vista === "dayGridMonth") {
    return (
      <div className="truncate px-1 text-xs">
        <span className="font-semibold">{horario.split(" - ")[0]}</span> {evento.title}
      </div>
    );
  }
  return (
    <div className="h-full overflow-hidden px-1 py-0.5 text-xs leading-snug">
      <p className="font-semibold">{evento.title}</p>
      <p className="opacity-90">{horario}</p>
      {solicitante && <p className="truncate">{solicitante}</p>}
      {motivo && <p className="truncate italic opacity-90">{motivo}</p>}
    </div>
  );
}

/**
 * Calendario de reservas APROBADAS de un espacio. Pide al API el rango visible cada vez que
 * cambia la vista o se navega. Con `permiteReservar`, un clic en un hueco libre llama a `onReservar`.
 */
export default function CalendarioReservas({ espacioId, permiteReservar, onReservar, onVerReserva }) {
  const calendario = useRef(null);
  const [cargando, setCargando] = useState(false);
  const [error, setError] = useState(null);
  // En celular se empieza en la vista Día (el mes no se lee bien en pantallas angostas).
  const [esMovil] = useState(() => window.matchMedia("(max-width: 639px)").matches);

  const cargarEventos = useCallback(
    (info, exito, fallo) => {
      const ultimoDia = new Date(info.end);
      ultimoDia.setDate(ultimoDia.getDate() - 1); // `end` es exclusivo
      setError(null);
      obtenerCalendario(espacioId, fechaLocalTexto(info.start), fechaLocalTexto(ultimoDia))
        .then((respuesta) => exito(respuesta.reservas.map(aEvento)))
        .catch((e) => {
          setError(e);
          fallo(e);
        });
    },
    [espacioId],
  );

  function alHacerClicEnFecha(info) {
    // En la vista Mes, un clic en un día abre ese día con sus horas.
    if (info.view.type === "dayGridMonth") {
      info.view.calendar.changeView("timeGridDay", info.date);
      return;
    }
    if (!permiteReservar || !VISTAS_CON_HORAS.includes(info.view.type)) return;
    const fecha = fechaLocalTexto(info.date);
    const horaInicio = horaLocalTexto(info.date);
    if (yaPaso(fecha, horaInicio)) {
      toast.info("Ese horario ya pasó", { description: "Elige un horario libre a partir de ahora." });
      return;
    }
    onReservar({ fecha, horaInicio });
  }

  return (
    <div className={cn("calendario-campus relative", permiteReservar && "permite-reservar")}>
      {cargando && (
        <div
          role="status"
          className="absolute top-12 right-2 z-10 flex animate-fade-in items-center gap-1.5 rounded-full border bg-card/95 px-3 py-1 text-xs text-muted-foreground shadow-sm sm:top-0 sm:left-1/2 sm:right-auto sm:-translate-x-1/2 sm:-translate-y-9"
        >
          <Loader2 className="size-3.5 animate-spin" aria-hidden="true" />
          Actualizando…
        </div>
      )}

      {error && (
        <div className="mb-4 space-y-2">
          <AlertaError mensaje={error.message} status={error.status} />
          <Button variant="outline" size="sm" onClick={() => calendario.current?.getApi().refetchEvents()}>
            <RotateCw aria-hidden="true" />
            Reintentar
          </Button>
        </div>
      )}

      <FullCalendar
        ref={calendario}
        plugins={[dayGridPlugin, timeGridPlugin, interactionPlugin]}
        locale={esLocale}
        firstDay={1}
        initialView={esMovil ? "timeGridDay" : "timeGridWeek"}
        headerToolbar={
          esMovil
            ? { left: "prev,next", center: "title", right: "today" }
            : { left: "prev,next today", center: "title", right: "dayGridMonth,timeGridWeek,timeGridDay" }
        }
        footerToolbar={esMovil ? { center: "timeGridDay,timeGridWeek,dayGridMonth" } : false}
        buttonText={{ today: "Hoy", month: "Mes", week: "Semana", day: "Día" }}
        buttonHints={{ prev: "Anterior", next: "Siguiente", today: "Ir a hoy" }}
        allDaySlot={false}
        slotMinTime={`${HORA_APERTURA}:00`}
        slotMaxTime={`${HORA_CIERRE}:00`}
        slotDuration={minutosComoDuracion(INTERVALO_MINUTOS)}
        slotLabelInterval="01:00"
        slotLabelFormat={FORMATO_HORA}
        eventTimeFormat={FORMATO_HORA}
        nowIndicator
        height="auto"
        expandRows
        eventDisplay="block"
        dayMaxEvents={3}
        events={cargarEventos}
        loading={setCargando}
        eventContent={(arg) => <ContenidoEvento evento={arg.event} vista={arg.view.type} horario={arg.timeText} />}
        eventClick={(info) => onVerReserva(info.event.extendedProps.reserva)}
        dateClick={alHacerClicEnFecha}
      />
    </div>
  );
}
