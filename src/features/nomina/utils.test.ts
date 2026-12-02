// @vitest-environment node

import { describe, expect, it } from "vitest";
import { aplicarSalarioBase } from "@/features/nomina/utils";

describe("aplicarSalarioBase", () => {
  it("precarga el salario en el concepto Salario", () => {
    const conceptos = aplicarSalarioBase(
      [
        { concepto: "Salario", monto: "" },
        { concepto: "Comisión", monto: "100000" },
      ],
      1500000,
    );

    expect(conceptos[0]?.monto).toBe("1500000");
    expect(conceptos[1]?.monto).toBe("100000");
  });

  it("no cambia otros conceptos si no existe Salario", () => {
    const original = [{ concepto: "Comisión", monto: "100000" }];
    const conceptos = aplicarSalarioBase(original, 1500000);

    expect(conceptos).toEqual(original);
  });

  it("deja el monto vacío si el salario base es cero", () => {
    const conceptos = aplicarSalarioBase(
      [{ concepto: "Salario", monto: "100" }],
      0,
    );

    expect(conceptos[0]?.monto).toBe("");
  });
});
