import Link from "next/link";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { LoginForm } from "@/components/auth/LoginForm";

export const metadata = {
  title: "Iniciar sesión",
  description: "Ingresa a Openspace con tu correo y contraseña para reservar espacios del campus.",
};

export default function LoginPage() {
  return (
    <Card className="gap-5 rounded-2xl py-8 shadow-elevado">
      <CardHeader className="px-6 sm:px-8">
        <CardTitle className="text-2xl font-bold tracking-tight">Iniciar sesión</CardTitle>
        <CardDescription>Te damos la bienvenida a Openspace. Ingresa con tu correo y contraseña.</CardDescription>
      </CardHeader>
      <CardContent className="px-6 sm:px-8">
        <LoginForm />
      </CardContent>
      <CardFooter className="justify-center px-6 pt-2 text-sm text-muted-foreground sm:px-8">
        ¿No tienes cuenta?&nbsp;
        <Link href="/registro" className="font-semibold text-primary-strong underline-offset-4 hover:underline">
          Regístrate
        </Link>
      </CardFooter>
    </Card>
  );
}
