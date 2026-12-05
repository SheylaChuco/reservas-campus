/**
 * Encabezado de cada pantalla: título, descripción opcional y acciones a la derecha.
 * Las acciones se pasan con `acciones` o como hijos.
 */
export function PageHeader({ titulo, descripcion, acciones, children }) {
  const botones = acciones ?? children;
  return (
    <div className="mb-8 flex animate-entrada flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div className="min-w-0">
        <h1 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">{titulo}</h1>
        {descripcion && <p className="mt-1.5 max-w-2xl text-muted-foreground">{descripcion}</p>}
      </div>
      {botones && <div className="flex shrink-0 flex-wrap gap-2">{botones}</div>}
    </div>
  );
}
