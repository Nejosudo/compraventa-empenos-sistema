/**
 * Normaliza el parámetro `next` de una redirección para evitar open redirects.
 * Solo acepta rutas internas absolutas ("/algo").
 */
export function safeNextPath(next: unknown, fallback = "/dashboard"): string {
  if (typeof next !== "string") {
    return fallback;
  }

  if (
    !next.startsWith("/") ||
    next.startsWith("//") ||
    next.startsWith("/\\")
  ) {
    return fallback;
  }

  return next;
}
