"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { FormularioDialog } from "@/components/comun/FormularioDialog";
import { CampoSelect, CampoTexto } from "@/components/comun/CamposFormulario";
import { cambiarRolUsuario, crearUsuario } from "@/lib/usuarios";
import { ETIQUETA_ROL } from "@/lib/roles";
import { esquemaCambioRol, esquemaNuevoUsuario } from "@/lib/validaciones/admin";

function opcionesDeRoles(roles) {
  return (roles.datos ?? []).map((r) => ({ valor: String(r.id), etiqueta: ETIQUETA_ROL[r.nombre] ?? r.nombre }));
}

/** Diálogo "Nuevo usuario". `roles` es el resultado de useRoles(). Un correo repetido llega como 409. */
export function NuevoUsuarioDialog({ roles, trigger, onGuardado }) {
  const form = useForm({
    resolver: zodResolver(esquemaNuevoUsuario),
    defaultValues: { nombre: "", correo: "", password: "", rolId: "" },
  });

  async function guardar(valores) {
    const usuario = await crearUsuario(valores);
    toast.success("Usuario creado", { description: `${usuario.nombre} ya puede iniciar sesión.` });
    onGuardado?.();
  }

  return (
    <FormularioDialog
      trigger={trigger}
      titulo="Nuevo usuario"
      descripcion="Crea una cuenta y asígnale su rol. Comparte la contraseña con la persona de forma segura."
      form={form}
      valoresIniciales={{ nombre: "", correo: "", password: "", rolId: "" }}
      onEnviar={guardar}
      textoEnviar="Crear usuario"
    >
      <CampoTexto control={form.control} name="nombre" etiqueta="Nombre completo" autoComplete="off" />
      <CampoTexto control={form.control} name="correo" etiqueta="Correo" type="email" autoComplete="off" placeholder="nombre@campus.edu" />
      <CampoTexto
        control={form.control}
        name="password"
        etiqueta="Contraseña"
        type="password"
        autoComplete="new-password"
        descripcion="Mínimo 8 caracteres."
      />
      <CampoSelect
        control={form.control}
        name="rolId"
        etiqueta="Rol"
        placeholder="Elige un rol"
        cargando={!roles.datos}
        opciones={opcionesDeRoles(roles)}
      />
    </FormularioDialog>
  );
}

/**
 * Diálogo "Cambiar rol". Los 409 del API (último administrador, encargado con espacios
 * activos) se muestran dentro del diálogo.
 */
export function CambiarRolDialog({ usuario, roles, trigger, onGuardado }) {
  const form = useForm({ resolver: zodResolver(esquemaCambioRol), defaultValues: { rolId: "" } });

  async function guardar({ rolId }) {
    if (Number(rolId) === usuario.rol.id) return; // sin cambios
    const actualizado = await cambiarRolUsuario(usuario.id, rolId);
    toast.success("Rol actualizado", {
      description: `${actualizado.nombre} ahora es ${ETIQUETA_ROL[actualizado.rol.nombre] ?? actualizado.rol.nombre}.`,
    });
    onGuardado?.();
  }

  return (
    <FormularioDialog
      trigger={trigger}
      titulo="Cambiar rol"
      descripcion={`${usuario.nombre} (${usuario.correo})`}
      form={form}
      valoresIniciales={{ rolId: String(usuario.rol.id) }}
      onEnviar={guardar}
      textoEnviar="Guardar rol"
    >
      <CampoSelect
        control={form.control}
        name="rolId"
        etiqueta="Rol"
        placeholder="Elige un rol"
        cargando={!roles.datos}
        opciones={opcionesDeRoles(roles)}
        descripcion="Un encargado con espacios activos no puede dejar de serlo hasta que se reasignen sus espacios."
      />
    </FormularioDialog>
  );
}
