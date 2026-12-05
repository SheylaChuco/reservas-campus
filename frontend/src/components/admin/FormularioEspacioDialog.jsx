"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { FormularioDialog } from "@/components/comun/FormularioDialog";
import { CampoSelect, CampoTexto } from "@/components/comun/CamposFormulario";
import { ErrorCarga } from "@/components/comun/ErrorCarga";
import { actualizarEspacio, crearEspacio } from "@/lib/espacios";
import { esquemaEspacio } from "@/lib/validaciones/admin";

const VACIO = { nombre: "", categoriaId: "", encargadoId: "", capacidad: "", ubicacion: "", descripcion: "" };

function valoresDe(espacio) {
  if (!espacio) return VACIO;
  return {
    nombre: espacio.nombre,
    categoriaId: String(espacio.categoriaId),
    encargadoId: String(espacio.encargadoId),
    capacidad: String(espacio.capacidad),
    ubicacion: espacio.ubicacion,
    descripcion: espacio.descripcion ?? "",
  };
}

/**
 * Crear (sin `espacio`) o editar un espacio. `onGuardado` se llama después de guardar.
 * `categorias` (useCategorias) y `datosEncargados` (useEncargados) se cargan una vez en la pantalla
 * y se comparten entre todos los diálogos.
 */
export function FormularioEspacioDialog({ espacio, trigger, onGuardado, categorias, datosEncargados }) {
  const form = useForm({ resolver: zodResolver(esquemaEspacio), defaultValues: VACIO });
  const { encargados, cargando: cargandoEncargados, error: errorEncargados, recargar } = datosEncargados;
  const editando = Boolean(espacio);

  // Si el encargado actual ya no es un ENCARGADO activo, no aparece en la lista y hay que elegir otro.
  const encargadoValido = !espacio || encargados.some((u) => u.id === espacio.encargadoId);
  const iniciales = valoresDe(espacio);
  if (editando && !cargandoEncargados && !encargadoValido) iniciales.encargadoId = "";

  async function guardar(valores) {
    const guardado = editando ? await actualizarEspacio(espacio.id, valores) : await crearEspacio(valores);
    toast.success(editando ? "Espacio actualizado" : "Espacio creado", { description: guardado.nombre });
    onGuardado?.();
  }

  return (
    <FormularioDialog
      trigger={trigger}
      titulo={editando ? "Editar espacio" : "Nuevo espacio"}
      descripcion={editando ? `Cambia los datos de ${espacio.nombre}.` : "Registra un espacio que los estudiantes podrán reservar."}
      form={form}
      valoresIniciales={iniciales}
      onEnviar={guardar}
      textoEnviar={editando ? "Guardar cambios" : "Crear espacio"}
      className="sm:max-w-xl"
    >
      <CampoTexto control={form.control} name="nombre" etiqueta="Nombre" placeholder="Ej.: Laboratorio 3" />
      <div className="grid gap-4 sm:grid-cols-2">
        <CampoSelect
          control={form.control}
          name="categoriaId"
          etiqueta="Categoría"
          placeholder="Elige una categoría"
          cargando={!categorias.datos}
          opciones={(categorias.datos ?? []).map((c) => ({ valor: String(c.id), etiqueta: c.nombre }))}
        />
        <CampoSelect
          control={form.control}
          name="encargadoId"
          etiqueta="Encargado"
          placeholder="Elige un encargado"
          cargando={cargandoEncargados && !errorEncargados}
          opciones={encargados.map((u) => ({ valor: String(u.id), etiqueta: u.nombre }))}
          descripcion={
            editando && !cargandoEncargados && !encargadoValido
              ? `${espacio.encargado?.nombre ?? "El encargado actual"} ya no es un encargado activo; elige otro.`
              : "Solo aparecen usuarios activos con rol Encargado."
          }
        />
      </div>
      {(categorias.error || errorEncargados) && (
        <ErrorCarga
          error={categorias.error || errorEncargados}
          onReintentar={() => (categorias.error ? categorias.recargar() : recargar())}
        />
      )}
      <div className="grid gap-4 sm:grid-cols-[8rem_1fr]">
        <CampoTexto control={form.control} name="capacidad" etiqueta="Capacidad" inputMode="numeric" placeholder="30" />
        <CampoTexto control={form.control} name="ubicacion" etiqueta="Ubicación" placeholder="Ej.: Pabellón B, 2.º piso" />
      </div>
      <CampoTexto
        control={form.control}
        name="descripcion"
        etiqueta="Descripción (opcional)"
        multilinea
        rows={3}
        placeholder="Equipamiento, reglas de uso, etc."
      />
    </FormularioDialog>
  );
}
