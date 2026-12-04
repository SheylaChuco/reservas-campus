import { Marca } from "@/components/layout/Marca";

// Marco de login y registro: es estático (se prerenderiza); los formularios son componentes cliente.
export default function AuthLayout({ children }) {
  return (
    <main className="relative grid min-h-dvh place-items-center overflow-hidden px-4 py-10">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-80 bg-gradient-to-b from-primary-softer/70 to-transparent"
      />
      <div className="w-full max-w-md animate-fade-in">
        <Marca className="mx-auto mb-8 w-fit" href="/login" />
        {children}
      </div>
    </main>
  );
}
