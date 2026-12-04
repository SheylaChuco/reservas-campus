"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { AlertaError } from "@/components/comun/AlertaError";
import { useAuth } from "@/context/AuthContext";
import { esquemaLogin } from "@/lib/validaciones/auth";
import { rutaPanel } from "@/lib/roles";

export function LoginForm() {
  const router = useRouter();
  const { login } = useAuth();
  const [errorApi, setErrorApi] = useState(null);

  const form = useForm({
    resolver: zodResolver(esquemaLogin),
    defaultValues: { correo: "", password: "" },
  });

  async function onSubmit({ correo, password }) {
    setErrorApi(null);
    try {
      const usuario = await login(correo, password);
      toast.success(`¡Hola, ${usuario.nombre}!`);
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

        <FormField
          control={form.control}
          name="password"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Contraseña</FormLabel>
              <FormControl>
                <Input type="password" autoComplete="current-password" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <Button type="submit" size="lg" className="w-full" disabled={enviando}>
          {enviando && <Loader2 className="animate-spin" aria-hidden="true" />}
          {enviando ? "Ingresando..." : "Iniciar sesión"}
        </Button>
      </form>
    </Form>
  );
}
