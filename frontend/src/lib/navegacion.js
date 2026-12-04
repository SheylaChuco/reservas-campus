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

const CALENDARIO = { href: "/calendario", etiqueta: "Calendario", icono: CalendarDays };
const NOTIFICACIONES = { href: "/notificaciones", etiqueta: "Notificaciones", icono: Bell };

const ITEMS_POR_ROL = {
  ESTUDIANTE: [
    { href: "/estudiante", etiqueta: "Panel", icono: LayoutDashboard },
    { href: "/estudiante/reservas/nueva", etiqueta: "Nueva reserva", icono: CalendarPlus },
    { href: "/estudiante/reservas", etiqueta: "Mis reservas", icono: ClipboardList },
    CALENDARIO,
    NOTIFICACIONES,
  ],
  ENCARGADO: [
    { href: "/encargado", etiqueta: "Panel", icono: LayoutDashboard },
    { href: "/encargado/solicitudes", etiqueta: "Solicitudes", icono: Inbox },
    { href: "/encargado/reportes", etiqueta: "Reportes", icono: BarChart3 },
    CALENDARIO,
    NOTIFICACIONES,
  ],
  ADMIN: [
    { href: "/admin", etiqueta: "Panel", icono: LayoutDashboard },
    { href: "/admin/espacios", etiqueta: "Espacios", icono: Building2 },
    { href: "/admin/categorias", etiqueta: "Categorías", icono: Tags },
    { href: "/admin/usuarios", etiqueta: "Usuarios", icono: Users },
    { href: "/admin/reservas", etiqueta: "Reservas", icono: CalendarCheck },
    { href: "/admin/reportes", etiqueta: "Reportes", icono: BarChart3 },
    CALENDARIO,
    NOTIFICACIONES,
  ],
};

export function itemsDeNavegacion(rol) {
  return ITEMS_POR_ROL[rol] ?? [];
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
