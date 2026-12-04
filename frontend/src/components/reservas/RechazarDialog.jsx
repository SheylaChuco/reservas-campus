"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2, XCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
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
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { AlertaError } from "@/components/comun/AlertaError";
import { esquemaRechazo } from "@/lib/validaciones/reserva";

/** Botón "Rechazar" que abre un diálogo con el motivo obligatorio. `onRechazar(motivo)` es async. */
export function RechazarDialog({ descripcion, onRechazar }) {
  const [abierto, setAbierto] = useState(false);
  const [errorApi, setErrorApi] = useState(null);
  const form = useForm({ resolver: zodResolver(esquemaRechazo), defaultValues: { motivoRechazo: "" } });
  const enviando = form.formState.isSubmitting;

  function cambiarAbierto(valor) {
    if (enviando) return;
    setAbierto(valor);
    if (!valor) {
      form.reset();
      setErrorApi(null);
    }
  }

  async function onSubmit({ motivoRechazo }) {
    setErrorApi(null);
    try {
      await onRechazar(motivoRechazo);
      setAbierto(false);
      form.reset();
    } catch (error) {
      setErrorApi({ mensaje: error.message, status: error.status });
    }
  }

  return (
    <Dialog open={abierto} onOpenChange={cambiarAbierto}>
      <DialogTrigger asChild>
        <Button variant="outline" className="text-red-700 hover:bg-red-50 hover:text-red-800">
          <XCircle aria-hidden="true" />
          Rechazar
        </Button>
      </DialogTrigger>
      <DialogContent>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} noValidate className="space-y-4">
            <DialogHeader>
              <DialogTitle>Rechazar solicitud</DialogTitle>
              {descripcion && <DialogDescription>{descripcion}</DialogDescription>}
            </DialogHeader>

            <FormField
              control={form.control}
              name="motivoRechazo"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Motivo del rechazo</FormLabel>
                  <FormControl>
                    <Textarea
                      rows={3}
                      placeholder="Ej.: El laboratorio estará en mantenimiento ese día."
                      {...field}
                    />
                  </FormControl>
                  <p className="text-xs text-muted-foreground">El estudiante verá este mensaje.</p>
                  <FormMessage />
                </FormItem>
              )}
            />

            <AlertaError mensaje={errorApi?.mensaje} status={errorApi?.status} />

            <DialogFooter>
              <DialogClose asChild>
                <Button type="button" variant="outline" disabled={enviando}>
                  Volver
                </Button>
              </DialogClose>
              <Button type="submit" variant="destructive" disabled={enviando}>
                {enviando && <Loader2 className="animate-spin" aria-hidden="true" />}
                {enviando ? "Rechazando..." : "Rechazar solicitud"}
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
