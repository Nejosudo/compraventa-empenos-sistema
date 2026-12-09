import { z } from "zod";

import { uuidSchema } from "@/lib/validation";

export const ENTIDADES_FECHA = [
  "venta",
  "compra",
  "gasto",
  "nomina_pago",
] as const;

export const ESTADOS_ALERTA = ["revisada", "resuelta", "descartada"] as const;

const fechaSchema = z
  .string()
  .regex(/^\d{4}-\d{2}-\d{2}$/, "Selecciona una fecha válida.");

export const previewFechaSchema = z.object({
  entidad_tipo: z.enum(ENTIDADES_FECHA),
  entidad_id: uuidSchema,
  nueva_fecha: fechaSchema,
});

export const corregirFechaSchema = z.object({
  entidad_tipo: z.enum(ENTIDADES_FECHA),
  entidad_id: uuidSchema,
  fecha_actual: fechaSchema,
  nueva_fecha: fechaSchema,
  motivo: z
    .string()
    .trim()
    .min(5, "El motivo es obligatorio (mínimo 5 caracteres).")
    .max(500, "Máximo 500 caracteres."),
  idempotency_key: z.string().trim().min(1).max(120),
});

export const resolverAlertaSchema = z
  .object({
    alerta_id: uuidSchema,
    estado: z.enum(ESTADOS_ALERTA),
    justificacion: z
      .string()
      .trim()
      .max(500, "Máximo 500 caracteres.")
      .optional(),
  })
  .refine(
    (data) =>
      data.estado === "revisada" ||
      Boolean(data.justificacion && data.justificacion.length >= 5),
    {
      message: "La justificación es obligatoria (mínimo 5 caracteres).",
      path: ["justificacion"],
    },
  );

export type EntidadFecha = (typeof ENTIDADES_FECHA)[number];
export type EstadoAlerta = (typeof ESTADOS_ALERTA)[number];
