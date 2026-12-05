"use client";

import { Pencil, Plus, Tags } from "lucide-react";
import { Button } from "@/components/ui/button";
import { PageHeader } from "@/components/layout/PageHeader";
import { EstadoVacio } from "@/components/comun/EstadoVacio";
import { TablaListado } from "@/components/comun/TablaListado";
import { FormularioCategoriaDialog } from "@/components/admin/FormularioCategoriaDialog";
import { useCategorias } from "@/hooks/useDatosAdmin";

export function GestionCategorias() {
  const categorias = useCategorias(); // GET /categorias devuelve un arreglo (sin paginar)
  const { recargar } = categorias;

  const columnas = [
    {
      clave: "nombre",
      titulo: "Nombre",
      celda: (c) => (
        <span className="flex items-center gap-2 font-medium">
          <Tags className="size-4 text-primary" aria-hidden="true" />
          {c.nombre}
        </span>
      ),
    },
    {
      clave: "acciones",
      titulo: <span className="sr-only">Acciones</span>,
      className: "text-right",
      celda: (c) => (
        <FormularioCategoriaDialog
          categoria={c}
          onGuardado={recargar}
          trigger={
            <Button variant="ghost" size="sm" aria-label={`Editar ${c.nombre}`}>
              <Pencil aria-hidden="true" />
              Editar
            </Button>
          }
        />
      ),
    },
  ];

  const botonNueva = (
    <FormularioCategoriaDialog
      onGuardado={recargar}
      trigger={
        <Button>
          <Plus aria-hidden="true" />
          Nueva categoría
        </Button>
      }
    />
  );

  return (
    <section className="animate-fade-in">
      <PageHeader titulo="Categorías" descripcion="Tipos de espacio con los que se clasifican los espacios del campus.">
        {botonNueva}
      </PageHeader>
      <div className="max-w-2xl">
        <TablaListado
          titulo="Categorías"
          columnas={columnas}
          listado={categorias}
          etiquetaTotal={(n) => (n === 1 ? "1 categoría" : `${n} categorías`)}
          vacio={
            <EstadoVacio icono={Tags} titulo="Aún no hay categorías" texto="Crea la primera para poder registrar espacios." />
          }
        />
      </div>
    </section>
  );
}
