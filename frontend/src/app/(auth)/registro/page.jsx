import Link from "next/link";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { RegistroForm } from "@/components/auth/RegistroForm";

export const metadata = {
  title: "Crear cuenta",
  description: "Crea tu cuenta de estudiante para reservar espacios del campus.",
};

export default function RegistroPage() {
  return (
    <Card className="gap-5 rounded-2xl py-8 shadow-elevado">
      <CardHeader className="px-6 sm:px-8">
        <CardTitle className="text-2xl font-bold tracking-tight">Crear cuenta</CardTitle>
        <CardDescription>Regístrate en Openspace como estudiante para reservar espacios.</CardDescription>
      </CardHeader>
      <CardContent className="px-6 sm:px-8">
        <RegistroForm />
      </CardContent>
      <CardFooter className="justify-center px-6 pt-2 text-sm text-muted-foreground sm:px-8">
        ¿Ya tienes cuenta?&nbsp;
        <Link href="/login" className="font-semibold text-primary-strong underline-offset-4 hover:underline">
          Inicia sesión
        </Link>
      </CardFooter>
    </Card>
  );
}
