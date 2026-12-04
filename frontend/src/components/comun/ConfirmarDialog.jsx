"use client";

import { useState } from "react";
import { Loader2 } from "lucide-react";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { AlertaError } from "@/components/comun/AlertaError";

/**
 * Diálogo de confirmación reutilizable.
 * `onConfirmar` puede ser async: mientras corre, el botón muestra "Procesando..."; si termina bien
 * el diálogo se cierra, y si lanza un error su mensaje se muestra dentro del diálogo.
 */
export function ConfirmarDialog({
  trigger,
  titulo,
  descripcion,
  textoConfirmar = "Confirmar",
  textoCancelar = "Volver",
  variante = "default",
  onConfirmar,
}) {
  const [abierto, setAbierto] = useState(false);
  const [procesando, setProcesando] = useState(false);
  const [error, setError] = useState(null);

  function cambiarAbierto(valor) {
    if (procesando) return;
    setAbierto(valor);
    if (!valor) setError(null);
  }

  async function confirmar(evento) {
    evento.preventDefault(); // Que el diálogo no se cierre solo antes de terminar.
    setProcesando(true);
    setError(null);
    try {
      await onConfirmar();
      setAbierto(false);
    } catch (e) {
      setError({ mensaje: e.message, status: e.status });
    } finally {
      setProcesando(false);
    }
  }

  return (
    <AlertDialog open={abierto} onOpenChange={cambiarAbierto}>
      <AlertDialogTrigger asChild>{trigger}</AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>{titulo}</AlertDialogTitle>
          {descripcion && <AlertDialogDescription>{descripcion}</AlertDialogDescription>}
        </AlertDialogHeader>
        <AlertaError mensaje={error?.mensaje} status={error?.status} />
        <AlertDialogFooter>
          <AlertDialogCancel disabled={procesando}>{textoCancelar}</AlertDialogCancel>
          <AlertDialogAction variant={variante} onClick={confirmar} disabled={procesando}>
            {procesando && <Loader2 className="animate-spin" aria-hidden="true" />}
            {procesando ? "Procesando..." : textoConfirmar}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
