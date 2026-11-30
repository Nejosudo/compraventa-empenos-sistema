import "server-only";

import { randomInt } from "node:crypto";

const UPPER = "ABCDEFGHJKLMNPQRSTUVWXYZ";
const LOWER = "abcdefghijkmnopqrstuvwxyz";
const DIGITS = "23456789";
const SYMBOLS = "!@#$%&*";
const ALL = UPPER + LOWER + DIGITS + SYMBOLS;

function pick(set: string): string {
  return set[randomInt(set.length)] ?? "";
}

/**
 * Genera una clave temporal con al menos una mayúscula, minúscula, número y
 * símbolo. No se guarda ni se registra; se muestra una sola vez.
 */
export function generateTemporaryPassword(length = 16): string {
  if (length < 12) {
    throw new Error("La clave temporal debe tener al menos 12 caracteres.");
  }

  const chars = [pick(UPPER), pick(LOWER), pick(DIGITS), pick(SYMBOLS)];

  while (chars.length < length) {
    chars.push(pick(ALL));
  }

  for (let i = chars.length - 1; i > 0; i -= 1) {
    const j = randomInt(i + 1);
    const current = chars[i];
    const target = chars[j];

    if (current !== undefined && target !== undefined) {
      chars[i] = target;
      chars[j] = current;
    }
  }

  return chars.join("");
}
