"use client";

import { useState } from "react";
import { BarChart3, CalendarRange, CircleCheck, CircleX, Clock, Filter, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardAction, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { AlertaError } from "@/components/comun/AlertaError";
import { ErrorCarga } from "@/components/comun/ErrorCarga";
import { FiltroSelect } from "@/components/comun/Filtros";
import { GraficoEspacios, GraficoEstados, GraficoMeses } from "@/components/reportes/Graficos";
import { useCarga } from "@/hooks/useCarga";
import { formatearFechaLarga, hoyTexto } from "@/lib/fechas";
import { espaciosMasUsados, reservasPorEstado, reservasPorMes } from "@/lib/reportes";

const SIN_RANGO = { desde: "", hasta: "" };

function textoRango({ desde, hasta }) {
  if (desde && hasta) return `Del ${formatearFechaLarga(desde)} al ${formatearFechaLarga(hasta)}`;
  if (desde) return `Desde el ${formatearFechaLarga(desde)}`;
  if (hasta) return `Hasta el ${formatearFechaLarga(hasta)}`;
  return "Todas las fechas";
}

// ---------- Piezas ----------

function TarjetaGrafico({ titulo, descripcion, accion, carga, vacio, esVacio, alto = "h-72", children }) {
  const { datos, vigente, error, recargar } = carga;
  let contenido;
  if (error && !vigente) contenido = <ErrorCarga error={error} onReintentar={recargar} />;
  else if (!vigente) contenido = <Skeleton className={`${alto} w-full rounded-lg`} aria-label="Cargando gráfico" />;
  else if (esVacio(datos)) {
    contenido = (
      <div className={`${alto} grid place-items-center rounded-lg border border-dashed text-center`}>
        <div className="max-w-xs space-y-2 px-4">
          <BarChart3 className="mx-auto size-8 text-primary/60" aria-hidden="true" />
          <p className="font-medium">Sin datos para mostrar</p>
          <p className="text-sm text-muted-foreground">{vacio}</p>
        </div>
      </div>
    );
  } else contenido = <div className="animate-fade-in">{children(datos)}</div>;

  return (
    <Card className="animate-fade-in gap-4">
      <CardHeader>
        <CardTitle>{titulo}</CardTitle>
        {descripcion && <CardDescription>{descripcion}</CardDescription>}
        {accion && <CardAction>{accion}</CardAction>}
      </CardHeader>
      <CardContent>{contenido}</CardContent>
    </Card>
  );
}

function TarjetasResumen({ carga }) {
  const { datos, vigente, error, recargar } = carga;
  const tarjetas = [
    { titulo: "Total de reservas", icono: CalendarRange, valor: (d) => d.PENDIENTE + d.APROBADA + d.RECHAZADA + d.CANCELADA, estilo: "bg-primary-soft text-primary-strong" },
    { titulo: "Aprobadas", icono: CircleCheck, valor: (d) => d.APROBADA, estilo: "bg-primary text-primary-foreground" },
    { titulo: "Pendientes", icono: Clock, valor: (d) => d.PENDIENTE, estilo: "bg-amber-100 text-amber-800" },
    { titulo: "Canceladas o rechazadas", icono: CircleX, valor: (d) => d.CANCELADA + d.RECHAZADA, estilo: "bg-gray-100 text-gray-700" },
  ];

  if (error && !vigente) return <ErrorCarga error={error} onReintentar={recargar} />;

  return (
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {tarjetas.map(({ titulo, icono: Icono, valor, estilo }) => (
        <Card key={titulo} className="animate-fade-in py-5 transition-shadow duration-200 hover:shadow-md">
          <CardContent className="flex items-center justify-between gap-3 px-5">
            <div className="space-y-1">
              <p className="text-sm font-medium text-muted-foreground">{titulo}</p>
              {vigente ? (
                <p className="animate-fade-in text-3xl font-bold tracking-tight">{valor(datos)}</p>
              ) : (
                <Skeleton className="h-9 w-14" aria-label="Cargando" />
              )}
            </div>
            <span className={`grid size-11 shrink-0 place-items-center rounded-xl ${estilo}`}>
              <Icono className="size-5" aria-hidden="true" />
            </span>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}

// ---------- Panel ----------

/** Reportes con filtros y gráficos. El alcance (todo el campus o solo los espacios del encargado) lo decide el API. */
export function PanelReportes() {
  const anioActual = Number(hoyTexto().slice(0, 4));
  const [borrador, setBorrador] = useState(SIN_RANGO);
  const [rango, setRango] = useState(SIN_RANGO);
  const [errorRango, setErrorRango] = useState("");
  const [top, setTop] = useState("5");
  const [anio, setAnio] = useState(String(anioActual));

  const claveRango = `${rango.desde}|${rango.hasta}`;
  const porEstado = useCarga(`estado|${claveRango}`, (signal) => reservasPorEstado({ ...rango, signal }));
  const masUsados = useCarga(`espacios|${claveRango}|${top}`, (signal) =>
    espaciosMasUsados({ ...rango, limit: top, signal }),
  );
  const porMes = useCarga(`mes|${anio}`, (signal) => reservasPorMes({ anio, signal }));

  function aplicar(evento) {
    evento.preventDefault();
    if (borrador.desde && borrador.hasta && borrador.desde > borrador.hasta) {
      setErrorRango("La fecha «desde» no puede ser posterior a la fecha «hasta».");
      return;
    }
    setErrorRango("");
    setRango(borrador);
  }

  function limpiar() {
    setBorrador(SIN_RANGO);
    setRango(SIN_RANGO);
    setErrorRango("");
  }

  const anios = Array.from({ length: 6 }, (_, i) => String(anioActual + 1 - i));
  const hayCambios = borrador.desde !== rango.desde || borrador.hasta !== rango.hasta;

  return (
    <div className="space-y-6">
      {/* Filtros */}
      <Card className="animate-fade-in py-5">
        <CardContent className="px-5">
          <form onSubmit={aplicar} noValidate className="flex flex-col gap-4 lg:flex-row lg:items-end">
            <div className="grid flex-1 gap-3 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="reporte-desde">Desde</Label>
                <Input
                  id="reporte-desde"
                  type="date"
                  value={borrador.desde}
                  max={borrador.hasta || undefined}
                  onChange={(e) => setBorrador((b) => ({ ...b, desde: e.target.value }))}
                  aria-invalid={Boolean(errorRango)}
                  aria-describedby="ayuda-rango"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="reporte-hasta">Hasta</Label>
                <Input
                  id="reporte-hasta"
                  type="date"
                  value={borrador.hasta}
                  min={borrador.desde || undefined}
                  onChange={(e) => setBorrador((b) => ({ ...b, hasta: e.target.value }))}
                  aria-invalid={Boolean(errorRango)}
                  aria-describedby="ayuda-rango"
                />
              </div>
            </div>
            <div className="flex gap-2">
              <Button type="submit" disabled={!hayCambios}>
                <Filter aria-hidden="true" />
                Aplicar
              </Button>
              <Button type="button" variant="outline" onClick={limpiar} disabled={!borrador.desde && !borrador.hasta && !rango.desde && !rango.hasta}>
                <X aria-hidden="true" />
                Limpiar
              </Button>
            </div>
            <div className="lg:w-36">
              <FiltroSelect
                id="reporte-anio"
                etiqueta="Año (gráfico por mes)"
                valor={anio}
                onCambiar={setAnio}
                opciones={anios.map((a) => ({ valor: a, etiqueta: a }))}
              />
            </div>
          </form>
          {errorRango && <AlertaError mensaje={errorRango} className="mt-4" />}
          <p id="ayuda-rango" className="mt-3 text-xs text-muted-foreground">
            <span className="font-medium text-foreground">{textoRango(rango)}.</span> El rango se aplica al resumen, al
            ranking de espacios y al gráfico por estado; el gráfico por mes usa el año elegido.
          </p>
        </CardContent>
      </Card>

      <TarjetasResumen carga={porEstado} />

      <div className="grid gap-6 lg:grid-cols-2">
        <TarjetaGrafico
          titulo="Espacios más usados"
          descripcion="Reservas aprobadas por espacio. Pasa el cursor para ver las horas."
          accion={
            <div className="w-28">
              <FiltroSelect
                id="reporte-top"
                etiqueta={<span className="sr-only">Cantidad de espacios</span>}
                valor={top}
                onCambiar={setTop}
                opciones={[
                  { valor: "5", etiqueta: "Top 5" },
                  { valor: "10", etiqueta: "Top 10" },
                ]}
              />
            </div>
          }
          carga={masUsados}
          esVacio={(d) => d.length === 0}
          vacio="No hay reservas aprobadas en este rango de fechas."
        >
          {(datos) => <GraficoEspacios datos={datos} />}
        </TarjetaGrafico>

        <TarjetaGrafico
          titulo="Reservas por estado"
          descripcion="Todas las solicitudes del rango, según su estado."
          alto="h-56"
          carga={porEstado}
          esVacio={(d) => Object.values(d).every((n) => n === 0)}
          vacio="No hay reservas en este rango de fechas."
        >
          {(datos) => <GraficoEstados datos={datos} />}
        </TarjetaGrafico>

        <div className="lg:col-span-2">
          <TarjetaGrafico
            titulo={`Reservas aprobadas por mes (${anio})`}
            descripcion="Cantidad de reservas aprobadas en cada mes del año."
            carga={porMes}
            esVacio={(d) => d.every((m) => m.total === 0)}
            vacio={`No hay reservas aprobadas en ${anio}. Prueba con otro año.`}
          >
            {(datos) => <GraficoMeses datos={datos} anio={anio} />}
          </TarjetaGrafico>
        </div>
      </div>

    </div>
  );
}
