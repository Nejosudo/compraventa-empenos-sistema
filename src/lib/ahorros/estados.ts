import type { Database } from "@/types/database";

export type EstadoAhorro = Database["public"]["Enums"]["estado_ahorro"];
export type TipoMovimientoAhorro =
  Database["public"]["Enums"]["tipo_movimiento_ahorro"];

export const ESTADO_AHORRO_LABELS: Record<EstadoAhorro, string> = {
  activo: "Activo",
  meta_alcanzada: "Meta alcanzada",
  aplicado: "Aplicado",
  retirado: "Retirado",
  cancelado: "Cancelado",
};

export const TIPO_MOVIMIENTO_AHORRO_LABELS: Record<
  TipoMovimientoAhorro,
  string
> = {
  aporte: "Aporte",
  retiro: "Retiro",
  interes: "Interés",
  aplicacion: "Aplicación",
  ajuste: "Ajuste",
};

export function esEstadoAhorroOperativo(estado: EstadoAhorro): boolean {
  return estado === "activo" || estado === "meta_alcanzada";
}
