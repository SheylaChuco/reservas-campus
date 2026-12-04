import { NextResponse } from "next/server";
import { leerSesionDeToken } from "@/lib/jwt";
import { PREFIJOS_POR_ROL, rutaPanel } from "@/lib/roles";

/*
  Este middleware NO es la seguridad real: solo lee el payload del JWT sin verificar
  la firma (aquí no está JWT_SECRET) para redirigir y no mostrar pantallas que no
  corresponden. Alguien podría fabricar una cookie y ver la "cáscara" de una pantalla,
  pero el API rechaza cualquier petición con un token inválido o con un rol sin permiso.
*/

const RUTAS_DE_INVITADO = ["/login", "/registro"];
const RUTAS_CON_SESION = ["/calendario", "/notificaciones"];

function coincide(pathname, ruta) {
  return pathname === ruta || pathname.startsWith(`${ruta}/`);
}

function redirigir(request, ruta, { borrarCookie = false } = {}) {
  const respuesta = NextResponse.redirect(new URL(ruta, request.url));
  if (borrarCookie) respuesta.cookies.delete("token");
  return respuesta;
}

export function middleware(request) {
  const { pathname } = request.nextUrl;
  const token = request.cookies.get("token")?.value;
  const sesion = leerSesionDeToken(token); // null si no hay token o está vencido
  const tokenVencido = Boolean(token) && !sesion;

  // Raíz: al panel del rol o al login
  if (pathname === "/") {
    return redirigir(request, sesion ? rutaPanel(sesion.rol) : "/login", { borrarCookie: tokenVencido });
  }

  // Login y registro: si ya hay sesión, al panel del rol
  if (RUTAS_DE_INVITADO.some((ruta) => coincide(pathname, ruta))) {
    if (sesion) return redirigir(request, rutaPanel(sesion.rol));
    if (tokenVencido) {
      const respuesta = NextResponse.next();
      respuesta.cookies.delete("token");
      return respuesta;
    }
    return NextResponse.next();
  }

  // Desde aquí todas las rutas requieren sesión
  if (!sesion) return redirigir(request, "/login", { borrarCookie: tokenVencido });

  if (RUTAS_CON_SESION.some((ruta) => coincide(pathname, ruta))) {
    return NextResponse.next();
  }

  // Rutas por rol: si el rol no coincide, al panel de su propio rol
  const seccion = PREFIJOS_POR_ROL.find(({ prefijo }) => coincide(pathname, prefijo));
  if (seccion && seccion.rol !== sesion.rol) {
    return redirigir(request, rutaPanel(sesion.rol));
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/",
    "/login",
    "/registro",
    "/calendario/:path*",
    "/notificaciones/:path*",
    "/estudiante/:path*",
    "/encargado/:path*",
    "/admin/:path*",
  ],
};
