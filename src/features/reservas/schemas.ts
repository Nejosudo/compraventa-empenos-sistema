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
  z.array(pagoSchema).default([]),
);

export const reservaSchema = z.object({
  articulo_id: uuidSchema,
  cliente_id: uuidSchema,
  monto_abono: z.coerce.number().positive("El abono debe ser positivo."),
  fecha_limite: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Fecha inválida."),
  metodo_pago: z.enum(METODOS_PAGO),
  condiciones: optionalText(500),
  idempotency_key: optionalText(200),
});

export const cancelarReservaSchema = z.object({
  reserva_id: uuidSchema,
  motivo: z.string().trim().min(1, "Obligatorio.").max(500),
});

export const extenderReservaSchema = z.object({
  reserva_id: uuidSchema,
  nueva_fecha: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Fecha inválida."),
  motivo: z.string().trim().min(1, "Obligatorio.").max(500),
});

export const convertirReservaSchema = z.object({
  reserva_id: uuidSchema,
  pagos: pagosSchema,
  observaciones: optionalText(500),
  idempotency_key: optionalText(200),
  autorizacion_motivo: optionalText(500),
});

export const verificarPagoReservaSchema = z.object({
  reserva_id: uuidSchema,
  estado: z.enum(["verificado", "rechazado"]),
  nota: optionalText(500),
});
