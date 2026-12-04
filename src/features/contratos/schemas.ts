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

export const TIPOS_CONTRATO = [
  "EMP",
  "VENTA_CON",
  "VENTA_SIN",
  "COMPRA_CON",
  "COMPRA_SIN",
  "FIN",
  "AHO",
  "ACTA_ENTREGA",
  "ACTA_DEVOLUCION",
] as const;

export const ENTIDADES_CONTRATO = [
  "empeno",
  "venta",
  "compra",
  "financiamiento",
  "ahorro",
  "entrega",
] as const;

export const plantillaContratoSchema = z.object({
  tipo: z.enum(TIPOS_CONTRATO),
  nombre: z.string().trim().min(1, "Obligatorio.").max(120),
  contenido: z
    .string()
    .trim()
    .min(20, "El contenido es demasiado corto.")
    .max(100000, "El contenido es demasiado largo."),
  revisada_legal: z.preprocess((value) => value === "true", z.boolean()),
  revisor_nombre: optionalText(200),
});

export const actualizarPlantillaContratoSchema = plantillaContratoSchema.extend({
  plantilla_id: uuidSchema,
});

export const generarContratoSchema = z.object({
  tipo: z.enum(TIPOS_CONTRATO),
  entidad_tipo: z.enum(ENTIDADES_CONTRATO),
  entidad_id: uuidSchema,
  aceptacion: z.preprocess((value) => value === "true", z.boolean()),
  evidencia_documento_id: z.preprocess(
    emptyToUndefined,
    uuidSchema.optional(),
  ),
  idempotency_key: optionalText(200),
});

export const anularContratoSchema = z.object({
  contrato_id: uuidSchema,
  motivo: z.string().trim().min(1, "Obligatorio.").max(500),
});

export const publicarPlantillaSchema = z.object({
  plantilla_id: uuidSchema,
  revisor_nombre: z.string().trim().min(1, "Obligatorio.").max(200),
});

export const archivarPlantillaSchema = z.object({
  plantilla_id: uuidSchema,
  motivo: optionalText(500),
});
