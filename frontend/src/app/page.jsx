import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { leerSesionDeToken } from "@/lib/jwt";
import { rutaPanel } from "@/lib/roles";

export const metadata = {
  title: "Inicio",
  description: "Te llevamos a tu panel o al inicio de sesión.",
};

// El middleware ya redirige "/". Esto queda como respaldo por si no se ejecuta.
export default async function Inicio() {
  const token = (await cookies()).get("token")?.value;
  const sesion = leerSesionDeToken(token);
  redirect(sesion ? rutaPanel(sesion.rol) : "/login");
}
