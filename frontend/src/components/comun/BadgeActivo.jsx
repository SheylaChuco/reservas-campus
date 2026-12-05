import { Badge } from "@/components/ui/badge";

/** Badge "Activo" (teal) o "Inactivo" (gris). */
export function BadgeActivo({ activo }) {
  return activo ? (
    <Badge variant="outline" className="border-primary-softer bg-primary-soft text-primary-strong">
      Activo
    </Badge>
  ) : (
    <Badge variant="outline" className="border-gray-200 bg-gray-100 text-gray-700">
      Inactivo
    </Badge>
  );
}
