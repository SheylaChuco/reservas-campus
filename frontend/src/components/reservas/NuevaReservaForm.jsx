"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Clock, Loader2, Send, TriangleAlert } from "lucide-react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Skeleton } from "@/components/ui/skeleton";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Form, FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { AlertaError } from "@/components/comun/AlertaError";
import { ErrorCarga } from "@/components/comun/ErrorCarga";
import { FiltrosEspacio, TODAS } from "@/components/reservas/FiltrosEspacio";
import { DetalleEspacio } from "@/components/reservas/DetalleEspacio";
import { DisponibilidadDia } from "@/components/reservas/DisponibilidadDia";
import { useCarga } from "@/hooks/useCarga";
import { useValorDiferido } from "@/hooks/useValorDiferido";
import { listarEspacios, obtenerDisponibilidad, obtenerEspacio } from "@/lib/espacios";
import { crearReserva } from "@/lib/reservas";
import { formatearFechaLarga, formatearHorario, hoyTexto, seCruzan } from "@/lib/fechas";
import {
  INTERVALO_MINUTOS,
  TEXTO_AYUDA_HORARIO,
  duracionMinutos,
  formatearDuracion,
  opcionesHoraFin,
  opcionesHoraInicio,
} from "@/lib/reglasReserva";
import { esquemaReserva } from "@/lib/validaciones/reserva";

const HORAS_INICIO = opcionesHoraInicio(); // 07:00 ... 21:30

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

function Paso({ numero, titulo, descripcion, children }) {
  return (
    <Card className="animate-fade-in">
      <CardHeader>
        <CardTitle className="flex items-center gap-3 text-lg">
          <span className="grid size-7 place-items-center rounded-full bg-primary-softer text-sm font-bold text-primary-strong">
            {numero}
          </span>
          {titulo}
        </CardTitle>
        {descripcion && <CardDescription>{descripcion}</CardDescription>}
      </CardHeader>
      <CardContent className="space-y-5">{children}</CardContent>
    </Card>
  );
}

export function NuevaReservaForm() {
  const router = useRouter();
  const params = useSearchParams();
  const [inicial] = useState(() => leerParametros(params));
  const [errorApi, setErrorApi] = useState(null);
  const [hoy, setHoy] = useState("");
  const [busqueda, setBusqueda] = useState("");
  const [categoriaId, setCategoriaId] = useState(TODAS);
  const [espacio, setEspacio] = useState(null);

  // La fecha de hoy se calcula en el navegador (en hora de Lima), no al compilar la página.
  useEffect(() => setHoy(hoyTexto()), []);

  const form = useForm({
    resolver: zodResolver(esquemaReserva),
    defaultValues: { ...inicial, horaFin: "", motivo: "" },
  });
  const [espacioId, fecha, horaInicio, horaFin] = useWatch({
    control: form.control,
    name: ["espacioId", "fecha", "horaInicio", "horaFin"],
  });

  // Si el espacio vino en la URL, se piden sus datos para mostrar su tarjeta.
  const precargado = useCarga(inicial.espacioId ? `precargado|${inicial.espacioId}` : null, (signal) =>
    obtenerEspacio(inicial.espacioId, { signal }),
  );
  const { setValue, getValues } = form;
  useEffect(() => {
    if (getValues("espacioId") !== inicial.espacioId) return; // el usuario ya eligió otro
    if (precargado.datos?.activo) setEspacio(precargado.datos);
    else if (precargado.datos || precargado.error) setValue("espacioId", ""); // desactivado o inexistente
  }, [precargado.datos, precargado.error, inicial.espacioId, getValues, setValue]);

  // --- Espacios (solo activos; el API los filtra por categoría y nombre) ---
  const textoBuscado = useValorDiferido(busqueda.trim());
  const espacios = useCarga(`${categoriaId}|${textoBuscado}`, (signal) =>
    listarEspacios({ categoriaId: categoriaId === TODAS ? undefined : categoriaId, q: textoBuscado, signal }),
  );
  const listaEspacios = useMemo(() => {
    const lista = espacios.datos?.data ?? [];
    // Si el espacio elegido no entra en el filtro actual, se mantiene en la lista para no perderlo.
    return espacio && !lista.some((e) => e.id === espacio.id) ? [espacio, ...lista] : lista;
  }, [espacios.datos, espacio]);

  // La hora de fin depende de la de inicio: si la elegida queda fuera del nuevo rango, se limpia.
  const horasFin = useMemo(() => opcionesHoraFin(horaInicio), [horaInicio]);
  function cambiarInicio(valor, onChange) {
    onChange(valor);
    const finActual = form.getValues("horaFin");
    if (finActual && !opcionesHoraFin(valor).includes(finActual)) form.setValue("horaFin", "");
  }
  const duracion = horasFin.includes(horaFin) ? duracionMinutos(horaInicio, horaFin) : 0;

  function elegirEspacio(valor, onChange) {
    onChange(valor);
    setEspacio(listaEspacios.find((e) => String(e.id) === valor) ?? null);
  }

  // --- Disponibilidad del día elegido ---
  const fechaValida = /^\d{4}-\d{2}-\d{2}$/.test(fecha) && (!hoy || fecha >= hoy);
  const disponibilidad = useCarga(espacioId && fechaValida ? `${espacioId}|${fecha}` : null, (signal) =>
    obtenerDisponibilidad(espacioId, fecha, { signal }),
  );
  // Solo se usan los datos si corresponden al espacio y la fecha elegidos ahora.
  const datosDia = disponibilidad.datos;
  const ocupado =
    datosDia && datosDia.fecha === fecha && String(datosDia.espacioId) === espacioId ? datosDia.ocupado : null;
  const cruces =
    ocupado && horaInicio && horaFin && horaFin > horaInicio
      ? ocupado.filter((franja) => seCruzan({ horaInicio, horaFin }, franja))
      : [];

  async function onSubmit(valores) {
    setErrorApi(null);
    try {
      await crearReserva(valores);
      toast.success("Reserva enviada", {
        description: "Quedó pendiente de aprobación. El encargado del espacio la revisará y te llegará una notificación.",
      });
      router.push("/estudiante/reservas");
    } catch (error) {
      setErrorApi({ mensaje: error.message, status: error.status });
      // 409: otra reserva se aprobó en ese horario; se actualizan las franjas ocupadas.
      if (error.status === 409) disponibilidad.recargar();
    }
  }

  const enviando = form.formState.isSubmitting;

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} noValidate className="max-w-3xl space-y-6">
        <Paso numero={1} titulo="Elige el espacio" descripcion="Solo aparecen los espacios activos del campus.">
          <FiltrosEspacio
            busqueda={busqueda}
            onBusqueda={setBusqueda}
            categoriaId={categoriaId}
            onCategoria={setCategoriaId}
          />

          {espacios.error && !espacios.datos ? (
            <ErrorCarga error={espacios.error} onReintentar={espacios.recargar} />
          ) : (
            <FormField
              control={form.control}
              name="espacioId"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Espacio</FormLabel>
                  {!espacios.datos ? (
                    <Skeleton className="h-9 w-full" />
                  ) : (
                    <Select value={field.value} onValueChange={(valor) => elegirEspacio(valor, field.onChange)}>
                      <FormControl>
                        <SelectTrigger className="w-full" onBlur={field.onBlur} aria-busy={espacios.cargando}>
                          <SelectValue placeholder="Selecciona un espacio" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {listaEspacios.length === 0 ? (
                          <p className="px-2 py-3 text-center text-sm text-muted-foreground">
                            No hay espacios que coincidan con la búsqueda.
                          </p>
                        ) : (
                          listaEspacios.map((e) => (
                            <SelectItem key={e.id} value={String(e.id)}>
                              {e.nombre}
                              <span className="text-muted-foreground">· {e.categoria?.nombre}</span>
                            </SelectItem>
                          ))
                        )}
                      </SelectContent>
                    </Select>
                  )}
                  {espacios.datos && espacios.datos.total > espacios.datos.data.length && (
                    <FormDescription>
                      Se muestran {espacios.datos.data.length} de {espacios.datos.total} espacios. Usa la búsqueda para
                      encontrar otro.
                    </FormDescription>
                  )}
                  <FormMessage />
                </FormItem>
              )}
            />
          )}

          {espacio && <DetalleEspacio espacio={espacio} />}
        </Paso>

        <Paso
          numero={2}
          titulo="Fecha y horario"
          descripcion={`Elige el día y el horario. Las horas van en bloques de ${formatearDuracion(INTERVALO_MINUTOS)}.`}
        >
          <div className="grid gap-4 sm:grid-cols-3">
            <FormField
              control={form.control}
              name="fecha"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Fecha</FormLabel>
                  <FormControl>
                    <Input type="date" min={hoy || undefined} {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="horaInicio"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Hora de inicio</FormLabel>
                  <Select value={field.value} onValueChange={(valor) => cambiarInicio(valor, field.onChange)}>
                    <FormControl>
                      <SelectTrigger className="w-full" onBlur={field.onBlur}>
                        <SelectValue placeholder="Inicio" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {HORAS_INICIO.map((hora) => (
                        <SelectItem key={hora} value={hora}>
                          {hora}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="horaFin"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Hora de fin</FormLabel>
                  <Select value={field.value} onValueChange={field.onChange} disabled={!horaInicio}>
                    <FormControl>
                      <SelectTrigger className="w-full" onBlur={field.onBlur}>
                        <SelectValue placeholder={horaInicio ? "Fin" : "Elige el inicio"} />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {horasFin.map((hora) => (
                        <SelectItem key={hora} value={hora}>
                          {hora}
                          <span className="text-muted-foreground">
                            · {formatearDuracion(duracionMinutos(horaInicio, hora))}
                          </span>
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />
          </div>

          <div className="-mt-1 flex flex-wrap items-center justify-between gap-2">
            <p id="ayuda-horario" className="flex items-center gap-1.5 text-sm text-muted-foreground">
              <Clock className="size-3.5" aria-hidden="true" />
              {TEXTO_AYUDA_HORARIO}
            </p>
            {duracion > 0 && (
              <Badge
                variant="outline"
                className="animate-fade-in border-primary-softer bg-primary-soft text-primary-strong"
                aria-live="polite"
              >
                Duración: {formatearDuracion(duracion)}
              </Badge>
            )}
          </div>

          <section aria-labelledby="titulo-disponibilidad" className="rounded-xl border bg-background/60 p-4">
            <h3 id="titulo-disponibilidad" className="mb-3 text-sm font-semibold">
              {espacio && fechaValida
                ? `Disponibilidad del ${formatearFechaLarga(fecha)}`
                : "Disponibilidad"}
            </h3>
            {espacioId && fechaValida ? (
              <DisponibilidadDia
                ocupado={ocupado}
                cargando={disponibilidad.cargando}
                error={disponibilidad.error}
                onReintentar={disponibilidad.recargar}
                seleccion={{ horaInicio, horaFin }}
              />
            ) : (
              <p className="text-sm text-muted-foreground">
                Elige un espacio y una fecha para ver qué horarios ya están ocupados.
              </p>
            )}
          </section>

          {cruces.length > 0 && (
            <div
              role="status"
              className="flex animate-fade-in gap-3 rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900"
            >
              <TriangleAlert className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
              <p>
                Tu horario se cruza con{" "}
                {cruces.length === 1 ? "una franja ocupada" : `${cruces.length} franjas ocupadas`} (
                {cruces.map((c) => formatearHorario(c.horaInicio, c.horaFin)).join(", ")}). Puedes enviarla igual,
                pero lo más probable es que el sistema no la acepte. Te recomendamos elegir otro horario.
              </p>
            </div>
          )}
        </Paso>

        <Paso numero={3} titulo="Motivo">
          <FormField
            control={form.control}
            name="motivo"
            render={({ field }) => (
              <FormItem>
                <FormLabel>¿Para qué necesitas el espacio?</FormLabel>
                <FormControl>
                  <Textarea rows={4} placeholder="Ej.: Reunión del grupo para el proyecto final del curso." {...field} />
                </FormControl>
                <FormDescription>El encargado del espacio lo leerá para aprobar tu solicitud.</FormDescription>
                <FormMessage />
              </FormItem>
            )}
          />
        </Paso>

        <div className="space-y-4">
          <AlertaError mensaje={errorApi?.mensaje} status={errorApi?.status} />
          <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
            <Button type="button" variant="outline" size="lg" onClick={() => router.push("/estudiante/reservas")} disabled={enviando}>
              Cancelar
            </Button>
            <Button type="submit" size="lg" disabled={enviando}>
              {enviando ? <Loader2 className="animate-spin" aria-hidden="true" /> : <Send aria-hidden="true" />}
              {enviando ? "Enviando..." : "Enviar solicitud"}
            </Button>
          </div>
        </div>
      </form>
    </Form>
  );
}
