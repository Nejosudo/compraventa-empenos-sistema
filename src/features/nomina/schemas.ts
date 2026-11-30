import { z } from "zod";
import { METODOS_PAGO } from "@/lib/pagos";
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

const conceptoSchema = z.object({
  concepto: z.string().trim().min(1, "Obligatorio.").max(120),
  monto: z.coerce.number().positive("El monto debe ser positivo."),
});

const conceptosSchema = z.preprocess(
  (value) => {
    if (typeof value !== "string") return value;
    try {
      return JSON.parse(value);
    } catch {
      return [];
    }
  },
  z.array(conceptoSchema).min(1, "Agrega al menos un concepto."),
);

export const trabajadorSchema = z.object({
  nombre: z.string().trim().min(1, "Obligatorio.").max(200),
  documento: optionalText(40),
  cargo: optionalText(120),
  salario_base: z.preprocess(
    emptyToUndefined,
    z.coerce.number().min(0).default(0),
  ),
});

export const actualizarTrabajadorSchema = trabajadorSchema.extend({
  trabajador_id: uuidSchema,
  activo: z.preprocess((v) => v === "true", z.boolean()),
});

export const pagoNominaSchema = z.object({
  trabajador_id: uuidSchema,
  periodo_inicio: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Fecha inválida."),
  periodo_fin: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Fecha inválida."),
  fecha_efectiva: z.preprocess(
    emptyToUndefined,
    z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Fecha inválida.").optional(),
  ),
  metodo_pago: z.enum(METODOS_PAGO),
  conceptos: conceptosSchema,
  idempotency_key: optionalText(200),
});

export const anularPagoNominaSchema = z.object({
  pago_id: uuidSchema,
  motivo: z.string().trim().min(1, "Obligatorio.").max(500),
});
