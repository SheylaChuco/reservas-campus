import Link from "next/link";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { LoginForm } from "@/components/auth/LoginForm";

export const metadata = {
  title: "Iniciar sesión",
  description: "Ingresa con tu correo y contraseña para reservar espacios del campus.",
};

export default function LoginPage() {
  return (
    <Card className="shadow-md">
      <CardHeader>
        <CardTitle className="text-2xl">Iniciar sesión</CardTitle>
        <CardDescription>Ingresa con tu correo y contraseña.</CardDescription>
      </CardHeader>
      <CardContent>
        <LoginForm />
      </CardContent>
      <CardFooter className="justify-center text-sm text-muted-foreground">
        ¿No tienes cuenta?&nbsp;
        <Link href="/registro" className="font-semibold text-primary-strong underline-offset-4 hover:underline">
          Regístrate
        </Link>
      </CardFooter>
    </Card>
  );
}
