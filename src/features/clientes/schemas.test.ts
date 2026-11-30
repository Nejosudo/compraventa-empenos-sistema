// @vitest-environment node

import { describe, expect, it } from "vitest";
import {
  contactoSchema,
  createClienteSchema,
  updateClienteSchema,
} from "@/features/clientes/schemas";

const base = {
  tipo_documento: "CC",
  documento: "10000001",
  nombres: "Ana",
  apellidos: "Pérez",
  razon_social: "",
  telefono: "3001112233",
  telefono_alt: "",
  email: "ana@test.local",
  direccion: "Calle 1 # 2-3",
  ciudad: "Bogotá",
  departamento: "Cundinamarca",
  fecha_nacimiento: "1990-01-01",
  tipo_cliente: "comprador",
};

describe("createClienteSchema", () => {
  it("acepta un cliente con documento y nombres", () => {
    const result = createClienteSchema.safeParse(base);

    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.documento).toBe("10000001");
      expect(result.data.razon_social).toBeUndefined();
    }
  });

  it("exige nombres o razón social", () => {
    const result = createClienteSchema.safeParse({
      ...base,
      nombres: "",
      apellidos: "",
      razon_social: "",
    });

    expect(result.success).toBe(false);
  });

  it("rechaza un documento demasiado corto", () => {
    const result = createClienteSchema.safeParse({
      ...base,
      documento: "12",
    });

    expect(result.success).toBe(false);
  });

  it("rechaza un correo inválido", () => {
    const result = createClienteSchema.safeParse({
      ...base,
      email: "correo-invalido",
    });

    expect(result.success).toBe(false);
  });
});

describe("updateClienteSchema", () => {
  it("exige el identificador del cliente", () => {
    const result = updateClienteSchema.safeParse(base);

    expect(result.success).toBe(false);
  });

  it("acepta el identificador y el estado", () => {
    const result = updateClienteSchema.safeParse({
      ...base,
      cliente_id: "aaaaaaaa-0000-0000-0000-000000000001",
      estado: "bloqueado",
    });

    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.estado).toBe("bloqueado");
    }
  });
});

describe("contactoSchema", () => {
  it("interpreta es_principal desde el formulario", () => {
    const result = contactoSchema.safeParse({
      cliente_id: "aaaaaaaa-0000-0000-0000-000000000001",
      nombre: "Luis",
      parentesco: "",
      telefono: "",
      email: "",
      es_principal: "true",
    });

    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.es_principal).toBe(true);
      expect(result.data.parentesco).toBeUndefined();
    }
  });
});
