"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { BellOff, ChevronRight } from "lucide-react";
import { toast } from "sonner";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ErrorCarga } from "@/components/comun/ErrorCarga";
import { EstadoBadge } from "@/components/comun/EstadoBadge";
import { EstadoVacio } from "@/components/comun/EstadoVacio";
import { Paginacion } from "@/components/comun/Paginacion";
import { useAuth } from "@/context/AuthContext";
import { useNotificaciones } from "@/context/NotificacionesContext";
import { useCarga } from "@/hooks/useCarga";
import { formatearFechaHora, tiempoRelativo } from "@/lib/fechas";
import { destinoNotificacion, listarNotificaciones, marcarLeida } from "@/lib/notificaciones";
import { cn } from "@/lib/utils";

const PESTANAS = [
  { valor: "todas", etiqueta: "Todas" },
  { valor: "no-leidas", etiqueta: "No leídas" },
];
const POR_PAGINA = 10;

function SkeletonNotificaciones() {
  return (
    <div aria-busy="true" aria-label="Cargando" className="space-y-3">
      {Array.from({ length: 4 }).map((_, i) => (
        <Card key={i} className="py-4">
          <CardContent className="space-y-2 px-4">
            <Skeleton className="h-4 w-3/4" />
            <Skeleton className="h-3 w-24" />
          </CardContent>
        </Card>
      ))}
    </div>
  );
}

function ItemNotificacion({ notificacion, onAbrir, abriendo }) {
  const { mensaje, leida, creadoEn, reserva } = notificacion;
  return (
    <button
      type="button"
      onClick={() => onAbrir(notificacion)}
      disabled={abriendo}
      className={cn(
        "group flex w-full cursor-pointer items-start gap-3 rounded-xl border px-4 py-3.5 text-left shadow-sm outline-none transition-all duration-200 hover:shadow-md focus-visible:ring-[3px] focus-visible:ring-ring/50 disabled:cursor-wait disabled:opacity-70",
        leida ? "bg-card" : "border-primary-softer bg-primary-soft",
      )}
    >
      <span
        className={cn("mt-1.5 size-2.5 shrink-0 rounded-full", leida ? "bg-transparent" : "bg-primary")}
        aria-hidden="true"
      />
      <span className="min-w-0 flex-1 space-y-1.5">
        {!leida && <span className="sr-only">No leída. </span>}
        <span className={cn("block text-sm", !leida && "font-medium")}>{mensaje}</span>
        <span className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
          <time dateTime={creadoEn} title={formatearFechaHora(creadoEn)}>
            {tiempoRelativo(creadoEn)}
          </time>
          {reserva && <EstadoBadge estado={reserva.estado} className="text-[11px]" />}
        </span>
      </span>
      <ChevronRight
        className="mt-1 size-4 shrink-0 text-muted-foreground transition-transform duration-200 group-hover:translate-x-0.5"
        aria-hidden="true"
      />
    </button>
  );
}

export function ListaNotificaciones() {
  const router = useRouter();
  const { usuario } = useAuth();
  const { actualizar: actualizarContador } = useNotificaciones();
  const [pestana, setPestana] = useState("todas");
  const [page, setPage] = useState(1);
  const [abriendo, setAbriendo] = useState(null);

  const { datos, vigente, error, cargando, recargar } = useCarga(`${pestana}|${page}`, (signal) =>
    listarNotificaciones({ leida: pestana === "no-leidas" ? "false" : undefined, page, limit: POR_PAGINA, signal }),
  );

  useEffect(() => {
    if (datos && datos.data.length === 0 && page > 1) setPage((p) => p - 1);
  }, [datos, page]);

  function cambiarPestana(valor) {
    setPestana(valor);
    setPage(1);
  }

  async function abrir(notificacion) {
    const destino = destinoNotificacion(usuario?.rol?.nombre);
    setAbriendo(notificacion.id);
    try {
      if (!notificacion.leida) {
        await marcarLeida(notificacion.id);
        actualizarContador();
      }
      if (destino) router.push(destino);
      else recargar();
    } catch (e) {
      toast.error("No se pudo marcar como leída", { description: e.message });
    } finally {
      setAbriendo(null);
    }
  }

  function contenido() {
    if (error && !vigente) return <ErrorCarga error={error} onReintentar={recargar} />;
    if (!vigente) return <SkeletonNotificaciones />;
    if (datos.data.length === 0) {
      return (
        <EstadoVacio
          icono={BellOff}
          titulo={pestana === "no-leidas" ? "Estás al día" : "Aún no tienes notificaciones"}
          texto={
            pestana === "no-leidas"
              ? "No tienes notificaciones sin leer."
              : "Aquí te avisaremos cuando haya novedades sobre tus reservas."
          }
        />
      );
    }
    return (
      <div className="space-y-3">
        <ul className="space-y-3">
          {datos.data.map((n) => (
            <li key={n.id} className="animate-fade-in">
              <ItemNotificacion notificacion={n} onAbrir={abrir} abriendo={abriendo === n.id} />
            </li>
          ))}
        </ul>
        <Paginacion page={datos.page} totalPages={datos.totalPages} onCambiar={setPage} deshabilitado={cargando} />
      </div>
    );
  }

  return (
    <Tabs value={pestana} onValueChange={cambiarPestana} className="gap-4">
      <TabsList aria-label="Filtrar notificaciones">
        {PESTANAS.map((p) => (
          <TabsTrigger key={p.valor} value={p.valor} className="px-3">
            {p.etiqueta}
          </TabsTrigger>
        ))}
      </TabsList>
      {PESTANAS.map((p) => (
        <TabsContent key={p.valor} value={p.valor} className="focus-visible:outline-none">
          {p.valor === pestana && contenido()}
        </TabsContent>
      ))}
    </Tabs>
  );
}
