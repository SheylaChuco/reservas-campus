import { z } from "zod";

const correo = z
  .string()
  .trim()
  .min(1, "Ingresa tu correo")
  .regex(/^[^\s@]+@[^\s@]+\.[^\s@]+$/, "Ingresa un correo válido");

export const esquemaLogin = z.object({
  correo,
  password: z.string().min(1, "Ingresa tu contraseña"),
});

export const esquemaRegistro = z
  .object({
    nombre: z.string().trim().min(1, "Ingresa tu nombre"),
    correo,
    password: z.string().min(8, "La contraseña debe tener al menos 8 caracteres"),
    confirmar: z.string().min(1, "Repite la contraseña"),
  })
  .refine((datos) => datos.password === datos.confirmar, {
    message: "Las contraseñas no coinciden",
    path: ["confirmar"],
  });
