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

const pagoSchema = z.object({
  monto: z.coerce.number().positive("El pago debe ser positivo."),
  metodo_pago: z.enum(METODOS_PAGO),
  referencia: optionalText(120),
});

const pagosSchema = z.preprocess(
  (value) => {
    if (typeof value !== "string") return value;
    try {
      return JSON.parse(value);
    } catch {
      return [];
    }
  },
  z.array(pagoSchema).min(1, "Agrega al menos un pago."),
);

export const ventaSchema = z.object({
  cliente_id: uuidSchema,
  articulo_id: uuidSchema,
  precio_venta: z.coerce.number().positive("El precio debe ser positivo."),
  descuento: z.preprocess(
    emptyToUndefined,
    z.coerce.number().min(0).default(0),
  ),
  impuestos: z.preprocess(
    emptyToUndefined,
    z.coerce.number().min(0).default(0),
  ),
  pagos: pagosSchema,
  con_traspaso: z.preprocess((v) => v === "true", z.boolean()),
  costo_traspaso: z.preprocess(
    emptyToUndefined,
    z.coerce.number().min(0).default(0),
  ),
  nota_traspaso: optionalText(200),
  autorizacion_motivo: optionalText(500),
  observaciones: optionalText(500),
  idempotency_key: optionalText(200),
  saldo_favor_id: z.preprocess(emptyToUndefined, uuidSchema.optional()),
});

export const entregaSchema = z.object({
  venta_id: uuidSchema,
  receptor_nombre: z.string().trim().min(1, "Obligatorio.").max(200),
  receptor_documento: optionalText(40),
  receptor_telefono: optionalText(40),
  observaciones: optionalText(500),
});

export const anularVentaSchema = z.object({
  venta_id: uuidSchema,
  motivo: z.string().trim().min(1, "Obligatorio.").max(500),
});

export const devolucionVentaSchema = z.object({
  venta_id: uuidSchema,
  motivo: z.string().trim().min(1, "Obligatorio.").max(500),
  receptor_nombre: z.string().trim().min(1, "Obligatorio.").max(200),
  receptor_documento: optionalText(40),
  receptor_telefono: optionalText(40),
  estado_articulo: z.enum(["disponible", "en_reparacion"]),
  inspeccion: optionalText(500),
  observaciones: optionalText(500),
});

export const rentabilidadSchema = z.object({
  articulo_id: uuidSchema,
  precio_venta: z.coerce.number().positive(),
  descuento: z.preprocess(
    emptyToUndefined,
    z.coerce.number().min(0).default(0),
  ),
});

export const verificarPagoVentaSchema = z.object({
  pago_id: uuidSchema,
  estado: z.enum(["verificado", "rechazado"]),
  nota: optionalText(500),
});
