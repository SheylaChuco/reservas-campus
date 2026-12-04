"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { AlertaError } from "@/components/comun/AlertaError";
import { useAuth } from "@/context/AuthContext";
import { esquemaRegistro } from "@/lib/validaciones/auth";
import { rutaPanel } from "@/lib/roles";

export function RegistroForm() {
  const router = useRouter();
  const { registrar } = useAuth();
  const [errorApi, setErrorApi] = useState(null);

  const form = useForm({
    resolver: zodResolver(esquemaRegistro),
    defaultValues: { nombre: "", correo: "", password: "", confirmar: "" },
  });

  async function onSubmit({ nombre, correo, password }) {
    setErrorApi(null);
    try {
      const usuario = await registrar({ nombre, correo, password });
      toast.success("Cuenta creada. ¡Bienvenido/a!");
      router.replace(rutaPanel(usuario.rol?.nombre));
    } catch (error) {
      setErrorApi({ mensaje: error.message, status: error.status });
    }
  }

  const enviando = form.formState.isSubmitting;

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} noValidate className="space-y-5">
        <AlertaError mensaje={errorApi?.mensaje} status={errorApi?.status} />

        <FormField
          control={form.control}
          name="nombre"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Nombre completo</FormLabel>
              <FormControl>
                <Input autoComplete="name" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="correo"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Correo</FormLabel>
              <FormControl>
                <Input type="email" autoComplete="email" placeholder="tu.correo@campus.edu" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <div className="grid gap-5 sm:grid-cols-2">
          <FormField
            control={form.control}
            name="password"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Contraseña</FormLabel>
                <FormControl>
                  <Input type="password" autoComplete="new-password" {...field} />
                </FormControl>
                <FormDescription>Mínimo 8 caracteres.</FormDescription>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="confirmar"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Confirmar contraseña</FormLabel>
                <FormControl>
                  <Input type="password" autoComplete="new-password" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>

        <Button type="submit" size="lg" className="w-full" disabled={enviando}>
          {enviando && <Loader2 className="animate-spin" aria-hidden="true" />}
          {enviando ? "Creando cuenta..." : "Crear cuenta"}
        </Button>
      </form>
    </Form>
  );
}
