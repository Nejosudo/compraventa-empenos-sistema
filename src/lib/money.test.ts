// @vitest-environment node

import { describe, expect, it } from "vitest";
import { moneyToDb, parseMoneyInput, roundMoney } from "@/lib/money";

describe("parseMoneyInput", () => {
  it("interpreta formato colombiano con miles y coma decimal", () => {
    expect(parseMoneyInput("1.234,56").toFixed(2)).toBe("1234.56");
  });

  it("interpreta formato con punto decimal", () => {
    expect(parseMoneyInput("1234.56").toFixed(2)).toBe("1234.56");
  });

  it("interpreta enteros sin separadores", () => {
    expect(parseMoneyInput("250000").toFixed(2)).toBe("250000.00");
  });

  it("devuelve cero para entrada vacía", () => {
    expect(parseMoneyInput("   ").toFixed(2)).toBe("0.00");
  });
});

describe("roundMoney", () => {
  it("redondea half-up a 2 decimales", () => {
    expect(roundMoney("10.005").toFixed(2)).toBe("10.01");
    expect(roundMoney("10.004").toFixed(2)).toBe("10.00");
  });
});

describe("moneyToDb", () => {
  it("serializa siempre con 2 decimales", () => {
    expect(moneyToDb(1500)).toBe("1500.00");
    expect(moneyToDb("0.1")).toBe("0.10");
  });
});
