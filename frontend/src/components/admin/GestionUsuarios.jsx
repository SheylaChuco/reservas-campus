"use client";

import { Lock, Plus, ShieldCheck, UserCheck, UserCog, UserX, Users } from "lucide-react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { BadgeActivo } from "@/components/comun/BadgeActivo";
import { ConfirmarDialog } from "@/components/comun/ConfirmarDialog";
import { PageHeader } from "@/components/layout/PageHeader";
import { EstadoVacio } from "@/components/comun/EstadoVacio";
import { CampoBusqueda, FiltroSelect } from "@/components/comun/Filtros";
import { TablaListado } from "@/components/comun/TablaListado";
import { CambiarRolDialog, NuevoUsuarioDialog } from "@/components/admin/UsuarioDialogs";
import { useAuth } from "@/context/AuthContext";
import { useRoles } from "@/hooks/useDatosAdmin";
import { useListado } from "@/hooks/useListado";
import { formatearFechaHora } from "@/lib/fechas";
import { ETIQUETA_ROL } from "@/lib/roles";
import { cambiarEstadoUsuario, estaBloqueado, listarUsuarios } from "@/lib/usuarios";

const TODOS = "todos";
const POR_PAGINA = 10;

const ESTILO_ROL = {
  ADMIN: "border-primary-strong bg-primary-strong text-primary-foreground",
  ENCARGADO: "border-primary-softer bg-primary-softer text-primary-strong",
  ESTUDIANTE: "border-gray-200 bg-gray-50 text-gray-700",
};

export function GestionUsuarios() {
  const { usuario: yo } = useAuth();
  const roles = useRoles();
  const listado = useListado({ q: "", rolId: TODOS, activo: TODOS }, ({ q, rolId, activo, page, signal }) =>
    listarUsuarios({
      q,
      rolId: rolId === TODOS ? undefined : rolId,
      activo: activo === TODOS ? undefined : activo,
      page,
      limit: POR_PAGINA,
      signal,
    }),
  );
  const { filtros, cambiarFiltro, recargar } = listado;

  async function cambiarEstado(usuario) {
    const actualizado = await cambiarEstadoUsuario(usuario.id, !usuario.activo);
    toast.success(actualizado.activo ? "Usuario activado" : "Usuario desactivado", {
      description: actualizado.activo
        ? `${actualizado.nombre} ya puede iniciar sesión.`
        : `${actualizado.nombre} ya no podrá iniciar sesión.`,
    });
    recargar();
  }

  function botonEstado(u) {
    const esYo = u.id === yo?.id;
    const boton = (
      <Button
        variant="ghost"
        size="sm"
        disabled={esYo}
        className={u.activo ? "text-red-700 hover:bg-red-50 hover:text-red-800" : "text-primary-strong hover:bg-primary-soft"}
        aria-label={`${u.activo ? "Desactivar" : "Activar"} a ${u.nombre}`}
      >
        {u.activo ? <UserX aria-hidden="true" /> : <UserCheck aria-hidden="true" />}
        {u.activo ? "Desactivar" : "Activar"}
      </Button>
    );

    if (esYo) {
      // Un botón deshabilitado no recibe el foco ni el hover: el tooltip va en un span que sí lo recibe.
      return (
        <Tooltip>
          <TooltipTrigger asChild>
            <span tabIndex={0} className="inline-flex rounded-md outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50">
              {boton}
            </span>
          </TooltipTrigger>
          <TooltipContent>No puedes desactivar tu propia cuenta</TooltipContent>
        </Tooltip>
      );
    }

    return (
      <ConfirmarDialog
        trigger={boton}
        titulo={u.activo ? `¿Desactivar a ${u.nombre}?` : `¿Activar a ${u.nombre}?`}
        descripcion={
          u.activo
            ? "No podrá iniciar sesión y su sesión actual dejará de funcionar. Podrás volver a activarlo cuando quieras."
            : "Podrá volver a iniciar sesión. También se reinicia el bloqueo por intentos fallidos."
        }
        textoConfirmar={u.activo ? "Sí, desactivar" : "Sí, activar"}
        variante={u.activo ? "destructive" : "default"}
        onConfirmar={() => cambiarEstado(u)}
      />
    );
  }

  const columnas = [
    {
      clave: "nombre",
      titulo: "Nombre",
      celda: (u) => (
        <span className="flex min-w-36 items-center gap-2 font-medium">
          {u.nombre}
          {u.id === yo?.id && <span className="text-xs font-normal text-muted-foreground">(tú)</span>}
        </span>
      ),
    },
    { clave: "correo", titulo: "Correo", celda: (u) => <span className="text-muted-foreground">{u.correo}</span> },
    {
      clave: "rol",
      titulo: "Rol",
      celda: (u) => (
        <Badge variant="outline" className={ESTILO_ROL[u.rol.nombre]}>
          {u.rol.nombre === "ADMIN" && <ShieldCheck aria-hidden="true" />}
          {ETIQUETA_ROL[u.rol.nombre] ?? u.rol.nombre}
        </Badge>
      ),
    },
    {
      clave: "estado",
      titulo: "Estado",
      celda: (u) => (
        <div className="flex flex-wrap gap-1.5">
          <BadgeActivo activo={u.activo} />
          {estaBloqueado(u) && (
            <Badge
              variant="outline"
              className="border-amber-200 bg-amber-50 text-amber-800"
              title={`Bloqueado por intentos fallidos hasta el ${formatearFechaHora(u.bloqueadoHasta)}`}
            >
              <Lock aria-hidden="true" />
              Bloqueado
            </Badge>
          )}
        </div>
      ),
    },
    {
      clave: "acciones",
      titulo: <span className="sr-only">Acciones</span>,
      className: "text-right",
      celda: (u) => (
        <div className="flex justify-end gap-1">
          <CambiarRolDialog
            usuario={u}
            roles={roles}
            onGuardado={recargar}
            trigger={
              <Button variant="ghost" size="sm" aria-label={`Cambiar rol de ${u.nombre}`}>
                <UserCog aria-hidden="true" />
                Cambiar rol
              </Button>
            }
          />
          {botonEstado(u)}
        </div>
      ),
    },
  ];

  return (
    <section className="animate-fade-in">
      <PageHeader titulo="Usuarios" descripcion="Cuentas del sistema, sus roles y su estado.">
        <NuevoUsuarioDialog
          roles={roles}
          onGuardado={recargar}
          trigger={
            <Button>
              <Plus aria-hidden="true" />
              Nuevo usuario
            </Button>
          }
        />
      </PageHeader>

      <TooltipProvider>
        <TablaListado
          titulo="Usuarios"
          columnas={columnas}
          listado={listado}
          etiquetaTotal={(n) => (n === 1 ? "1 usuario" : `${n} usuarios`)}
          filtros={
            <div className="grid gap-3 sm:grid-cols-[2fr_1fr_1fr]">
              <CampoBusqueda
                id="buscar-usuarios"
                etiqueta="Buscar por nombre o correo"
                placeholder="Ej.: maria"
                valor={filtros.q}
                onCambiar={(v) => cambiarFiltro("q", v)}
              />
              <FiltroSelect
                id="filtro-rol-usuarios"
                etiqueta="Rol"
                valor={filtros.rolId}
                onCambiar={(v) => cambiarFiltro("rolId", v)}
                opciones={[
                  { valor: TODOS, etiqueta: "Todos" },
                  ...(roles.datos ?? []).map((r) => ({ valor: String(r.id), etiqueta: ETIQUETA_ROL[r.nombre] ?? r.nombre })),
                ]}
              />
              <FiltroSelect
                id="filtro-estado-usuarios"
                etiqueta="Estado"
                valor={filtros.activo}
                onCambiar={(v) => cambiarFiltro("activo", v)}
                opciones={[
                  { valor: TODOS, etiqueta: "Todos" },
                  { valor: "true", etiqueta: "Activos" },
                  { valor: "false", etiqueta: "Inactivos" },
                ]}
              />
            </div>
          }
          vacio={<EstadoVacio icono={Users} titulo="No se encontraron usuarios" texto="Prueba con otra búsqueda o cambia los filtros." />}
        />
      </TooltipProvider>
    </section>
  );
}
