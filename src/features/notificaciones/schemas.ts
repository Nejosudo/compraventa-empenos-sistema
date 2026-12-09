import { z } from "zod";

import { uuidSchema } from "@/lib/validation";

export const TIPOS_PREFERENCIA = [
  "inconsistencia",
  "recordatorio_empeno",
  "recordatorio_cuota",
  "recordatorio_traspaso",
  "importacion",
  "exportacion",
  "sistema",
] as const;

export const ESTADOS_NOTIFICACION = [
  "no_leidas",
  "leidas",
  "archivadas",
  "todas",
] as const;

export const notificacionIdSchema = z.object({
  notificacion_id: uuidSchema,
});

export const archivarNotificacionSchema = z.object({
  notificacion_id: uuidSchema,
  archivada: z.boolean(),
});

export const preferenciaSchema = z.object({
  tipo: z.enum(TIPOS_PREFERENCIA),
  activo: z.boolean(),
});

export type TipoPreferencia = (typeof TIPOS_PREFERENCIA)[number];
