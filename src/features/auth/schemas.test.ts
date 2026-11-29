// @vitest-environment node

import { describe, expect, it } from "vitest";
import {
  fieldErrors,
  loginSchema,
  newPasswordSchema,
} from "@/features/auth/schemas";

describe("loginSchema", () => {
  it("normaliza el correo a minúsculas", () => {
    const parsed = loginSchema.parse({
      email: "  Admin@Local.COM ",
      password: "secreta123",
    });
    expect(parsed.email).toBe("admin@local.com");
  });

  it("rechaza correos inválidos", () => {
    const result = loginSchema.safeParse({
      email: "sin-arroba",
      password: "secreta123",
    });
    expect(result.success).toBe(false);
  });
});

describe("newPasswordSchema", () => {
  it("exige confirmación idéntica", () => {
    const result = newPasswordSchema.safeParse({
      password: "clave-segura-1",
      confirmPassword: "clave-segura-2",
    });
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(fieldErrors(result.error).confirmPassword).toBe(
        "Las contraseñas no coinciden.",
      );
    }
  });

  it("acepta una contraseña válida", () => {
    const result = newPasswordSchema.safeParse({
      password: "clave-segura-1",
      confirmPassword: "clave-segura-1",
    });
    expect(result.success).toBe(true);
  });
});
