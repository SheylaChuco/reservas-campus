import Link from "next/link";
import { CalendarCheck2 } from "lucide-react";
import { cn } from "@/lib/utils";

export function Marca({ href = "/", className }) {
  return (
    <Link
      href={href}
      className={cn(
        "flex items-center gap-2.5 rounded-lg font-semibold text-foreground outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50",
        className,
      )}
    >
      <span className="grid size-9 place-items-center rounded-lg bg-primary text-primary-foreground shadow-sm">
        <CalendarCheck2 className="size-5" aria-hidden="true" />
      </span>
      <span className="leading-tight">
        Reservas
        <span className="block text-xs font-medium text-muted-foreground">Espacios del campus</span>
      </span>
    </Link>
  );
}
