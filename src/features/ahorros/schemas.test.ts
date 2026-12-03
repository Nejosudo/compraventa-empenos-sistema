// @vitest-environment node

import { describe, expect, it } from "vitest";
import {
  aporteAhorroSchema,
  aplicarAhorroSchema,
  planAhorroSchema,
  retiroAhorroSchema,
} from "@/features/ahorros/schemas";
import {
  ESTADO_AHORRO_LABELS,
  esEstadoAhorroOperativo,
} from "@/lib/ahorros/estados";

const UUID = "aaaaaaaa-0000-0000-0000-000000000001";

describe("planAhorroSchema", () => {
  it("aplica tasa y penalidad cero por defecto", () => {
    const result = planAhorroSchema.safeParse({
      cliente_id: UUID,
      meta_monto: "1000000",
      cuota: "100000",
      frecuencia: "mensual",
      fecha_inicio: "",
      tasa_ea: "",
      penalidad_retiro_pct: "",
      articulo_objetivo_id: "",
      aceptacion: "true",
      idempotency_key: "aho-test",
    });

    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.tasa_ea).toBe(0);
      expect(result.data.penalidad_retiro_pct).toBe(0);
      expect(result.data.aceptacion).toBe(true);
    }
  });

  it("rechaza una meta en cero", () => {
    const result = planAhorroSchema.safeParse({
      cliente_id: UUID,
      meta_monto: "0",
      cuota: "100000",
      frecuencia: "mensual",
      aceptacion: "true",
    });

    expect(result.success).toBe(false);
  });
});

describe("aporteAhorroSchema", () => {
  it("exige un aporte mínimo de 1 COP", () => {
    const result = aporteAhorroSchema.safeParse({
      plan_id: UUID,
      monto: "0",
      metodo_pago: "efectivo",
    });

    expect(result.success).toBe(false);
  });

  it("acepta un aporte con método y fecha", () => {
    const result = aporteAhorroSchema.safeParse({
      plan_id: UUID,
      monto: "50000",
      metodo_pago: "transferencia",
      fecha_efectiva: "2026-12-03",
    });

    expect(result.success).toBe(true);
  });
});

describe("retiroAhorroSchema", () => {
  it("normaliza la identidad no marcada como falsa", () => {
    const result = retiroAhorroSchema.safeParse({
      plan_id: UUID,
      monto: "100000",
      metodo_pago: "efectivo",
      motivo: "Retiro",
      identidad_verificada: null,
    });

    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.identidad_verificada).toBe(false);
    }
  });

  it("exige motivo", () => {
    const result = retiroAhorroSchema.safeParse({
      plan_id: UUID,
      monto: "100000",
      metodo_pago: "efectivo",
      motivo: "",
    });

    expect(result.success).toBe(false);
  });
});

describe("aplicarAhorroSchema", () => {
  it("usa efectivo como método por defecto", () => {
    const result = aplicarAhorroSchema.safeParse({
      plan_id: UUID,
      articulo_id: UUID,
      modalidad: "contado",
      metodo_pago_inicial: "",
    });

    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.metodo_pago_inicial).toBe("efectivo");
    }
  });
});

describe("estados de ahorro", () => {
  it("considera operativos solo activo y meta alcanzada", () => {
    expect(esEstadoAhorroOperativo("activo")).toBe(true);
    expect(esEstadoAhorroOperativo("meta_alcanzada")).toBe(true);
    expect(esEstadoAhorroOperativo("aplicado")).toBe(false);
    expect(ESTADO_AHORRO_LABELS.cancelado).toBe("Cancelado");
  });
});
