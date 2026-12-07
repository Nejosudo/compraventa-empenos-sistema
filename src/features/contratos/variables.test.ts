// @vitest-environment node

import { describe, expect, it } from "vitest";
import {
  dividirBloquesContrato,
  extraerVariablesContrato,
  resolverTextoContrato,
  tituloContrato,
} from "@/lib/contratos/variables";

describe("extraerVariablesContrato", () => {
  it("extrae y ordena variables sin duplicados", () => {
    const variables = extraerVariablesContrato(
      "Hola {{cliente.nombre_completo}} {{ empeno.monto_prestado }} {{cliente.nombre_completo}}",
    );

    expect(variables).toEqual([
      "cliente.nombre_completo",
      "empeno.monto_prestado",
    ]);
  });
});

describe("resolverTextoContrato", () => {
  it("reemplaza variables y formatea dinero, fechas y booleanos", () => {
    const texto = resolverTextoContrato(
      "{{cliente.nombre_completo}} debe {{empeno.monto_prestado}} el {{empeno.fecha_vencimiento}} · {{vehiculo.prenda}}",
      {
        cliente: { nombre_completo: "Ana Pérez" },
        empeno: {
          monto_prestado: 1000000,
          fecha_vencimiento: "2026-12-31",
        },
        vehiculo: { prenda: false },
      },
    );

    expect(texto).toContain("Ana Pérez");
    expect(texto).toContain("31/12/2026");
    expect(texto).toContain("No");
    expect(texto).not.toContain("{{");
    expect(texto).toMatch(/1\.000\.000/);
    expect(texto).not.toContain("$");
  });

  it("no formatea el año del vehículo como dinero", () => {
    const texto = resolverTextoContrato("MODELO: {{vehiculo.modelo_anio}}", {
      vehiculo: { modelo_anio: 2027 },
    });

    expect(texto).toBe("MODELO: 2027");
  });

  it("respeta el separador decimal colombiano en tasas", () => {
    const texto = resolverTextoContrato(
      "Tasa: {{financiamiento.tasa_ea}}%",
      { financiamiento: { tasa_ea: 30.5 } },
    );

    expect(texto).toBe("Tasa: 30,5%");
  });

  it("usa guion cuando el dato no existe", () => {
    const texto = resolverTextoContrato("{{cliente.telefono}}", {
      cliente: {},
    });

    expect(texto).toBe("—");
  });
});

describe("dividirBloquesContrato", () => {
  it("separa títulos y párrafos", () => {
    const bloques = dividirBloquesContrato(
      "CONTRATO DE EMPEÑO\n\nPrimer párrafo.\n\nSegundo párrafo.",
    );

    expect(bloques).toEqual([
      { tipo: "titulo", texto: "CONTRATO DE EMPEÑO" },
      { tipo: "parrafo", texto: "Primer párrafo." },
      { tipo: "parrafo", texto: "Segundo párrafo." },
    ]);
  });

  it("agrupa los datos cortos de etiqueta para no partirlos", () => {
    const bloques = dividirBloquesContrato(
      "PLACA: ABC12D\n\nMARCA: Yamaha\n\nMOTOR: M123456\n\nPRIMERA: cláusula del contrato.",
    );

    expect(bloques).toEqual([
      {
        tipo: "parrafo",
        texto: "PLACA: ABC12D\nMARCA: Yamaha\nMOTOR: M123456",
      },
      { tipo: "parrafo", texto: "PRIMERA: cláusula del contrato." },
    ]);
  });
});

describe("tituloContrato", () => {
  it("traduce el tipo de contrato", () => {
    expect(tituloContrato("FIN")).toBe("Contrato de financiamiento");
    expect(tituloContrato("AHO")).toBe("Contrato de ahorro programado");
  });
});
