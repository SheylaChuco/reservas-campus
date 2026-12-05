"use client";

// Gráficos con recharts. Este archivo solo se carga en el navegador (ver ReportesCliente.jsx).
import { useSyncExternalStore } from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { COLOR_ESTADO, GRIS, TEAL } from "@/lib/coloresGraficos";
import { ESTADOS_RESERVA } from "@/lib/estados";

const NUMERO = new Intl.NumberFormat("es-PE", { maximumFractionDigits: 1 });
const plural = (n, uno, varios) => `${NUMERO.format(n)} ${n === 1 ? uno : varios}`;

// Si el sistema pide reducir el movimiento, los gráficos se dibujan sin animación.
function suscribirMovimiento(callback) {
  const consulta = window.matchMedia("(prefers-reduced-motion: reduce)");
  consulta.addEventListener("change", callback);
  return () => consulta.removeEventListener("change", callback);
}
function useAnimar() {
  const reducir = useSyncExternalStore(
    suscribirMovimiento,
    () => window.matchMedia("(prefers-reduced-motion: reduce)").matches,
    () => true,
  );
  return !reducir;
}

function CajaTooltip({ titulo, children }) {
  return (
    <div className="rounded-lg border bg-card px-3 py-2 text-sm shadow-md">
      <p className="mb-1 font-semibold">{titulo}</p>
      {children}
    </div>
  );
}

const EJE = { fontSize: 12, fill: GRIS[500] };

// ---------- Espacios más usados (barras horizontales) ----------

function TooltipEspacio({ active, payload }) {
  if (!active || !payload?.length) return null;
  const { nombre, totalReservas, horasReservadas } = payload[0].payload;
  return (
    <CajaTooltip titulo={nombre}>
      <p>{plural(totalReservas, "reserva aprobada", "reservas aprobadas")}</p>
      <p className="text-muted-foreground">{plural(horasReservadas, "hora reservada", "horas reservadas")}</p>
    </CajaTooltip>
  );
}

const recortar = (texto, max = 22) => (texto.length > max ? `${texto.slice(0, max - 1)}…` : texto);

export function GraficoEspacios({ datos }) {
  const animar = useAnimar();
  const resumen = datos.map((d) => `${d.nombre}: ${d.totalReservas}`).join(", ");
  return (
    <div role="img" aria-label={`Espacios más usados. ${resumen}`} style={{ height: datos.length * 44 + 40 }}>
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={datos} layout="vertical" margin={{ top: 4, right: 24, bottom: 4, left: 4 }}>
          <CartesianGrid horizontal={false} stroke={GRIS[200]} />
          <XAxis type="number" allowDecimals={false} tick={EJE} axisLine={false} tickLine={false} />
          <YAxis
            type="category"
            dataKey="nombre"
            width={150}
            tick={EJE}
            tickFormatter={(v) => recortar(v)}
            axisLine={false}
            tickLine={false}
          />
          <Tooltip content={<TooltipEspacio />} cursor={{ fill: TEAL[100], opacity: 0.5 }} />
          <Bar dataKey="totalReservas" radius={[0, 6, 6, 0]} maxBarSize={28} isAnimationActive={animar}>
            {datos.map((d, i) => (
              <Cell key={d.espacioId} fill={i === 0 ? TEAL[700] : TEAL[500]} />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

// ---------- Reservas por mes (barras) ----------

function TooltipMes({ active, payload, anio }) {
  if (!active || !payload?.length) return null;
  const { nombreMes, total } = payload[0].payload;
  return (
    <CajaTooltip titulo={`${nombreMes} ${anio}`}>
      <p>{plural(total, "reserva aprobada", "reservas aprobadas")}</p>
    </CajaTooltip>
  );
}

export function GraficoMeses({ datos, anio }) {
  const animar = useAnimar();
  const datosCortos = datos.map((d) => ({ ...d, corto: d.nombreMes.slice(0, 3) }));
  const resumen = datos.filter((d) => d.total > 0).map((d) => `${d.nombreMes}: ${d.total}`).join(", ");
  return (
    <div role="img" aria-label={`Reservas aprobadas por mes en ${anio}. ${resumen}`} className="h-72">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={datosCortos} margin={{ top: 8, right: 8, bottom: 0, left: -16 }}>
          <CartesianGrid vertical={false} stroke={GRIS[200]} />
          <XAxis dataKey="corto" tick={EJE} axisLine={false} tickLine={false} interval={0} />
          <YAxis allowDecimals={false} tick={EJE} axisLine={false} tickLine={false} />
          <Tooltip content={<TooltipMes anio={anio} />} cursor={{ fill: TEAL[100], opacity: 0.5 }} />
          <Bar dataKey="total" fill={TEAL[600]} radius={[6, 6, 0, 0]} maxBarSize={36} isAnimationActive={animar} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

// ---------- Reservas por estado (dona) ----------

function TooltipEstado({ active, payload, total }) {
  if (!active || !payload?.length) return null;
  const { etiqueta, valor } = payload[0].payload;
  return (
    <CajaTooltip titulo={etiqueta}>
      <p>
        {plural(valor, "reserva", "reservas")} ({Math.round((valor / total) * 100)} %)
      </p>
    </CajaTooltip>
  );
}

export function GraficoEstados({ datos }) {
  const animar = useAnimar();
  const filas = Object.keys(ESTADOS_RESERVA).map((estado) => ({
    estado,
    etiqueta: ESTADOS_RESERVA[estado].plural,
    valor: datos[estado] ?? 0,
  }));
  const total = filas.reduce((suma, f) => suma + f.valor, 0);
  const conDatos = filas.filter((f) => f.valor > 0);

  return (
    <div className="grid items-center gap-4 sm:grid-cols-[minmax(0,1fr)_auto]">
      <div className="relative h-56" role="img" aria-label={`Reservas por estado. ${filas.map((f) => `${f.etiqueta}: ${f.valor}`).join(", ")}`}>
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={conDatos}
              dataKey="valor"
              nameKey="etiqueta"
              innerRadius="62%"
              outerRadius="92%"
              paddingAngle={conDatos.length > 1 ? 2 : 0}
              stroke="none"
              isAnimationActive={animar}
            >
              {conDatos.map((f) => (
                <Cell key={f.estado} fill={COLOR_ESTADO[f.estado]} />
              ))}
            </Pie>
            <Tooltip content={<TooltipEstado total={total} />} />
          </PieChart>
        </ResponsiveContainer>
        <div className="pointer-events-none absolute inset-0 grid place-items-center text-center">
          <div>
            <p className="text-2xl font-bold">{NUMERO.format(total)}</p>
            <p className="text-xs text-muted-foreground">reservas</p>
          </div>
        </div>
      </div>

      <ul className="space-y-2 text-sm" aria-label="Leyenda">
        {filas.map((f) => (
          <li key={f.estado} className="flex items-center gap-2">
            <span className="size-3 shrink-0 rounded-sm" style={{ backgroundColor: COLOR_ESTADO[f.estado] }} aria-hidden="true" />
            <span className="flex-1">{f.etiqueta}</span>
            <span className="font-semibold tabular-nums">{f.valor}</span>
            <span className="w-11 text-right text-xs text-muted-foreground tabular-nums">
              {total ? `${Math.round((f.valor / total) * 100)} %` : "0 %"}
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}
