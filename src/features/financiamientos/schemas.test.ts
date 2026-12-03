// @vitest-environment node

import { describe, expect, it } from "vitest";
import {
  financiamientoSchema,
  liquidacionFinanciamientoSchema,
  pagoFinanciamientoSchema,
  planFinanciamientoSchema,
} from "@/features/financiamientos/schemas";
import {
  DIAS_PERIODO,
  ESTADO_FINANCIAMIENTO_LABELS,
  esEstadoOperativo,
} from "@/lib/financiamientos/estados";

const UUID = "aaaaaaaa-0000-0000-0000-000000000001";

describe("planFinanciamientoSchema", () => {
  it("aplica valores por defecto de cuota inicial, redondeo y penalidad", () => {
    const result = planFinanciamientoSchema.safeParse({
      nombre: "Plan",
      frecuencia: "mensual",
      tasa_ea: "24",
      plazo_min: "3",
      plazo_max: "12",
      cuota_inicial_minima_pct: "",
      cuota_inicial_minima_valor: "",
      mora_mensual: "",
      dias_gracia: "",
      redondeo: "",
      penalidad_pct: "",
    });

    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.tasa_ea).toBe(24);
      expect(result.data.cuota_inicial_minima_pct).toBe(0);
      expect(result.data.redondeo).toBe(100);
      expect(result.data.penalidad_pct).toBe(0);
    }
  });

  it("rechaza tasas negativas", () => {
    const result = planFinanciamientoSchema.safeParse({
      nombre: "Plan",
      frecuencia: "mensual",
      tasa_ea: "-1",
      plazo_min: "3",
      plazo_max: "12",
    });

    expect(result.success).toBe(false);
  });
});

describe("financiamientoSchema", () => {
  it("acepta una venta financiada con aceptación", () => {
    const result = financiamientoSchema.safeParse({
      cliente_id: UUID,
      articulo_id: UUID,
      plan_id: UUID,
      precio_venta: "1000000",
      cuota_inicial: "200000",
      numero_cuotas: "6",
      metodo_pago_inicial: "efectivo",
      fecha_inicio: "2026-12-03",
      descuento: "",
      impuestos: "",
      aceptacion: "true",
      observaciones: "",
      idempotency_key: "fin-test",
    });

    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.precio_venta).toBe(1000000);
      expect(result.data.descuento).toBe(0);
      expect(result.data.aceptacion).toBe(true);
    }
  });

  it("rechaza un precio en cero", () => {
    const result = financiamientoSchema.safeParse({
      cliente_id: UUID,
      articulo_id: UUID,
      plan_id: UUID,
      precio_venta: "0",
      cuota_inicial: "0",
      numero_cuotas: "6",
      metodo_pago_inicial: "efectivo",
      aceptacion: "true",
    });

    expect(result.success).toBe(false);
  });
});

describe("pagoFinanciamientoSchema", () => {
  it("rechaza pagos no positivos", () => {
    const result = pagoFinanciamientoSchema.safeParse({
      financiamiento_id: UUID,
      monto: "0",
      metodo_pago: "efectivo",
    });

    expect(result.success).toBe(false);
  });
});

describe("liquidacionFinanciamientoSchema", () => {
  it("trata la condonación como falsa si no se marca", () => {
    const result = liquidacionFinanciamientoSchema.safeParse({
      financiamiento_id: UUID,
      metodo_pago: "transferencia",
      condonar_penalidad: null,
    });

    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.condonar_penalidad).toBe(false);
    }
  });
});

describe("estados de financiamiento", () => {
  it("mapea los días de cada frecuencia", () => {
    expect(DIAS_PERIODO.diaria).toBe(1);
    expect(DIAS_PERIODO.semanal).toBe(7);
    expect(DIAS_PERIODO.quincenal).toBe(15);
    expect(DIAS_PERIODO.mensual).toBe(30);
  });

  it("considera operativos solo los estados vigentes", () => {
    expect(esEstadoOperativo("activo")).toBe(true);
    expect(esEstadoOperativo("al_dia")).toBe(true);
    expect(esEstadoOperativo("en_mora")).toBe(true);
    expect(esEstadoOperativo("pagado")).toBe(false);
    expect(ESTADO_FINANCIAMIENTO_LABELS.pagado).toBe("Pagado");
  });
});
