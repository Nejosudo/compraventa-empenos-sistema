// @vitest-environment node

import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

import { renderContratoPdf } from "@/lib/contratos/pdf/render";

describe("renderContratoPdf", () => {
  it("genera un PDF válido con tabla de cuotas", async () => {
    const buffer = await renderContratoPdf({
      numero: "CON000001",
      tipo: "FIN",
      contenido:
        "CONTRATO DE FINANCIAMIENTO\n\nEntre {{local.nombre}} y {{cliente.nombre_completo}} por {{financiamiento.monto_financiado}}.",
      snapshot: {
        local: {
          nombre: "Local de prueba",
          nit: "900000000",
          direccion: "Calle 1",
        },
        contrato: { fecha: "2026-12-04" },
        cliente: {
          nombre_completo: "Ana Pérez",
          documento: "123456",
        },
        financiamiento: { monto_financiado: 800000 },
        cuotas: [
          {
            numero: 1,
            fecha_vencimiento: "2027-01-04",
            cuota: 141800,
            capital: 124676,
            interes: 17124,
            saldo_capital: 675324,
          },
        ],
      },
      snapshotHash: "a".repeat(64),
      branding: {
        logo: readFileSync(
          join(process.cwd(), "public/contratos/logo-barbosa.png"),
        ),
        watermark: readFileSync(
          join(process.cwd(), "public/contratos/marca-agua-barbosa.png"),
        ),
        stamp: readFileSync(
          join(process.cwd(), "public/contratos/sello-barbosa.png"),
        ),
      },
    });

    expect(buffer.subarray(0, 4).toString()).toBe("%PDF");
    expect(buffer.length).toBeGreaterThan(1000);
  });
});
