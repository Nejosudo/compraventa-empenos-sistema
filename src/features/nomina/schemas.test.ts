// @vitest-environment node

import { describe, expect, it } from "vitest";
import {
  actualizarTrabajadorSchema,
  anularPagoNominaSchema,
  pagoNominaSchema,
  trabajadorSchema,
} from "@/features/nomina/schemas";

describe("trabajadorSchema", () => {
  it("acepta salario vacío como cero", () => {
    const result = trabajadorSchema.safeParse({
      nombre: "Empleado",
      documento: "",
      cargo: "",
      salario_base: "",
    });

    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.salario_base).toBe(0);
      expect(result.data.documento).toBeUndefined();
    }
  });
});

describe("actualizarTrabajadorSchema", () => {
  it("interpreta activo desde el formulario", () => {
    const result = actualizarTrabajadorSchema.safeParse({
      trabajador_id: "aaaaaaaa-0000-0000-0000-000000000001",
      nombre: "Empleado",
      documento: "",
      cargo: "",
      salario_base: "1200000",
      activo: "true",
    });

    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.activo).toBe(true);
    }
  });
});

describe("pagoNominaSchema", () => {
  it("interpreta los conceptos como JSON", () => {
    const result = pagoNominaSchema.safeParse({
      trabajador_id: "aaaaaaaa-0000-0000-0000-000000000001",
      periodo_inicio: "2026-11-01",
      periodo_fin: "2026-11-30",
      fecha_efectiva: "2026-11-30",
      metodo_pago: "efectivo",
      conceptos: JSON.stringify([
        { concepto: "Salario", monto: 700000 },
        { concepto: "Comisión", monto: 300000 },
      ]),
      idempotency_key: "nomina-test",
    });

    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.conceptos).toHaveLength(2);
    }
  });

  it("rechaza conceptos vacíos", () => {
    const result = pagoNominaSchema.safeParse({
      trabajador_id: "aaaaaaaa-0000-0000-0000-000000000001",
      periodo_inicio: "2026-11-01",
      periodo_fin: "2026-11-30",
      metodo_pago: "efectivo",
      conceptos: "[]",
    });

    expect(result.success).toBe(false);
  });
});

describe("anularPagoNominaSchema", () => {
  it("exige motivo", () => {
    const result = anularPagoNominaSchema.safeParse({
      pago_id: "aaaaaaaa-0000-0000-0000-000000000001",
      motivo: "",
    });
    expect(result.success).toBe(false);
  });
});
