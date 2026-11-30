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

export const localSettingsSchema = z.object({
  local_id: uuidSchema,
  nombre: z.string().trim().min(2).max(120),
  nit: optionalText(40),
  direccion: optionalText(200),
  ciudad: optionalText(120),
  departamento: optionalText(120),
  telefono: optionalText(40),
  email: emailOptional,
  zona_horaria: z.string().trim().min(3).max(60),
  moneda: z
    .string()
    .trim()
    .regex(/^[A-Z]{3}$/, "Usa un código ISO de 3 letras."),
});

export const parametroSchema = z.object({
  clave: z
    .string()
    .trim()
    .regex(/^[a-z][a-z0-9_]{1,63}$/, "Usa minúsculas, números y guion bajo."),
  tipo: z.enum(["string", "number", "boolean", "date", "json"]),
  grupo: z.enum(["operacion", "seguridad", "documentos", "finanzas"]),
  valor: z.string().trim().min(1, "El valor es obligatorio."),
  descripcion: optionalText(200),
});

export const consecutivoSchema = z.object({
  local_id: uuidSchema,
  tipo: z
    .string()
    .trim()
    .regex(/^[a-z][a-z0-9_]{1,63}$/, "Usa minúsculas, números y guion bajo."),
  prefijo: z.string().trim().max(12, "Máximo 12 caracteres."),
  longitud: z.coerce.number().int().min(1).max(12),
  ultimo_numero: z.coerce.number().int().min(0),
  anio: z.coerce.number().int().min(2000).max(2100),
});
