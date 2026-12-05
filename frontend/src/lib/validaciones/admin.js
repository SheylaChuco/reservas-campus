import { z } from "zod";

const obligatorio = (mensaje) => z.string().trim().min(1, mensaje);

export const esquemaEspacio = z.object({
  nombre: obligatorio("Ingresa el nombre del espacio"),
  categoriaId: z.string().min(1, "Elige una categoría"),
  encargadoId: z.string().min(1, "Elige un encargado"),
  capacidad: z
    .string()
    .trim()
    .min(1, "Ingresa la capacidad")
    .regex(/^\d+$/, "La capacidad debe ser un número entero")
    .refine((v) => Number(v) > 0, "La capacidad debe ser mayor a 0"),
  ubicacion: obligatorio("Ingresa la ubicación"),
  descripcion: z.string().trim().optional(),
});

export const esquemaCategoria = z.object({
  nombre: obligatorio("Ingresa el nombre de la categoría"),
});

export const esquemaNuevoUsuario = z.object({
  nombre: obligatorio("Ingresa el nombre"),
  correo: z
    .string()
    .trim()
    .min(1, "Ingresa el correo")
    .regex(/^[^\s@]+@[^\s@]+\.[^\s@]+$/, "Ingresa un correo válido"),
  password: z.string().min(8, "La contraseña debe tener al menos 8 caracteres"),
  rolId: z.string().min(1, "Elige un rol"),
});

export const esquemaCambioRol = z.object({
  rolId: z.string().min(1, "Elige un rol"),
});
