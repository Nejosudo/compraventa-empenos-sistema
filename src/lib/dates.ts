import { formatInTimeZone } from "date-fns-tz";

/** Zona horaria del negocio (S-02). */
export const APP_TIME_ZONE = "America/Bogota";

function pad(value: number): string {
  return String(value).padStart(2, "0");
}

/**
 * Fecha de negocio (columna date). Se formatea sin convertir zona horaria:
 * "2026-11-29" siempre es 29/11/2026.
 */
export function formatBusinessDate(value: Date | string): string {
  if (typeof value === "string" && /^\d{4}-\d{2}-\d{2}$/.test(value)) {
    const [year, month, day] = value.split("-").map(Number) as [
      number,
      number,
      number,
    ];
    return `${pad(day)}/${pad(month)}/${year}`;
  }

  return formatInTimeZone(new Date(value), APP_TIME_ZONE, "dd/MM/yyyy");
}

/** Fecha y hora en zona Bogotá para eventos (timestamptz). */
export function formatDateTime(value: Date | string): string {
  return formatInTimeZone(new Date(value), APP_TIME_ZONE, "dd/MM/yyyy HH:mm");
}

/** Fecha de hoy en calendario Bogotá, formato YYYY-MM-DD. */
export function todayBusinessDate(now: Date = new Date()): string {
  return formatInTimeZone(now, APP_TIME_ZONE, "yyyy-MM-dd");
}

/** Hora actual en zona Bogotá, formato HH:mm. */
export function currentTimeBogota(now: Date = new Date()): string {
  return formatInTimeZone(now, APP_TIME_ZONE, "HH:mm");
}
