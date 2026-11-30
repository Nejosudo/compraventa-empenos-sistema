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

export const CATEGORIAS_CAJA = [
  "empeno",
  "venta",
  "compra",
  "financiamiento",
  "ahorro",
  "gasto",
  "nomina",
  "traspaso",
  "otro",
] as const;

export const TIPOS_MOVIMIENTO_CAJA = ["ingreso", "egreso", "ajuste"] as const;

export const abrirCajaSchema = z.object({
  saldo_apertura: z.coerce
    .number()
    .min(0, "El saldo no puede ser negativo."),
  observaciones: optionalText(500),
  justificacion: optionalText(500),
});

export const cerrarCajaSchema = z.object({
  sesion_id: uuidSchema,
  saldo_contado: z.coerce
    .number()
    .min(0, "El saldo contado no puede ser negativo."),
  observaciones: optionalText(1000),
});

export const movimientoCajaSchema = z.object({
  tipo: z.enum(TIPOS_MOVIMIENTO_CAJA),
  categoria: z.enum(CATEGORIAS_CAJA),
  monto: z.coerce.number().positive("El monto debe ser positivo."),
  metodo_pago: z.enum(METODOS_PAGO),
  descripcion: z.string().trim().min(1, "Obligatorio.").max(500),
  fecha_efectiva: z.preprocess(
    emptyToUndefined,
    z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Fecha inválida.").optional(),
  ),
  idempotency_key: optionalText(200),
});

export const gastoSchema = z.object({
  tipo_gasto_id: uuidSchema,
  monto: z.coerce.number().positive("El monto debe ser positivo."),
  metodo_pago: z.enum(METODOS_PAGO),
  descripcion: z.string().trim().min(1, "Obligatorio.").max(500),
  fecha_efectiva: z.preprocess(
    emptyToUndefined,
    z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Fecha inválida.").optional(),
  ),
  idempotency_key: optionalText(200),
});

export const anularGastoSchema = z.object({
  gasto_id: uuidSchema,
  motivo: z.string().trim().min(1, "Obligatorio.").max(500),
});
