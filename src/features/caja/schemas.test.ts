// @vitest-environment node

import { describe, expect, it } from "vitest";
import {
  abrirCajaSchema,
  cerrarCajaSchema,
  gastoSchema,
  movimientoCajaSchema,
} from "@/features/caja/schemas";

describe("abrirCajaSchema", () => {
  it("convierte el saldo inicial a número", () => {
    const result = abrirCajaSchema.safeParse({
      saldo_apertura: "500000",
      observaciones: "",
      justificacion: "",
    });

    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.saldo_apertura).toBe(500000);
    }
  });

  it("rechaza saldos negativos", () => {
    const result = abrirCajaSchema.safeParse({ saldo_apertura: "-1" });
    expect(result.success).toBe(false);
  });
});

describe("movimientoCajaSchema", () => {
  it("acepta un egreso en efectivo", () => {
    const result = movimientoCajaSchema.safeParse({
      tipo: "egreso",
      categoria: "compra",
      monto: "150000",
      metodo_pago: "efectivo",
      descripcion: "Compra menor",
      fecha_efectiva: "",
    });

    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.monto).toBe(150000);
      expect(result.data.fecha_efectiva).toBeUndefined();
    }
  });

  it("rechaza montos no positivos", () => {
    const result = movimientoCajaSchema.safeParse({
      tipo: "ingreso",
      categoria: "venta",
      monto: "0",
      metodo_pago: "efectivo",
      descripcion: "Cero",
    });

    expect(result.success).toBe(false);
  });
});

describe("cerrarCajaSchema", () => {
  it("exige una sesión válida", () => {
    const result = cerrarCajaSchema.safeParse({
      sesion_id: "no-es-uuid",
      saldo_contado: "1000",
    });
    expect(result.success).toBe(false);
  });
});

describe("gastoSchema", () => {
  it("exige el tipo de gasto", () => {
    const result = gastoSchema.safeParse({
      tipo_gasto_id: "",
      monto: "1000",
      metodo_pago: "efectivo",
      descripcion: "Papelería",
    });
    expect(result.success).toBe(false);
  });
});
