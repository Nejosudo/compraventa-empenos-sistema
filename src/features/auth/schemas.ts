import { z } from "zod";

const email = z
  .string()
  .trim()
  .min(1, "El correo es obligatorio.")
  .max(254, "El correo es demasiado largo.")
  .regex(/^[^\s@]+@[^\s@]+\.[^\s@]+$/, "Ingresa un correo válido.")
  .transform((value) => value.toLowerCase());

export const loginSchema = z.object({
  email,
  password: z
    .string()
    .min(6, "La contraseña debe tener al menos 6 caracteres.")
    .max(72, "La contraseña es demasiado larga."),
});

export const recoverySchema = z.object({ email });

export const newPasswordSchema = z
  .object({
    password: z
      .string()
      .min(10, "Usa al menos 10 caracteres.")
      .max(72, "La contraseña es demasiado larga."),
    confirmPassword: z.string(),
  })
  .refine((data) => data.password === data.confirmPassword, {
    path: ["confirmPassword"],
    message: "Las contraseñas no coinciden.",
  });

export type LoginInput = z.infer<typeof loginSchema>;
export type RecoveryInput = z.infer<typeof recoverySchema>;
export type NewPasswordInput = z.infer<typeof newPasswordSchema>;

/** Traduce issues de Zod a un mapa campo → mensaje para la UI. */
export function fieldErrors(error: z.ZodError): Record<string, string> {
  const fields: Record<string, string> = {};

  for (const issue of error.issues) {
    const key = issue.path.join(".") || "form";
    fields[key] ??= issue.message;
  }

  return fields;
}
