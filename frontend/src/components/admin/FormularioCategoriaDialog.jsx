"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { FormularioDialog } from "@/components/comun/FormularioDialog";
import { CampoTexto } from "@/components/comun/CamposFormulario";
import { actualizarCategoria, crearCategoria } from "@/lib/categorias";
import { esquemaCategoria } from "@/lib/validaciones/admin";

/** Crear (sin `categoria`) o renombrar una categoría. Un nombre repetido llega como 409 y se muestra en el diálogo. */
export function FormularioCategoriaDialog({ categoria, trigger, onGuardado }) {
  const form = useForm({ resolver: zodResolver(esquemaCategoria), defaultValues: { nombre: "" } });
  const editando = Boolean(categoria);

  async function guardar({ nombre }) {
    const guardada = editando ? await actualizarCategoria(categoria.id, nombre) : await crearCategoria(nombre);
    toast.success(editando ? "Categoría actualizada" : "Categoría creada", { description: guardada.nombre });
    onGuardado?.();
  }

  return (
    <FormularioDialog
      trigger={trigger}
      titulo={editando ? "Editar categoría" : "Nueva categoría"}
      descripcion="Las categorías agrupan los espacios (por ejemplo Aula, Laboratorio o Auditorio)."
      form={form}
      valoresIniciales={{ nombre: categoria?.nombre ?? "" }}
      onEnviar={guardar}
      textoEnviar={editando ? "Guardar cambios" : "Crear categoría"}
    >
      <CampoTexto control={form.control} name="nombre" etiqueta="Nombre" placeholder="Ej.: Laboratorio" autoFocus />
    </FormularioDialog>
  );
}
