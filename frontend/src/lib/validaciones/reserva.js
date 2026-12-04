import { z } from "zod";
import { hoyTexto, yaPaso } from "@/lib/fechas";

export const esquemaReserva = z
  .object({
    espacioId: z.string().min(1, "Elige un espacio"),
    fecha: z
      .string()
      .min(1, "Elige una fecha")
      .regex(/^\d{4}-\d{2}-\d{2}$/, "Ingresa una fecha válida")
      .refine((fecha) => fecha >= hoyTexto(), "No puedes reservar en un día que ya pasó"),
    horaInicio: z.string().min(1, "Elige la hora de inicio"),
    horaFin: z.string().min(1, "Elige la hora de fin"),
    motivo: z.string().trim().min(1, "Cuéntanos para qué necesitas el espacio"),
  })
  .refine((d) => !d.horaInicio || !d.horaFin || d.horaFin > d.horaInicio, {
    message: "La hora de fin debe ser posterior a la de inicio",
    path: ["horaFin"],
  })
  .refine((d) => !d.fecha || !d.horaInicio || d.fecha !== hoyTexto() || !yaPaso(d.fecha, d.horaInicio), {
    message: "Esa hora ya pasó; elige una hora posterior",
    path: ["horaInicio"],
  });

export const esquemaRechazo = z.object({
  motivoRechazo: z.string().trim().min(1, "Escribe el motivo del rechazo"),
});
