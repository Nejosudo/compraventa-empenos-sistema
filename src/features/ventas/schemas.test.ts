// @vitest-environment node

import { describe, expect, it } from "vitest";
import {
  anularVentaSchema,
  entregaSchema,
  ventaSchema,
} from "@/features/ventas/schemas";

const base = {
  cliente_id: "aaaaaaaa-0000-0000-0000-000000000001",
  articulo_id: "aaaaaaaa-0000-0000-0000-000000000002",
  precio_venta: "800000",
  descuento: "0",
  impuestos: "0",
  con_traspaso: "false",
  costo_traspaso: "0",
  nota_traspaso: "",
  autorizacion_motivo: "",
  observaciones: "",
  idempotency_key: "venta-test",
};

describe("ventaSchema", () => {
  it("interpreta los pagos enviados como JSON", () => {
    const result = ventaSchema.safeParse({
      ...base,
      pagos: JSON.stringify([
        { monto: 500000, metodo_pago: "efectivo", referencia: "" },
        { monto: 300000, metodo_pago: "transferencia", referencia: "TRX" },
      ]),
    });

    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.pagos).toHaveLength(2);
      expect(result.data.pagos[0]?.monto).toBe(500000);
    }
  });

  it("rechaza un JSON de pagos inválido", () => {
    const result = ventaSchema.safeParse({
      ...base,
      pagos: "no-es-json",
    });

    expect(result.success).toBe(false);
  });

  it("exige al menos un pago", () => {
    const result = ventaSchema.safeParse({
      ...base,
      pagos: "[]",
    });

    expect(result.success).toBe(false);
  });

  it("rechaza precios no positivos", () => {
    const result = ventaSchema.safeParse({
      ...base,
      precio_venta: "0",
      pagos: JSON.stringify([
        { monto: 0, metodo_pago: "efectivo", referencia: "" },
      ]),
    });

    expect(result.success).toBe(false);
  });
});

describe("entregaSchema", () => {
  it("exige el nombre del receptor", () => {
    const result = entregaSchema.safeParse({
      venta_id: "aaaaaaaa-0000-0000-0000-000000000001",
      receptor_nombre: "",
    });

    expect(result.success).toBe(false);
  });
});

describe("anularVentaSchema", () => {
  it("exige motivo", () => {
    const result = anularVentaSchema.safeParse({
      venta_id: "aaaaaaaa-0000-0000-0000-000000000001",
      motivo: "",
    });

    expect(result.success).toBe(false);
  });
});
