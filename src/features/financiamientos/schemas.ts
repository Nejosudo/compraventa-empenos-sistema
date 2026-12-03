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

export const FRECUENCIAS = [
  "diaria",
  "semanal",
  "quincenal",
  "mensual",
] as const;

export const frecuenciaSchema = z.enum(FRECUENCIAS);

export const planFinanciamientoSchema = z.object({
  nombre: z.string().trim().min(1, "Obligatorio.").max(120),
  frecuencia: frecuenciaSchema,
  tasa_ea: z.coerce.number().min(0, "La tasa no puede ser negativa."),
  plazo_min: z.coerce
    .number()
    .int()
    .positive("El plazo mínimo debe ser positivo."),
  plazo_max: z.coerce
    .number()
    .int()
    .positive("El plazo máximo debe ser positivo."),
  cuota_inicial_minima_pct: z.preprocess(
    emptyToUndefined,
    z.coerce.number().min(0).max(100).default(0),
  ),
  cuota_inicial_minima_valor: z.preprocess(
    emptyToUndefined,
    dinero("La cuota inicial mínima no puede ser negativa.").default(0),
  ),
  mora_mensual: z.preprocess(
    emptyToUndefined,
    z.coerce.number().min(0).default(0),
  ),
  dias_gracia: z.preprocess(
    emptyToUndefined,
    z.coerce.number().int().min(0).default(0),
  ),
  redondeo: z.preprocess(
    emptyToUndefined,
    dinero("El redondeo no puede ser negativo.").default(100),
  ),
  penalidad_pct: z.preprocess(
    emptyToUndefined,
    z.coerce.number().min(0).max(100).default(0),
  ),
});

export const actualizarPlanFinanciamientoSchema =
  planFinanciamientoSchema.extend({
    plan_id: uuidSchema,
  });

export const simuladorFinanciamientoSchema = z.object({
  plan_id: uuidSchema,
  precio: dinero("El precio debe ser positivo.").pipe(
    z.number().positive("El precio debe ser positivo."),
  ),
  cuota_inicial: dinero("La cuota inicial no puede ser negativa."),
  numero_cuotas: z.coerce
    .number()
    .int()
    .positive("Las cuotas deben ser positivas."),
  fecha_inicio: fechaOpcional,
});

export const financiamientoSchema = z.object({
  cliente_id: uuidSchema,
  articulo_id: uuidSchema,
  plan_id: uuidSchema,
  precio_venta: dinero("El precio debe ser positivo.").pipe(
    z.number().positive("El precio debe ser positivo."),
  ),
  cuota_inicial: dinero("La cuota inicial no puede ser negativa."),
  numero_cuotas: z.coerce
    .number()
    .int()
    .positive("Las cuotas deben ser positivas."),
  metodo_pago_inicial: z.enum(METODOS_PAGO),
  fecha_inicio: fechaOpcional,
  descuento: z.preprocess(
    emptyToUndefined,
    dinero("El descuento no puede ser negativo.").default(0),
  ),
  impuestos: z.preprocess(
    emptyToUndefined,
    dinero("Los impuestos no pueden ser negativos.").default(0),
  ),
  aceptacion: z.preprocess((value) => value === "true", z.boolean()),
  observaciones: optionalText(500),
  idempotency_key: optionalText(200),
});

export const pagoFinanciamientoSchema = z.object({
  financiamiento_id: uuidSchema,
  monto: dinero("El pago debe ser positivo.").pipe(
    z.number().positive("El pago debe ser positivo."),
  ),
  metodo_pago: z.enum(METODOS_PAGO),
  referencia: optionalText(120),
  fecha_efectiva: fechaOpcional,
  idempotency_key: optionalText(200),
});

export const liquidacionFinanciamientoSchema = z.object({
  financiamiento_id: uuidSchema,
  metodo_pago: z.enum(METODOS_PAGO),
  referencia: optionalText(120),
  fecha_efectiva: fechaOpcional,
  condonar_penalidad: z.preprocess((value) => value === "true", z.boolean()),
  motivo_condonacion: optionalText(500),
  idempotency_key: optionalText(200),
});

export const entregaFinanciamientoSchema = z.object({
  venta_id: uuidSchema,
  receptor_nombre: z.string().trim().min(1, "Obligatorio.").max(200),
  receptor_documento: optionalText(40),
  receptor_telefono: optionalText(40),
  observaciones: optionalText(500),
});

export const anularFinanciamientoSchema = z.object({
  financiamiento_id: uuidSchema,
  motivo: z.string().trim().min(1, "Obligatorio.").max(500),
});
