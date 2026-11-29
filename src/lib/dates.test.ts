// @vitest-environment node

import { describe, expect, it } from "vitest";
import {
  formatBusinessDate,
  formatDateTime,
  todayBusinessDate,
} from "@/lib/dates";

describe("formatBusinessDate", () => {
  it("no desplaza una fecha date-only por zona horaria", () => {
    expect(formatBusinessDate("2026-11-29")).toBe("29/11/2026");
    expect(formatBusinessDate("2026-01-01")).toBe("01/01/2026");
  });

  it("formatea timestamps en zona Bogotá", () => {
    // 2026-11-29 05:00 UTC = 2026-11-29 00:00 en America/Bogota.
    expect(formatBusinessDate("2026-11-29T05:00:00Z")).toBe("29/11/2026");
  });
});

describe("formatDateTime", () => {
  it("convierte UTC a hora de Bogotá", () => {
    expect(formatDateTime("2026-11-29T05:00:00Z")).toBe("29/11/2026 00:00");
    expect(formatDateTime("2026-11-29T17:30:00Z")).toBe("29/11/2026 12:30");
  });
});

describe("todayBusinessDate", () => {
  it("usa el calendario de Bogotá, no UTC", () => {
    expect(todayBusinessDate(new Date("2026-11-30T02:00:00Z"))).toBe(
      "2026-11-29",
    );
    expect(todayBusinessDate(new Date("2026-11-30T06:00:00Z"))).toBe(
      "2026-11-30",
    );
  });
});
