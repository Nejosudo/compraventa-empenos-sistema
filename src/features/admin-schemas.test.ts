// @vitest-environment node

import { describe, expect, it } from "vitest";
import {
  createLocalSchema,
  localStateSchema,
} from "@/features/locales/schemas";
import {
  consecutivoSchema,
  parametroSchema,
} from "@/features/configuracion/schemas";

const localBase = {
  nombre: "Local Centro",
  nit: "",
  direccion: "",
  ciudad: "",
  departamento: "",
  telefono: "",
  email: "",
  zona_horaria: "America/Bogota",
  moneda: "COP",
};

describe("createLocalSchema", () => {
  it("acepta un local con administrador", () => {
    const result = createLocalSchema.safeParse({
      ...localBase,
      admin_email: "Admin@Test.Local",
      admin_nombres: "Ana",
      admin_apellidos: "Pérez",
    });

    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.admin_email).toBe("admin@test.local");
      expect(result.data.nit).toBeUndefined();
    }
  });

  it("rechaza una moneda inválida", () => {
    const result = createLocalSchema.safeParse({
      ...localBase,
      moneda: "peso",
      admin_email: "a@b.co",
      admin_nombres: "Ana",
      admin_apellidos: "Pérez",
    });

    expect(result.success).toBe(false);
  });
});

describe("localStateSchema", () => {
  it("solo acepta estados conocidos", () => {
    expect(
      localStateSchema.safeParse({
        local_id: "aaaaaaaa-0000-0000-0000-000000000001",
        estado: "suspendido",
      }).success,
    ).toBe(true);

    expect(
      localStateSchema.safeParse({
        local_id: "aaaaaaaa-0000-0000-0000-000000000001",
        estado: "borrado",
      }).success,
    ).toBe(false);
  });
});

describe("parametroSchema", () => {
  it("exige clave en minúsculas y tipo conocido", () => {
    expect(
      parametroSchema.safeParse({
        clave: "dias_gracia",
        tipo: "number",
        grupo: "operacion",
        valor: "0",
        descripcion: "",
      }).success,
    ).toBe(true);

    expect(
      parametroSchema.safeParse({
        clave: "Dias Gracia",
        tipo: "text",
        grupo: "operacion",
        valor: "0",
      }).success,
    ).toBe(false);
  });
});

describe("consecutivoSchema", () => {
  it("convierte números y rechaza longitudes fuera de rango", () => {
    const result = consecutivoSchema.safeParse({
      local_id: "aaaaaaaa-0000-0000-0000-000000000001",
      tipo: "venta",
      prefijo: "VEN",
      longitud: "6",
      ultimo_numero: "10",
      anio: "2026",
    });

    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.longitud).toBe(6);
      expect(result.data.ultimo_numero).toBe(10);
    }

    expect(
      consecutivoSchema.safeParse({
        local_id: "aaaaaaaa-0000-0000-0000-000000000001",
        tipo: "venta",
        prefijo: "VEN",
        longitud: "20",
        ultimo_numero: "0",
        anio: "2026",
      }).success,
    ).toBe(false);
  });
});
