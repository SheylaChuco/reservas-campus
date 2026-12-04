import Link from "next/link";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { RegistroForm } from "@/components/auth/RegistroForm";

export const metadata = {
  title: "Crear cuenta",
  description: "Crea tu cuenta de estudiante para reservar espacios del campus.",
};

export default function RegistroPage() {
  return (
    <Card className="shadow-md">
      <CardHeader>
        <CardTitle className="text-2xl">Crear cuenta</CardTitle>
        <CardDescription>Regístrate como estudiante para reservar espacios.</CardDescription>
      </CardHeader>
      <CardContent>
        <RegistroForm />
      </CardContent>
      <CardFooter className="justify-center text-sm text-muted-foreground">
        ¿Ya tienes cuenta?&nbsp;
        <Link href="/login" className="font-semibold text-primary-strong underline-offset-4 hover:underline">
          Inicia sesión
        </Link>
      </CardFooter>
    </Card>
  );
}
