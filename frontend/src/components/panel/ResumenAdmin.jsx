"use client";

import { Bell, Building2, CalendarClock, Users } from "lucide-react";
import { TarjetaEstadistica } from "@/components/panel/TarjetaEstadistica";
import { useCarga } from "@/hooks/useCarga";
import { listarEspacios } from "@/lib/espacios";
import { contarNoLeidas } from "@/lib/notificaciones";
import { listarPendientes } from "@/lib/reservas";
import { listarUsuarios } from "@/lib/usuarios";

// Cada tarjeta pide una sola fila (limit=1) y usa el `total` de la respuesta.
const TARJETAS = [
  {
    clave: "espacios",
    etiqueta: "Espacios activos",
    href: "/admin/espacios",
    icono: Building2,
    cargar: (signal) => listarEspacios({ limit: 1, signal }).then((r) => r.total),
  },
  {
    clave: "usuarios",
    etiqueta: "Usuarios",
    href: "/admin/usuarios",
    icono: Users,
    cargar: (signal) => listarUsuarios({ limit: 1, signal }).then((r) => r.total),
  },
  {
    clave: "pendientes",
    etiqueta: "Reservas pendientes",
    href: "/admin/reservas",
    icono: CalendarClock,
    cargar: (signal) => listarPendientes({ limit: 1, signal }).then((r) => r.total),
  },
  {
    clave: "notificaciones",
    etiqueta: "Notificaciones sin leer",
    href: "/notificaciones",
    icono: Bell,
    cargar: (signal) => contarNoLeidas({ signal }).then((r) => r.total),
  },
];

function Estadistica({ clave, cargar, ...props }) {
  const { datos, error, recargar } = useCarga(clave, cargar);
  return <TarjetaEstadistica {...props} valor={datos} error={error && datos === null} onReintentar={recargar} />;
}

export function ResumenAdmin() {
  return (
    <section aria-label="Resumen" className="entrada-escalonada mb-10 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {TARJETAS.map((t) => (
        <Estadistica key={t.clave} {...t} />
      ))}
    </section>
  );
}
