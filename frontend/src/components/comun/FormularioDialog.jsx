"use client";

import { useState } from "react";
import { Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Form } from "@/components/ui/form";
import { AlertaError } from "@/components/comun/AlertaError";
import { cn } from "@/lib/utils";

/**
 * Diálogo con un formulario de react-hook-form.
 * - `form`: instancia de useForm; al abrir se reinicia con `valoresIniciales`.
 * - `onEnviar(valores)` es async: si termina bien el diálogo se cierra; si lanza un error
 *   (por ejemplo un 409 del API), su mensaje se muestra dentro del diálogo.
 */
export function FormularioDialog({
  trigger,
  titulo,
  descripcion,
  form,
  valoresIniciales,
  onEnviar,
  textoEnviar = "Guardar",
  textoEnviando = "Guardando...",
  className,
  children,
}) {
  const [abierto, setAbierto] = useState(false);
  const [errorApi, setErrorApi] = useState(null);
  const enviando = form.formState.isSubmitting;

  function cambiarAbierto(valor) {
    if (enviando) return;
    if (valor) {
      form.reset(valoresIniciales);
      setErrorApi(null);
    }
    setAbierto(valor);
  }

  async function enviar(valores) {
    setErrorApi(null);
    try {
      await onEnviar(valores);
      setAbierto(false);
    } catch (error) {
      setErrorApi({ mensaje: error.message, status: error.status });
    }
  }

  return (
    <Dialog open={abierto} onOpenChange={cambiarAbierto}>
      <DialogTrigger asChild>{trigger}</DialogTrigger>
      <DialogContent className={cn("max-h-[90dvh] overflow-y-auto", className)}>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(enviar)} noValidate className="space-y-4">
            <DialogHeader>
              <DialogTitle>{titulo}</DialogTitle>
              {descripcion && <DialogDescription>{descripcion}</DialogDescription>}
            </DialogHeader>
            {children}
            <AlertaError mensaje={errorApi?.mensaje} status={errorApi?.status} />
            <DialogFooter>
              <DialogClose asChild>
                <Button type="button" variant="outline" disabled={enviando}>
                  Cancelar
                </Button>
              </DialogClose>
              <Button type="submit" disabled={enviando}>
                {enviando && <Loader2 className="animate-spin" aria-hidden="true" />}
                {enviando ? textoEnviando : textoEnviar}
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
