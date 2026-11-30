import { z } from "zod";

/** UUID en formato PostgreSQL (acepta cualquier versión, incluida la 0). */
export const uuidSchema = z
  .string()
  .regex(
    /^[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}$/,
    "Selecciona un registro válido.",
  );

/** Traduce issues de Zod a un mapa campo → mensaje para la UI. */
export function fieldErrors(error: z.ZodError): Record<string, string> {
  const fields: Record<string, string> = {};

  for (const issue of error.issues) {
    const key = issue.path.join(".") || "form";
    fields[key] ??= issue.message;
  }

  return fields;
}
