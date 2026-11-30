// @vitest-environment node

import { describe, expect, it } from "vitest";
import {
  cancelarReservaSchema,
  convertirReservaSchema,
  reservaSchema,
} from "@/features/reservas/schemas";

const base = {
  articulo_id: "aaaaaaaa-0000-0000-0000-000000000001",
  cliente_id: "aaaaaaaa-0000-0000-0000-000000000002",
  monto_abono: "200000",
  fecha_limite: "2026-12-15",
  metodo_pago: "efectivo",
  condiciones: "",
  idempotency_key: "reserva-test",
};

describe("reservaSchema", () => {
  it("convierte el abono y exige fecha", () => {
    const result = reservaSchema.safeParse(base);

    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.monto_abono).toBe(200000);
      expect(result.data.fecha_limite).toBe("2026-12-15");
    }
  });

  it("rechaza abonos no positivos", () => {
    const result = reservaSchema.safeParse({ ...base, monto_abono: "0" });
    expect(result.success).toBe(false);
  });

  it("rechaza una fecha inválida", () => {
    const result = reservaSchema.safeParse({ ...base, fecha_limite: "15/12/2026" });
    expect(result.success).toBe(false);
  });
});

describe("convertirReservaSchema", () => {
  it("interpreta los pagos enviados como JSON", () => {
    const result = convertirReservaSchema.safeParse({
      reserva_id: "aaaaaaaa-0000-0000-0000-000000000003",
      pagos: JSON.stringify([
        { monto: 400000, metodo_pago: "efectivo", referencia: "" },
      ]),
    });

    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.pagos).toHaveLength(1);
    }
  });

  it("acepta pagos vacíos si el abono cubre el total", () => {
    const result = convertirReservaSchema.safeParse({
      reserva_id: "aaaaaaaa-0000-0000-0000-000000000003",
      pagos: "[]",
    });

    expect(result.success).toBe(true);
  });
});

describe("cancelarReservaSchema", () => {
  it("exige motivo", () => {
    const result = cancelarReservaSchema.safeParse({
      reserva_id: "aaaaaaaa-0000-0000-0000-000000000003",
      motivo: "",
    });
    expect(result.success).toBe(false);
  });
});
