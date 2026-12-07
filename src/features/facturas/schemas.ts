import { z } from "zod";

import { uuidSchema } from "@/lib/validation";

export const ORIGENES_RECIBO = [
  "empeno_pago",
  "financiamiento_pago",
  "ahorro_movimiento",
] as const;

export const generarFacturaPdfSchema = z.object({
  factura_id: uuidSchema,
  forzar: z.preprocess((value) => value === "true", z.boolean()),
});

export const imprimirFacturaSchema = z.object({
  factura_id: uuidSchema,
  copia: z.preprocess((value) => value === "true", z.boolean()),
});

export const prepararReciboSchema = z.object({
  origen_tipo: z.enum(ORIGENES_RECIBO),
  origen_id: uuidSchema,
});
