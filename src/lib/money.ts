import Decimal from "decimal.js";

export { Decimal };

/**
 * Formato de moneda para mostrar. El dinero se transporta y se calcula como
 * string/Decimal; este helper solo convierte para presentación.
 */
const copFormatter = new Intl.NumberFormat("es-CO", {
  style: "currency",
  currency: "COP",
  minimumFractionDigits: 0,
  maximumFractionDigits: 0,
});

export function formatCOP(value: Decimal.Value): string {
  return copFormatter.format(new Decimal(value).toNumber());
}

/** Formato con centavos, para comprobantes y conciliaciones. */
const copExactFormatter = new Intl.NumberFormat("es-CO", {
  style: "currency",
  currency: "COP",
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

export function formatCOPExact(value: Decimal.Value): string {
  return copExactFormatter.format(new Decimal(value).toNumber());
}

/**
 * Convierte texto de formulario a Decimal. Acepta "1.234,56" y "1234.56".
 * Los cálculos monetarios siempre usan Decimal, nunca float.
 */
export function parseMoneyInput(input: string): Decimal {
  const normalized = input.trim().replace(/\s/g, "");

  if (normalized === "") {
    return new Decimal(0);
  }

  const hasComma = normalized.includes(",");
  const hasDot = normalized.includes(".");

  let canonical = normalized;

  if (hasComma && hasDot) {
    canonical = normalized.replace(/\./g, "").replace(",", ".");
  } else if (hasComma) {
    canonical = normalized.replace(",", ".");
  }

  return new Decimal(canonical);
}

/** Redondeo half-up a 2 decimales, regla del sistema (M-01). */
export function roundMoney(value: Decimal.Value): Decimal {
  return new Decimal(value).toDecimalPlaces(2, Decimal.ROUND_HALF_UP);
}

/** Serie a string con 2 decimales para enviar a PostgreSQL numeric(14,2). */
export function moneyToDb(value: Decimal.Value): string {
  return roundMoney(value).toFixed(2);
}
