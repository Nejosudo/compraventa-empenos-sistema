import { z } from "zod";
import { uuidSchema } from "@/lib/validation";

const emptyToUndefined = (value: unknown) =>
  typeof value === "string" && value.trim() === "" ? undefined : value;

const optionalText = (max: number) =>
  z.preprocess(
    emptyToUndefined,
    z.string().trim().max(max, `Máximo ${max} caracteres.`).optional(),
  );

const emailOptional = z.preprocess(
  emptyToUndefined,
  z
    .string()
    .trim()
    .regex(/^[^\s@]+@[^\s@]+\.[^\s@]+$/, "Ingresa un correo válido.")
    .transform((value) => value.toLowerCase())
    .optional(),
);

const localFields = {
  nombre: z
    .string()
    .trim()
    .min(2, "Mínimo 2 caracteres.")
    .max(120, "Máximo 120 caracteres."),
  nit: optionalText(40),
  direccion: optionalText(200),
  ciudad: optionalText(120),
  departamento: optionalText(120),
  telefono: optionalText(40),
  email: emailOptional,
  zona_horaria: z.string().trim().min(3).max(60).default("America/Bogota"),
  moneda: z
    .string()
    .trim()
    .regex(/^[A-Z]{3}$/, "Usa un código ISO de 3 letras.")
    .default("COP"),
};

export const createLocalSchema = z.object({
  ...localFields,
  admin_email: z
    .string()
    .trim()
    .min(1, "El correo del administrador es obligatorio.")
    .regex(/^[^\s@]+@[^\s@]+\.[^\s@]+$/, "Ingresa un correo válido.")
    .transform((value) => value.toLowerCase()),
  admin_nombres: z.string().trim().min(1, "Obligatorio.").max(120),
  admin_apellidos: z.string().trim().min(1, "Obligatorio.").max(120),
});

export const updateLocalSchema = z.object({
  local_id: uuidSchema,
  ...localFields,
});

export const localStateSchema = z.object({
  local_id: uuidSchema,
  estado: z.enum(["activo", "suspendido", "archivado"]),
});
