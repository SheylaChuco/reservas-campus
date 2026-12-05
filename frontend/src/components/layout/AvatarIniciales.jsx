import { cn } from "@/lib/utils";

/** "María Fernanda Pérez" -> "MP" (primera letra del primer y del último nombre). */
export function iniciales(nombre = "") {
  const partes = nombre.trim().split(/\s+/).filter(Boolean);
  if (partes.length === 0) return "?";
  const primera = partes[0][0];
  const ultima = partes.length > 1 ? partes[partes.length - 1][0] : "";
  return `${primera}${ultima}`.toUpperCase();
}

/** Círculo con las iniciales del usuario. */
export function AvatarIniciales({ nombre, className }) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        "grid size-9 shrink-0 place-items-center rounded-full bg-gradient-to-br from-teal-400 to-teal-600 text-sm font-semibold text-white shadow-sm",
        className,
      )}
    >
      {iniciales(nombre)}
    </span>
  );
}
