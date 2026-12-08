import { z } from "zod";

const fechaSchema = z
  .string()
  .regex(/^\d{4}-\d{2}-\d{2}$/, "Fecha inválida.");

export const exportarReporteSchema = z
  .object({
    vista: z.enum(["operacion", "cartera", "inventario"]),
    formato: z.enum(["csv", "pdf"]),
    desde: fechaSchema,
    hasta: fechaSchema,
    idempotency_key: z
      .string()
      .regex(/^[A-Za-z0-9_-]{8,200}$/, "Clave de exportación inválida."),
  })
  .refine((data) => data.hasta >= data.desde, {
    message: "La fecha final no puede ser anterior a la inicial.",
    path: ["hasta"],
  });

export type ExportarReporteInput = z.infer<typeof exportarReporteSchema>;
