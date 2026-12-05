"use client";

import { Building2, MapPin, Pencil, Plus, Power, PowerOff, UserRound, Users } from "lucide-react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { BadgeActivo } from "@/components/comun/BadgeActivo";
import { ConfirmarDialog } from "@/components/comun/ConfirmarDialog";
import { PageHeader } from "@/components/layout/PageHeader";
import { EstadoVacio } from "@/components/comun/EstadoVacio";
import { CampoBusqueda, FiltroSelect } from "@/components/comun/Filtros";
import { ListadoTarjetas } from "@/components/comun/ListadoTarjetas";
import { EspacioImagen } from "@/components/espacios/EspacioImagen";
import { FormularioEspacioDialog } from "@/components/admin/FormularioEspacioDialog";
import { useCategorias, useEncargados } from "@/hooks/useDatosAdmin";
import { useListado } from "@/hooks/useListado";
import { activarEspacio, desactivarEspacio, listarEspacios } from "@/lib/espacios";
import { cn } from "@/lib/utils";

const TODAS = "todas";
const POR_PAGINA = 12; // múltiplo de 2 y 3 para que la grilla quede pareja

export function GestionEspacios() {
  const categorias = useCategorias();
  const datosEncargados = useEncargados();
  const datosFormulario = { categorias, datosEncargados };
  const listado = useListado({ q: "", categoriaId: TODAS, activo: "true" }, ({ q, categoriaId, activo, page, signal }) =>
    listarEspacios({ q, categoriaId: categoriaId === TODAS ? undefined : categoriaId, activo, page, limit: POR_PAGINA, signal }),
  );
  const { filtros, cambiarFiltro, recargar } = listado;

  async function desactivar(espacio) {
    await desactivarEspacio(espacio.id);
    toast.success("Espacio desactivado", { description: `${espacio.nombre} ya no admite reservas nuevas.` });
    recargar();
  }

  async function reactivar(espacio) {
    await activarEspacio(espacio.id);
    toast.success("Espacio reactivado", { description: `${espacio.nombre} vuelve a admitir reservas.` });
    recargar();
  }

  function tarjeta(e) {
    return (
      <article
        className={cn(
          "elevar flex h-full flex-col overflow-hidden rounded-2xl border border-[var(--border-suave)] bg-card shadow-suave hover:border-primary-softer",
          !e.activo && "bg-muted/40",
        )}
      >
        <EspacioImagen
          categoria={e.categoria?.nombre}
          className={cn("h-40 w-full rounded-none", !e.activo && "grayscale-[70%]")}
          sizes="(min-width: 1280px) 30vw, (min-width: 640px) 45vw, 100vw"
        >
          <div className="absolute top-3 left-3">
            <BadgeActivo activo={e.activo} />
          </div>
          <Badge className="absolute bottom-3 left-3 border-white/30 bg-white/90 text-teal-800 backdrop-blur-sm">
            {e.categoria?.nombre}
          </Badge>
        </EspacioImagen>

        <div className="flex flex-1 flex-col gap-3 p-5">
          <div>
            <h3 className="font-semibold leading-snug">{e.nombre}</h3>
            {e.descripcion && <p className="mt-1 line-clamp-2 text-sm text-muted-foreground">{e.descripcion}</p>}
          </div>
          <dl className="mt-auto space-y-1.5 text-sm text-muted-foreground">
            <div className="flex items-center gap-2">
              <dt className="sr-only">Encargado</dt>
              <UserRound className="size-4 shrink-0 text-primary" aria-hidden="true" />
              <dd className="truncate">{e.encargado?.nombre}</dd>
            </div>
            <div className="flex items-center gap-2">
              <dt className="sr-only">Capacidad</dt>
              <Users className="size-4 shrink-0 text-primary" aria-hidden="true" />
              <dd>{e.capacidad} personas</dd>
            </div>
            <div className="flex items-center gap-2">
              <dt className="sr-only">Ubicación</dt>
              <MapPin className="size-4 shrink-0 text-primary" aria-hidden="true" />
              <dd className="truncate">{e.ubicacion}</dd>
            </div>
          </dl>
        </div>

        <div className="flex items-center justify-end gap-1 border-t border-[var(--border-suave)] px-3 py-2.5">
          <FormularioEspacioDialog
            {...datosFormulario}
            espacio={e}
            onGuardado={recargar}
            trigger={
              <Button variant="ghost" size="sm" aria-label={`Editar ${e.nombre}`}>
                <Pencil aria-hidden="true" />
                Editar
              </Button>
            }
          />
          {e.activo ? (
            <ConfirmarDialog
              trigger={
                <Button variant="ghost" size="sm" className="text-red-700 hover:bg-red-50 hover:text-red-800" aria-label={`Desactivar ${e.nombre}`}>
                  <PowerOff aria-hidden="true" />
                  Desactivar
                </Button>
              }
              titulo={`¿Desactivar ${e.nombre}?`}
              descripcion="Dejará de aparecer para reservar. No se puede desactivar si tiene reservas pendientes o aprobadas desde hoy en adelante."
              textoConfirmar="Sí, desactivar"
              variante="destructive"
              onConfirmar={() => desactivar(e)}
            />
          ) : (
            <ConfirmarDialog
              trigger={
                <Button variant="ghost" size="sm" className="text-primary-strong hover:bg-primary-soft" aria-label={`Reactivar ${e.nombre}`}>
                  <Power aria-hidden="true" />
                  Reactivar
                </Button>
              }
              titulo={`¿Reactivar ${e.nombre}?`}
              descripcion="Los estudiantes podrán volver a reservarlo."
              textoConfirmar="Sí, reactivar"
              onConfirmar={() => reactivar(e)}
            />
          )}
        </div>
      </article>
    );
  }

  const skeleton = (
    <div className="overflow-hidden rounded-2xl border border-[var(--border-suave)] bg-card shadow-suave">
      <Skeleton className="h-40 w-full rounded-none" />
      <div className="space-y-2.5 p-5">
        <Skeleton className="h-5 w-2/3" />
        <Skeleton className="h-4 w-1/2" />
        <Skeleton className="h-4 w-3/5" />
        <Skeleton className="h-4 w-2/5" />
      </div>
    </div>
  );

  return (
    <section className="animate-fade-in">
      <PageHeader titulo="Espacios" descripcion="Aulas, laboratorios y demás espacios que se pueden reservar.">
        <FormularioEspacioDialog
          {...datosFormulario}
          onGuardado={recargar}
          trigger={
            <Button>
              <Plus aria-hidden="true" />
              Nuevo espacio
            </Button>
          }
        />
      </PageHeader>

      <ListadoTarjetas
        listado={listado}
        renderTarjeta={tarjeta}
        skeleton={skeleton}
        etiquetaTotal={(n) => (n === 1 ? "1 espacio" : `${n} espacios`)}
        filtros={
          <div className="grid gap-3 sm:grid-cols-[2fr_1fr_1fr]">
            <CampoBusqueda id="buscar-espacios" etiqueta="Buscar por nombre" placeholder="Ej.: laboratorio" valor={filtros.q} onCambiar={(v) => cambiarFiltro("q", v)} />
            <FiltroSelect
              id="filtro-categoria-espacios"
              etiqueta="Categoría"
              valor={filtros.categoriaId}
              onCambiar={(v) => cambiarFiltro("categoriaId", v)}
              opciones={[
                { valor: TODAS, etiqueta: "Todas" },
                ...(categorias.datos ?? []).map((c) => ({ valor: String(c.id), etiqueta: c.nombre })),
              ]}
            />
            <FiltroSelect
              id="filtro-estado-espacios"
              etiqueta="Estado"
              valor={filtros.activo}
              onCambiar={(v) => cambiarFiltro("activo", v)}
              opciones={[
                { valor: "true", etiqueta: "Activos" },
                { valor: "false", etiqueta: "Inactivos" },
              ]}
            />
          </div>
        }
        vacio={
          <EstadoVacio
            icono={Building2}
            titulo={filtros.activo === "false" ? "No hay espacios inactivos" : "No se encontraron espacios"}
            texto={filtros.q || filtros.categoriaId !== TODAS ? "Prueba con otra búsqueda o cambia los filtros." : "Crea el primer espacio con el botón «Nuevo espacio»."}
          />
        }
      />
    </section>
  );
}
