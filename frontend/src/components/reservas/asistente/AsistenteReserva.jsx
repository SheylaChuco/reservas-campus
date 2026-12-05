"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { ArrowLeft, ArrowRight, Loader2, Send } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { IndicadorPasos } from "@/components/reservas/asistente/IndicadorPasos";
import { PasoEspacio, TODAS } from "@/components/reservas/asistente/PasoEspacio";
import { PasoHorario } from "@/components/reservas/asistente/PasoHorario";
import { PasoConfirmar } from "@/components/reservas/asistente/PasoConfirmar";
import { ExitoReserva } from "@/components/reservas/asistente/ExitoReserva";
import { useCarga } from "@/hooks/useCarga";
import { useCategorias } from "@/hooks/useDatosAdmin";
import { useValorDiferido } from "@/hooks/useValorDiferido";
import { listarEspacios, obtenerCalendario, obtenerEspacio } from "@/lib/espacios";
import { hoyTexto, seCruzan, yaPaso } from "@/lib/fechas";
import { opcionesHoraFin, opcionesHoraInicio, problemaDeHorario } from "@/lib/reglasReserva";
import { crearReserva } from "@/lib/reservas";
import { esquemaReserva } from "@/lib/validaciones/reserva";

const PASOS = ["Elige el espacio", "Elige fecha y hora", "Confirma tu reserva"];
const DESCRIPCIONES = [
  "Solo aparecen los espacios activos del campus.",
  "Mira la ocupación del día y elige un tramo libre.",
  "Revisa los datos y cuéntanos para qué lo necesitas.",
];
const HORAS_INICIO = opcionesHoraInicio();
const VACIO = { espacio: null, fecha: "", horaInicio: "", horaFin: "", motivo: "" };

// Valores que llegan en la URL desde el calendario (?espacioId=&fecha=&horaInicio=). Lo inválido se ignora.
function leerParametros(params) {
  const espacioId = params.get("espacioId") ?? "";
  const fecha = params.get("fecha") ?? "";
  const horaInicio = params.get("horaInicio") ?? "";
  return {
    espacioId: /^\d+$/.test(espacioId) ? espacioId : "",
    fecha: /^\d{4}-\d{2}-\d{2}$/.test(fecha) ? fecha : "",
    horaInicio: HORAS_INICIO.includes(horaInicio) ? horaInicio : "",
  };
}

/** Nueva reserva en 3 pasos: espacio, fecha y hora, confirmación. El estado se conserva al volver atrás. */
export function AsistenteReserva() {
  const router = useRouter();
  const params = useSearchParams();
  const [inicial] = useState(() => leerParametros(params));
  const [paso, setPaso] = useState(1);
  const [datos, setDatos] = useState({ ...VACIO, fecha: inicial.fecha, horaInicio: inicial.horaInicio });
  const [busqueda, setBusqueda] = useState("");
  const [categoriaId, setCategoriaId] = useState(TODAS);
  const [hoy, setHoy] = useState("");
  const [errorMotivo, setErrorMotivo] = useState("");
  const [errorApi, setErrorApi] = useState(null);
  const [enviando, setEnviando] = useState(false);
  const [creada, setCreada] = useState(null);
  const tituloPaso = useRef(null);
  const primerRender = useRef(true);

  // "Hoy" se calcula en el navegador (hora de Lima), no al compilar la página.
  useEffect(() => setHoy(hoyTexto()), []);

  const { espacio, fecha, horaInicio, horaFin, motivo } = datos;

  // --- Paso 1: espacios activos filtrados por el API ---
  const categorias = useCategorias();
  const texto = useValorDiferido(busqueda.trim());
  const espacios = useCarga(`${categoriaId}|${texto}`, (signal) =>
    listarEspacios({ q: texto, categoriaId: categoriaId === TODAS ? undefined : categoriaId, signal }),
  );

  // Espacio que vino en la URL (desde el calendario): si está activo, se elige y se pasa al paso 2.
  const precargado = useCarga(inicial.espacioId ? `precargado|${inicial.espacioId}` : null, (signal) =>
    obtenerEspacio(inicial.espacioId, { signal }),
  );
  useEffect(() => {
    if (!precargado.datos?.activo) return;
    setDatos((d) => (d.espacio ? d : { ...d, espacio: precargado.datos }));
    if (inicial.fecha) setPaso((p) => (p === 1 ? 2 : p));
  }, [precargado.datos, inicial.fecha]);

  // --- Paso 2: ocupación del día (reservas APROBADAS) con GET /espacios/:id/calendario ---
  const fechaValida = /^\d{4}-\d{2}-\d{2}$/.test(fecha) && Boolean(hoy) && fecha >= hoy;
  const claveDia = espacio && fechaValida ? `${espacio.id}|${fecha}` : null;
  const ocupacion = useCarga(claveDia, (signal) => obtenerCalendario(espacio.id, fecha, fecha, { signal }));
  const ocupadas = ocupacion.vigente ? ocupacion.datos.reservas : null;

  const problema =
    problemaDeHorario(horaInicio, horaFin) ??
    (fecha && fecha === hoy && horaInicio && yaPaso(fecha, horaInicio) ? "Esa hora de inicio ya pasó; elige una posterior." : null);
  const cruces =
    ocupadas && horaInicio && horaFin && horaFin > horaInicio
      ? ocupadas.filter((o) => seCruzan({ horaInicio, horaFin }, o))
      : [];

  const puedeSeguir =
    paso === 1
      ? Boolean(espacio)
      : paso === 2
        ? fechaValida && Boolean(horaInicio && horaFin) && !problema && Boolean(ocupadas) && cruces.length === 0
        : true;

  // Al cambiar de paso: arriba de la página y el foco en el título del paso (lectores de pantalla).
  useEffect(() => {
    if (primerRender.current) {
      primerRender.current = false;
      return;
    }
    const reducir = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    window.scrollTo({ top: 0, behavior: reducir ? "auto" : "smooth" });
    tituloPaso.current?.focus({ preventScroll: true });
  }, [paso, creada]);

  function cambiar(campo, valor) {
    setErrorApi(null);
    setDatos((d) => {
      const nuevo = { ...d, [campo]: valor };
      // Si la hora de fin elegida queda fuera del rango permitido para el nuevo inicio, se limpia.
      if (campo === "horaInicio" && d.horaFin && !opcionesHoraFin(valor).includes(d.horaFin)) nuevo.horaFin = "";
      return nuevo;
    });
  }

  function elegirEspacio(e) {
    setDatos((d) => ({ ...d, espacio: e }));
  }

  async function solicitar() {
    const valores = { espacioId: String(espacio.id), fecha, horaInicio, horaFin, motivo };
    const validacion = esquemaReserva.safeParse(valores);
    if (!validacion.success) {
      const primero = validacion.error.issues[0];
      if (primero.path[0] === "motivo") {
        setErrorMotivo(primero.message);
      } else {
        toast.error(primero.message);
        setPaso(2);
      }
      return;
    }

    setErrorMotivo("");
    setErrorApi(null);
    setEnviando(true);
    try {
      await crearReserva(valores);
      toast.success("Solicitud enviada", { description: "Quedó pendiente de aprobación del encargado." });
      setCreada({ espacio, fecha, horaInicio, horaFin });
    } catch (error) {
      toast.error(error.status === 409 ? "Ese horario ya no está disponible" : "No se pudo enviar la solicitud", {
        description: error.message,
      });
      if (error.status === 409) {
        // Otra reserva se aprobó en ese tramo: se vuelve al paso 2 con la ocupación actualizada.
        ocupacion.recargar();
        setPaso(2);
      } else {
        setErrorApi({ mensaje: error.message, status: error.status });
      }
    } finally {
      setEnviando(false);
    }
  }

  function otraReserva() {
    setDatos(VACIO);
    setCreada(null);
    setErrorApi(null);
    setPaso(1);
    router.replace("/estudiante/reservas/nueva", { scroll: false });
  }

  if (creada) {
    return (
      <div ref={tituloPaso} tabIndex={-1} className="outline-none">
        <ExitoReserva reserva={creada} onOtra={otraReserva} />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-5xl">
      <IndicadorPasos pasos={PASOS} actual={paso} />

      <Card className="gap-0 py-0">
        <CardContent className="p-5 sm:p-8">
          <div key={paso} className="animate-entrada">
            <header className="mb-6">
              <p className="text-sm font-semibold text-primary-strong">Paso {paso} de 3</p>
              <h2 ref={tituloPaso} tabIndex={-1} className="mt-1 text-xl font-bold tracking-tight outline-none sm:text-2xl">
                {PASOS[paso - 1]}
              </h2>
              <p className="mt-1 text-sm text-muted-foreground">{DESCRIPCIONES[paso - 1]}</p>
            </header>

            {paso === 1 && (
              <PasoEspacio
                espacios={espacios}
                categorias={categorias}
                busqueda={busqueda}
                onBusqueda={setBusqueda}
                categoriaId={categoriaId}
                onCategoria={setCategoriaId}
                seleccionado={espacio}
                onElegir={elegirEspacio}
              />
            )}
            {paso === 2 && (
              <PasoHorario
                hoy={hoy}
                fecha={fecha}
                horaInicio={horaInicio}
                horaFin={horaFin}
                onCambiar={cambiar}
                ocupacion={ocupacion}
                ocupadas={ocupadas}
                problema={problema}
                cruces={cruces}
              />
            )}
            {paso === 3 && (
              <PasoConfirmar
                reserva={{ espacio, fecha, horaInicio, horaFin }}
                motivo={motivo}
                onMotivo={(v) => {
                  cambiar("motivo", v);
                  if (errorMotivo && v.trim()) setErrorMotivo("");
                }}
                errorMotivo={errorMotivo}
                errorApi={errorApi}
              />
            )}
          </div>
        </CardContent>

        {/* Navegación: fija abajo en celular para tenerla siempre a mano */}
        <div className="sticky bottom-0 z-10 flex items-center justify-between gap-3 rounded-b-2xl border-t border-[var(--border-suave)] bg-card/95 px-5 py-4 backdrop-blur sm:px-8">
          <Button variant="outline" size="lg" onClick={() => setPaso((p) => p - 1)} disabled={paso === 1 || enviando}>
            <ArrowLeft aria-hidden="true" />
            Atrás
          </Button>
          {paso < 3 ? (
            <Button size="lg" onClick={() => setPaso((p) => p + 1)} disabled={!puedeSeguir}>
              Siguiente
              <ArrowRight aria-hidden="true" />
            </Button>
          ) : (
            <Button size="lg" onClick={solicitar} disabled={enviando}>
              {enviando ? <Loader2 className="animate-spin" aria-hidden="true" /> : <Send aria-hidden="true" />}
              {enviando ? "Enviando..." : "Solicitar reserva"}
            </Button>
          )}
        </div>
      </Card>
    </div>
  );
}
