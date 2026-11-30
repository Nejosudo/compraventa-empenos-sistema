// @vitest-environment node

import { describe, expect, it } from "vitest";
import {
  createUserSchema,
  updateUserSchema,
} from "@/features/usuarios/schemas";

describe("createUserSchema", () => {
  it("normaliza el correo y exige un rol válido", () => {
    const result = createUserSchema.safeParse({
      email: " Admin@Test.Local ",
      nombres: "Ana",
      apellidos: "Pérez",
      documento: "",
      telefono: "",
      rol: "colaborador",
      local_id: "aaaaaaaa-0000-0000-0000-000000000001",
    });

    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.email).toBe("admin@test.local");
      expect(result.data.documento).toBeUndefined();
    }
  });

  it("rechaza un rol desconocido", () => {
    const result = createUserSchema.safeParse({
      email: "a@b.co",
      nombres: "Ana",
      apellidos: "Pérez",
      rol: "root",
      local_id: "",
    });

    expect(result.success).toBe(false);
  });

  it("acepta local_id nulo (administrador de local)", () => {
    const result = createUserSchema.safeParse({
      email: "a@b.co",
      nombres: "Ana",
      apellidos: "Pérez",
      documento: "",
      telefono: "",
      rol: "colaborador",
      local_id: null,
    });

    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.local_id).toBeUndefined();
    }
  });
});

describe("updateUserSchema", () => {
  it("interpreta el estado como booleano", () => {
    const result = updateUserSchema.safeParse({
      perfil_id: "aaaaaaaa-0000-0000-0000-0000000000a1",
      nombres: "Ana",
      apellidos: "Pérez",
      documento: "",
      telefono: "",
      rol: "auditor",
      activo: "false",
    });

    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.activo).toBe(false);
    }
  });

  it("permite omitir rol y estado para el autoservicio", () => {
    const result = updateUserSchema.safeParse({
      perfil_id: "aaaaaaaa-0000-0000-0000-0000000000a1",
      nombres: "Ana",
      apellidos: "Pérez",
      documento: "",
      telefono: "",
      rol: undefined,
      activo: undefined,
    });

    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.rol).toBeUndefined();
      expect(result.data.activo).toBeUndefined();
    }
  });
});
