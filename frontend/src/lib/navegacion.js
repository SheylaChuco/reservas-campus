import {
  BarChart3,
  Bell,
  Building2,
  CalendarCheck,
  CalendarDays,
  CalendarPlus,
  ClipboardList,
  Inbox,
  LayoutDashboard,
  Tags,
  Users,
} from "lucide-react";
import { rutaPanel } from "@/lib/roles";

// `descripcion` se usa en las tarjetas de accesos rápidos de los paneles.
const CALENDARIO = {
  href: "/calendario",
  etiqueta: "Calendario",
  icono: CalendarDays,
  descripcion: "Mira qué horarios están ocupados en cada espacio.",
};
const NOTIFICACIONES = {
  href: "/notificaciones",
  etiqueta: "Notificaciones",
  icono: Bell,
  descripcion: "Avisos sobre tus reservas y solicitudes.",
};

const ITEMS_POR_ROL = {
  ESTUDIANTE: [
    { href: "/estudiante", etiqueta: "Panel", icono: LayoutDashboard },
    {
      href: "/estudiante/reservas/nueva",
      etiqueta: "Nueva reserva",
      icono: CalendarPlus,
      descripcion: "Elige un espacio, el día y el horario.",
    },
    {
      href: "/estudiante/reservas",
      etiqueta: "Mis reservas",
      icono: ClipboardList,
      descripcion: "Revisa el estado de tus solicitudes.",
    },
    CALENDARIO,
    NOTIFICACIONES,
  ],
  ENCARGADO: [
    { href: "/encargado", etiqueta: "Panel", icono: LayoutDashboard },
    {
      href: "/encargado/solicitudes",
      etiqueta: "Solicitudes",
      icono: Inbox,
      descripcion: "Aprueba o rechaza las reservas de tus espacios.",
    },
    {
      href: "/encargado/reportes",
      etiqueta: "Reportes",
      icono: BarChart3,
      descripcion: "Uso de tus espacios en gráficos.",
    },
    CALENDARIO,
    NOTIFICACIONES,
  ],
  ADMIN: [
    { href: "/admin", etiqueta: "Panel", icono: LayoutDashboard },
    { href: "/admin/espacios", etiqueta: "Espacios", icono: Building2, descripcion: "Crea, edita y desactiva espacios." },
    { href: "/admin/categorias", etiqueta: "Categorías", icono: Tags, descripcion: "Organiza los tipos de espacio." },
    { href: "/admin/usuarios", etiqueta: "Usuarios", icono: Users, descripcion: "Cuentas, roles y accesos." },
    {
      href: "/admin/reservas",
      etiqueta: "Reservas",
      icono: CalendarCheck,
      descripcion: "Solicitudes pendientes de todo el campus.",
    },
    { href: "/admin/reportes", etiqueta: "Reportes", icono: BarChart3, descripcion: "Estadísticas de uso del campus." },
    CALENDARIO,
    NOTIFICACIONES,
  ],
};

export function itemsDeNavegacion(rol) {
  return ITEMS_POR_ROL[rol] ?? [];
}

/** Ítems para los accesos rápidos del panel (todos menos el propio panel). */
export function accesosRapidos(rol) {
  return itemsDeNavegacion(rol).filter((item) => item.descripcion);
}

// href del ítem activo: el que coincide con la ruta actual de forma más específica
// (así /estudiante/reservas/nueva no marca también "Mis reservas" ni "Panel").
export function hrefActivo(items, pathname) {
  let mejor = null;
  for (const { href } of items) {
    const coincide = pathname === href || pathname.startsWith(`${href}/`);
    if (coincide && (!mejor || href.length > mejor.length)) mejor = href;
  }
  return mejor;
}

/**
 * Migas de la ruta actual: [{ etiqueta, href }]. Empieza en "Inicio" (el panel del rol) y agrega
 * cada tramo de la URL que corresponde a un ítem del menú. Ej.: /estudiante/reservas/nueva ->
 * Inicio › Mis reservas › Nueva reserva.
 */
export function migasDe(pathname, rol) {
  const inicio = rutaPanel(rol);
  const migas = [{ etiqueta: "Inicio", href: inicio }];
  if (!pathname || pathname === inicio) return migas;

  const items = itemsDeNavegacion(rol);
  const partes = pathname.split("/").filter(Boolean);
  for (let i = 1; i <= partes.length; i += 1) {
    const ruta = `/${partes.slice(0, i).join("/")}`;
    if (ruta === inicio) continue;
    const item = items.find((it) => it.href === ruta);
    if (item) migas.push({ etiqueta: item.etiqueta, href: item.href });
  }
  return migas;
}
