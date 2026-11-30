import { z } from "zod";
import { METODOS_PAGO } from "@/lib/pagos";
import { uuidSchema } from "@/lib/validation";
import { articuloSchema } from "@/features/inventario/schemas";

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

export const compraSchema = articuloSchema.extend({
  cliente_id: uuidSchema,
  precio_compra: z.coerce.number().positive("El precio debe ser positivo."),
  metodo_pago: z.enum(METODOS_PAGO),
  referencia: optionalText(120),
  con_traspaso: z.preprocess((v) => v === "true", z.boolean()),
  costo_traspaso: z.preprocess(
    emptyToUndefined,
    z.coerce.number().min(0).default(0),
  ),
  nota_traspaso: optionalText(200),
  observaciones_compra: optionalText(500),
  idempotency_key: optionalText(200),
});

export const compraExistenteSchema = z.object({
  cliente_id: uuidSchema,
  articulo_id: uuidSchema,
  precio_compra: z.coerce.number().positive("El precio debe ser positivo."),
  metodo_pago: z.enum(METODOS_PAGO),
  referencia: optionalText(120),
  con_traspaso: z.preprocess((v) => v === "true", z.boolean()),
  costo_traspaso: z.preprocess(
    emptyToUndefined,
    z.coerce.number().min(0).default(0),
  ),
  nota_traspaso: optionalText(200),
  observaciones_compra: optionalText(500),
  idempotency_key: optionalText(200),
});

export const inversionSchema = z.object({
  compra_id: uuidSchema,
  tipo: z.string().trim().min(1, "Obligatorio.").max(80),
  descripcion: z.string().trim().min(1, "Obligatorio.").max(300),
  monto: z.coerce.number().positive("El monto debe ser positivo."),
  fecha_efectiva: z.preprocess(
    emptyToUndefined,
    z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Fecha inválida.").optional(),
  ),
  metodo_pago: z.preprocess(
    emptyToUndefined,
    z.enum(METODOS_PAGO).optional(),
  ),
});

export const anularCompraSchema = z.object({
  compra_id: uuidSchema,
  motivo: z.string().trim().min(1, "Obligatorio.").max(500),
});

export const verificarPagoCompraSchema = z.object({
  compra_id: uuidSchema,
  estado: z.enum(["verificado", "rechazado"]),
  nota: optionalText(500),
});
