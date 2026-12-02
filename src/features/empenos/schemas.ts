import { z } from "zod";
import { articuloSchema } from "@/features/inventario/schemas";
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
  z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Fecha inválida.").optional(),
);

export const planEmpenoSchema = z.object({
  nombre: z.string().trim().min(1, "Obligatorio.").max(120),
  tasa_interes_mensual: z.coerce.number().min(0),
  plazo_default_dias: z.coerce.number().int().positive(),
  dias_gracia: z.preprocess(
    emptyToUndefined,
    z.coerce.number().int().min(0).default(0),
  ),
  tasa_mora_mensual: z.preprocess(
    emptyToUndefined,
    z.coerce.number().min(0).default(0),
  ),
  cargo_admin: z.preprocess(
    emptyToUndefined,
    z.coerce.number().min(0).default(0),
  ),
  redondeo: z.preprocess(
    emptyToUndefined,
    z.coerce.number().min(0).default(0),
  ),
  porcentaje_max_avaluo: z.coerce.number().min(0).max(100),
});

export const actualizarPlanEmpenoSchema = planEmpenoSchema.extend({
  plan_id: uuidSchema,
});

export const empenoSchema = articuloSchema
  .omit({ valor_avaluo: true, precio_venta: true })
  .extend({
    cliente_id: uuidSchema,
    plan_id: uuidSchema,
    monto_prestado: z.coerce.number().positive("El monto debe ser positivo."),
    valor_avaluo: z.coerce.number().positive("El avalúo debe ser positivo."),
    plazo_dias: z.preprocess(
      emptyToUndefined,
      z.coerce.number().int().positive().optional(),
    ),
    fecha_inicio: fechaOpcional,
    metodo_pago: z.enum(METODOS_PAGO),
    aceptacion: z.preprocess((v) => v === "true", z.boolean()),
    observaciones_empeno: optionalText(500),
    idempotency_key: optionalText(200),
  });

export const pagoEmpenoSchema = z.object({
  empeno_id: uuidSchema,
  monto: z.coerce.number().positive("El pago debe ser positivo."),
  metodo_pago: z.enum(METODOS_PAGO),
  fecha_efectiva: fechaOpcional,
  referencia: optionalText(120),
  notas: optionalText(300),
  idempotency_key: optionalText(200),
});

export const renovacionEmpenoSchema = z.object({
  empeno_id: uuidSchema,
  nuevo_plazo: z.coerce.number().int().positive(),
  metodo_pago: z.enum(METODOS_PAGO),
  fecha_efectiva: fechaOpcional,
  referencia: optionalText(120),
  idempotency_key: optionalText(200),
});

export const rescateEmpenoSchema = z.object({
  empeno_id: uuidSchema,
  receptor_nombre: z.string().trim().min(1, "Obligatorio.").max(200),
  receptor_documento: optionalText(40),
  receptor_telefono: optionalText(40),
  observaciones: optionalText(500),
});

export const recuperacionEmpenoSchema = z.object({
  empeno_id: uuidSchema,
  monto_extra: z.preprocess(
    emptyToUndefined,
    z.coerce.number().min(0).default(0),
  ),
  fecha_limite: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Fecha inválida."),
  motivo: z.string().trim().min(1, "Obligatorio.").max(500),
});

export const pagoRecuperacionSchema = z.object({
  empeno_id: uuidSchema,
  metodo_pago: z.enum(METODOS_PAGO),
  fecha_efectiva: fechaOpcional,
  referencia: optionalText(120),
  receptor_nombre: z.string().trim().min(1, "Obligatorio.").max(200),
  receptor_documento: optionalText(40),
  receptor_telefono: optionalText(40),
  observaciones: optionalText(500),
  idempotency_key: optionalText(200),
});

export const adjudicacionEmpenoSchema = z.object({
  empeno_id: uuidSchema,
  valor_adjudicacion: z.coerce.number().min(0),
  precio_venta: z.preprocess(
    emptyToUndefined,
    z.coerce.number().min(0).default(0),
  ),
  observaciones: optionalText(500),
});

export const anularEmpenoSchema = z.object({
  empeno_id: uuidSchema,
  motivo: z.string().trim().min(1, "Obligatorio.").max(500),
});

export const anularPagoEmpenoSchema = z.object({
  pago_id: uuidSchema,
  motivo: z.string().trim().min(1, "Obligatorio.").max(500),
});
