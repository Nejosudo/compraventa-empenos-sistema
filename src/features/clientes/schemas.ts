import { z } from "zod";
import { uuidSchema } from "@/lib/validation";

const emptyToUndefined = (value: unknown) =>
  value === null ||
  value === undefined ||
  (typeof value === "string" && value.trim() === "")
    ? undefined
    : value;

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
    .optional(),
);

export const TIPOS_DOCUMENTO = [
  "CC",
  "CE",
  "NIT",
  "pasaporte",
  "TI",
  "otro",
] as const;
export const TIPOS_CLIENTE = [
  "comprador",
  "vendedor",
  "empenante",
  "ahorrador",
  "mixto",
] as const;

const clientFields = {
  tipo_documento: z.enum(TIPOS_DOCUMENTO),
  documento: z
    .string()
    .trim()
    .min(3, "Mínimo 3 caracteres.")
    .max(40, "Máximo 40 caracteres."),
  nombres: optionalText(120),
  apellidos: optionalText(120),
  razon_social: optionalText(200),
  telefono: optionalText(40),
  telefono_alt: optionalText(40),
  email: emailOptional,
  direccion: optionalText(200),
  ciudad: optionalText(120),
  departamento: optionalText(120),
  fecha_nacimiento: z.preprocess(
    emptyToUndefined,
    z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Fecha inválida.").optional(),
  ),
  tipo_cliente: z.enum(TIPOS_CLIENTE).default("mixto"),
};

export const createClienteSchema = z
  .object(clientFields)
  .refine(
    (data) =>
      Boolean(data.nombres?.trim()) || Boolean(data.razon_social?.trim()),
    {
      message: "Ingresa nombres o razón social.",
      path: ["nombres"],
    },
  );

export const updateClienteSchema = z
  .object({
    cliente_id: uuidSchema,
    ...clientFields,
    estado: z.enum(["activo", "inactivo", "bloqueado"]).optional(),
  })
  .refine(
    (data) =>
      Boolean(data.nombres?.trim()) || Boolean(data.razon_social?.trim()),
    { message: "Ingresa nombres o razón social.", path: ["nombres"] },
  );

export const contactoSchema = z.object({
  cliente_id: uuidSchema,
  nombre: z.string().trim().min(1, "Obligatorio.").max(120),
  parentesco: optionalText(80),
  telefono: optionalText(40),
  email: emailOptional,
  es_principal: z.preprocess(
    (value) => value === "true",
    z.boolean(),
  ),
});

export const notaSchema = z.object({
  cliente_id: uuidSchema,
  nota: z.string().trim().min(1, "Escribe una nota.").max(2000),
  etiqueta: optionalText(80),
});

export const autorizacionSchema = z.object({
  cliente_id: uuidSchema,
  version_politica: z.string().trim().min(1, "Obligatorio.").max(40),
  medio: z.string().trim().min(1, "Obligatorio.").max(80),
});
