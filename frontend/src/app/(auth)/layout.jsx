import Image from "next/image";
import { CalendarSearch, LayoutGrid, Send } from "lucide-react";
import { Marca } from "@/components/layout/Marca";

const BENEFICIOS = [
  { icono: CalendarSearch, texto: "Consulta disponibilidad en tiempo real" },
  { icono: Send, texto: "Solicita y recibe respuesta rápido" },
  { icono: LayoutGrid, texto: "Todo en un solo lugar" },
];

// Marco de login y registro (estático; los formularios son componentes cliente).
// Escritorio: imagen del campus a la izquierda y formulario a la derecha.
// Celular: solo el formulario, con una franja de degradado teal y el logo arriba.
export default function AuthLayout({ children }) {
  return (
    <main className="min-h-dvh bg-background lg:grid lg:grid-cols-2">
      {/* Panel izquierdo (escritorio). El fondo teal queda de base si la imagen no carga. */}
      <aside className="relative hidden overflow-hidden bg-teal-800 text-white lg:flex lg:flex-col lg:justify-between lg:p-12 xl:p-16">
        <Image
          src="/images/campus-hero.jpg"
          alt=""
          fill
          priority
          sizes="50vw"
          className="object-cover"
        />
        <div aria-hidden="true" className="absolute inset-0 bg-gradient-to-br from-teal-950/90 via-teal-900/80 to-teal-700/60" />

        <div className="relative animate-entrada">
          <Marca variante="blanco" alto={40} href="/login" prioridad />
        </div>

        <div className="relative max-w-lg space-y-10">
          <h2 className="animate-entrada text-4xl leading-tight font-bold tracking-tight xl:text-5xl">
            Aparta tu espacio en el campus en minutos
          </h2>
          <ul className="entrada-escalonada space-y-4">
            {BENEFICIOS.map(({ icono: Icono, texto }) => (
              <li key={texto} className="flex items-center gap-4">
                <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-white/12 ring-1 ring-white/20 backdrop-blur-sm">
                  <Icono className="size-5 text-teal-200" aria-hidden="true" />
                </span>
                <span className="text-lg font-medium text-teal-50">{texto}</span>
              </li>
            ))}
          </ul>
        </div>

        <p className="relative text-sm text-teal-100/70">Openspace · Reservas de espacios del campus</p>
      </aside>

      {/* Formulario */}
      <section className="flex min-h-dvh flex-col lg:min-h-0">
        <div className="bg-gradient-to-br from-teal-600 to-teal-800 px-6 pt-8 pb-20 lg:hidden">
          <Marca variante="blanco" alto={34} href="/login" prioridad />
          <p className="mt-2 text-sm text-teal-100/90">Reservas de espacios del campus</p>
        </div>
        <div className="-mt-12 flex flex-1 items-start justify-center px-4 pb-10 lg:mt-0 lg:items-center lg:px-10 lg:py-12">
          <div className="w-full max-w-md animate-entrada">{children}</div>
        </div>
      </section>
    </main>
  );
}
