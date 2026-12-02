// @vitest-environment node

import { describe, expect, it } from "vitest";
import {
  adjudicacionEmpenoSchema,
  empenoSchema,
  pagoEmpenoSchema,
  planEmpenoSchema,
  recuperacionEmpenoSchema,
} from "@/features/empenos/schemas";

describe("planEmpenoSchema", () => {
  it("aplica valores por defecto de gracia y mora", () => {
    const result = planEmpenoSchema.safeParse({
      nombre: "Plan",
      tasa_interes_mensual: "10",
      plazo_default_dias: "30",
      dias_gracia: "",
      tasa_mora_mensual: "",
      cargo_admin: "",
      redondeo: "",
      porcentaje_max_avaluo: "50",
    });

    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.tasa_interes_mensual).toBe(10);
      expect(result.data.dias_gracia).toBe(0);
      expect(result.data.tasa_mora_mensual).toBe(0);
    }
  });
});

describe("empenoSchema", () => {
  it("acepta un empeño con artículo y aceptación", () => {
    const result = empenoSchema.safeParse({
      cliente_id: "aaaaaaaa-0000-0000-0000-000000000001",
      plan_id: "aaaaaaaa-0000-0000-0000-000000000002",
      monto_prestado: "500000",
      valor_avaluo: "1000000",
      plazo_dias: "30",
      fecha_inicio: "2026-12-02",
      metodo_pago: "efectivo",
      aceptacion: "true",
      observaciones_empeno: "",
      idempotency_key: "empeno-test",
      categoria_id: "aaaaaaaa-0000-0000-0000-000000000003",
      descripcion: "Garantía",
      marca: "",
      modelo: "",
      linea: "",
      anio: "",
      color: "",
      serial: "",
      placa: "",
      condicion: "usado",
      ubicacion: "",
      fecha_ingreso: "",
      observaciones: "",
      vehiculo_prenda: "false",
    });

    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.monto_prestado).toBe(500000);
      expect(result.data.aceptacion).toBe(true);
    }
  });

  it("rechaza montos no positivos", () => {
    const result = empenoSchema.safeParse({
      cliente_id: "aaaaaaaa-0000-0000-0000-000000000001",
      plan_id: "aaaaaaaa-0000-0000-0000-000000000002",
      monto_prestado: "0",
      valor_avaluo: "1000000",
      metodo_pago: "efectivo",
      aceptacion: "true",
      categoria_id: "aaaaaaaa-0000-0000-0000-000000000003",
      descripcion: "Garantía",
      condicion: "usado",
      vehiculo_prenda: "false",
    });

    expect(result.success).toBe(false);
  });
});

describe("pagoEmpenoSchema", () => {
  it("rechaza pagos no positivos", () => {
    const result = pagoEmpenoSchema.safeParse({
      empeno_id: "aaaaaaaa-0000-0000-0000-000000000001",
      monto: "0",
      metodo_pago: "efectivo",
    });

    expect(result.success).toBe(false);
  });
});

describe("recuperacionEmpenoSchema", () => {
  it("exige fecha y motivo", () => {
    const result = recuperacionEmpenoSchema.safeParse({
      empeno_id: "aaaaaaaa-0000-0000-0000-000000000001",
      monto_extra: "100000",
      fecha_limite: "2026-12-10",
      motivo: "",
    });

    expect(result.success).toBe(false);
  });
});

describe("adjudicacionEmpenoSchema", () => {
  it("acepta valor y precio de venta", () => {
    const result = adjudicacionEmpenoSchema.safeParse({
      empeno_id: "aaaaaaaa-0000-0000-0000-000000000001",
      valor_adjudicacion: "600000",
      precio_venta: "800000",
      observaciones: "",
    });

    expect(result.success).toBe(true);
  });
});
