import type { Database } from "@/types/database";

export type FrecuenciaPago = Database["public"]["Enums"]["frecuencia_pago"];
export type EstadoFinanciamiento =
  Database["public"]["Enums"]["estado_financiamiento"];
export type EstadoCuota = Database["public"]["Enums"]["estado_cuota"];

export const FRECUENCIAS: FrecuenciaPago[] = [
  "diaria",
  "semanal",
  "quincenal",
  "mensual",
];

export const FRECUENCIA_LABELS: Record<FrecuenciaPago, string> = {
  diaria: "Diaria",
  semanal: "Semanal",
  quincenal: "Quincenal",
  mensual: "Mensual",
};

export const DIAS_PERIODO: Record<FrecuenciaPago, number> = {
  diaria: 1,
  semanal: 7,
  quincenal: 15,
  mensual: 30,
};

export const ESTADO_FINANCIAMIENTO_LABELS: Record<
  EstadoFinanciamiento,
  string
> = {
  activo: "Activo",
  al_dia: "Al día",
  en_mora: "En mora",
  pagado: "Pagado",
  refinanciado: "Refinanciado",
  castigado: "Castigado",
  anulado: "Anulado",
};

export const ESTADO_CUOTA_LABELS: Record<EstadoCuota, string> = {
  pendiente: "Pendiente",
  parcial: "Parcial",
  pagada: "Pagada",
  vencida: "Vencida",
  condonada: "Condonada",
};

export function esEstadoOperativo(estado: EstadoFinanciamiento): boolean {
  return estado === "activo" || estado === "al_dia" || estado === "en_mora";
}
