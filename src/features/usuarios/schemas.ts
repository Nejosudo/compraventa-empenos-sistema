import { z } from "zod";
import { uuidSchema } from "@/lib/validation";
import { ROLES } from "@/types/domain";

const emptyToUndefined = (value: unknown) =>
  value === null ||
  value === undefined ||
  (typeof value === "string" && value.trim() === "")
    ? undefined
    : value;

const email = z
  .string()
  .trim()
  .min(1, "El correo es obligatorio.")
  .max(254, "El correo es demasiado largo.")
  .regex(/^[^\s@]+@[^\s@]+\.[^\s@]+$/, "Ingresa un correo válido.")
  .transform((value) => value.toLowerCase());

const nombre = z
  .string()
  .trim()
  .min(1, "Este campo es obligatorio.")
  .max(120, "Máximo 120 caracteres.");

const optionalText = (max: number) =>
  z.preprocess(
    emptyToUndefined,
    z.string().trim().max(max, `Máximo ${max} caracteres.`).optional(),
  );

export const createUserSchema = z.object({
  email,
  nombres: nombre,
  apellidos: nombre,
  documento: optionalText(40),
  telefono: optionalText(40),
  rol: z.enum(ROLES),
  local_id: z.preprocess(emptyToUndefined, uuidSchema.optional()),
});

export const updateUserSchema = z.object({
  perfil_id: uuidSchema,
  nombres: nombre,
  apellidos: nombre,
  documento: optionalText(40),
  telefono: optionalText(40),
  rol: z.enum(ROLES).optional(),
  activo: z.preprocess(
    (value) =>
      value === undefined || value === null || value === ""
        ? undefined
        : value === "true",
    z.boolean().optional(),
  ),
});

export const resetUserSchema = z.object({
  perfil_id: uuidSchema,
});

export type CreateUserInput = z.infer<typeof createUserSchema>;
export type UpdateUserInput = z.infer<typeof updateUserSchema>;
