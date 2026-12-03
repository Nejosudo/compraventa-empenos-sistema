import { z } from "zod";
import { frecuenciaSchema } from "@/features/financiamientos/schemas";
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

const fechaOpcional = z.preprocess(
  emptyToUndefined,
  z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, "Fecha inválida.")
    .optional(),
);

const dinero = (mensaje: string) =>
  z.coerce
    .number()
    .min(0, mensaje)
    .max(999999999999.99, "Valor demasiado alto.");

export const planAhorroSchema = z.object({
  cliente_id: uuidSchema,
  meta_monto: dinero("La meta debe ser positiva.").pipe(
    z.number().positive("La meta debe ser positiva."),
  ),
  cuota: dinero("La cuota debe ser positiva.").pipe(
    z.number().positive("La cuota debe ser positiva."),
  ),
  frecuencia: frecuenciaSchema,
  fecha_inicio: fechaOpcional,
  tasa_ea: z.preprocess(emptyToUndefined, z.coerce.number().min(0).default(0)),
  penalidad_retiro_pct: z.preprocess(
    emptyToUndefined,
    z.coerce.number().min(0).max(100).default(0),
  ),
  articulo_objetivo_id: z.preprocess(emptyToUndefined, uuidSchema.optional()),
  aceptacion: z.preprocess((value) => value === "true", z.boolean()),
  idempotency_key: optionalText(200),
});

export const actualizarPlanAhorroSchema = z.object({
  plan_id: uuidSchema,
  meta_monto: dinero("La meta debe ser positiva.").pipe(
    z.number().positive("La meta debe ser positiva."),
  ),
  cuota: dinero("La cuota debe ser positiva.").pipe(
    z.number().positive("La cuota debe ser positiva."),
  ),
  frecuencia: frecuenciaSchema,
  tasa_ea: z.preprocess(emptyToUndefined, z.coerce.number().min(0).default(0)),
  penalidad_retiro_pct: z.preprocess(
    emptyToUndefined,
    z.coerce.number().min(0).max(100).default(0),
  ),
});

export const aporteAhorroSchema = z.object({
  plan_id: uuidSchema,
  monto: dinero("El aporte debe ser positivo.").pipe(
    z.number().min(1, "El aporte mínimo es 1 COP."),
  ),
  metodo_pago: z.enum(METODOS_PAGO),
  fecha_efectiva: fechaOpcional,
  referencia: optionalText(120),
  observacion: optionalText(500),
  idempotency_key: optionalText(200),
});

export const retiroAhorroSchema = z.object({
  plan_id: uuidSchema,
  monto: dinero("El retiro debe ser positivo.").pipe(
    z.number().positive("El retiro debe ser positivo."),
  ),
  metodo_pago: z.enum(METODOS_PAGO),
  motivo: z.string().trim().min(1, "Obligatorio.").max(500),
  identidad_verificada: z.preprocess((value) => value === "true", z.boolean()),
  fecha_efectiva: fechaOpcional,
  idempotency_key: optionalText(200),
});

export const cancelarAhorroSchema = z.object({
  plan_id: uuidSchema,
  motivo: z.string().trim().min(1, "Obligatorio.").max(500),
  metodo_pago: z.enum(METODOS_PAGO),
  identidad_verificada: z.preprocess((value) => value === "true", z.boolean()),
  fecha_efectiva: fechaOpcional,
  idempotency_key: optionalText(200),
});

export const aplicarAhorroSchema = z.object({
  plan_id: uuidSchema,
  articulo_id: uuidSchema,
  modalidad: z.enum(["contado", "financiado"]),
  plan_financiamiento_id: z.preprocess(emptyToUndefined, uuidSchema.optional()),
  numero_cuotas: z.preprocess(
    emptyToUndefined,
    z.coerce.number().int().positive().optional(),
  ),
  metodo_pago_inicial: z.preprocess(
    emptyToUndefined,
    z.enum(METODOS_PAGO).default("efectivo"),
  ),
  fecha: fechaOpcional,
  idempotency_key: optionalText(200),
});

export const anularAhorroSchema = z.object({
  plan_id: uuidSchema,
  motivo: z.string().trim().min(1, "Obligatorio.").max(500),
});
