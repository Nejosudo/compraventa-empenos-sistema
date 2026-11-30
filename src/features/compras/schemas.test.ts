// @vitest-environment node

import { describe, expect, it } from "vitest";
import {
  compraExistenteSchema,
  compraSchema,
  inversionSchema,
} from "@/features/compras/schemas";

const base = {
  cliente_id: "aaaaaaaa-0000-0000-0000-000000000001",
  precio_compra: "500000",
  metodo_pago: "efectivo",
  referencia: "",
  con_traspaso: "false",
  costo_traspaso: "",
  nota_traspaso: "",
  observaciones_compra: "",
  idempotency_key: "compra-test",
  categoria_id: "aaaaaaaa-0000-0000-0000-000000000002",
  descripcion: "Artículo comprado",
  marca: "",
  modelo: "",
  linea: "",
  anio: "",
  color: "",
  serial: "",
  placa: "",
  condicion: "usado",
  ubicacion: "",
  valor_avaluo: "0",
  precio_venta: "800000",
  fecha_ingreso: "",
  observaciones: "",
  vehiculo_prenda: "false",
};

describe("compraSchema", () => {
  it("convierte precios y costo de traspaso", () => {
    const result = compraSchema.safeParse({
      ...base,
      con_traspaso: "true",
      costo_traspaso: "50000",
    });

    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.precio_compra).toBe(500000);
      expect(result.data.costo_traspaso).toBe(50000);
      expect(result.data.con_traspaso).toBe(true);
    }
  });

  it("rechaza precios de compra no positivos", () => {
    const result = compraSchema.safeParse({
      ...base,
      precio_compra: "0",
    });

    expect(result.success).toBe(false);
  });

  it("exige cliente y categoría", () => {
    const result = compraSchema.safeParse({
      ...base,
      cliente_id: "",
      categoria_id: "",
    });

    expect(result.success).toBe(false);
  });
});

describe("inversionSchema", () => {
  it("acepta una inversión pendiente sin método", () => {
    const result = inversionSchema.safeParse({
      compra_id: "aaaaaaaa-0000-0000-0000-000000000001",
      tipo: "reparacion",
      descripcion: "Cambio de pantalla",
      monto: "100000",
      fecha_efectiva: "",
      metodo_pago: "",
    });

    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.metodo_pago).toBeUndefined();
    }
  });
});

describe("compraExistenteSchema", () => {
  it("exige el artículo existente y el vendedor", () => {
    const result = compraExistenteSchema.safeParse({
      cliente_id: "aaaaaaaa-0000-0000-0000-000000000001",
      articulo_id: "aaaaaaaa-0000-0000-0000-000000000002",
      precio_compra: "400000",
      metodo_pago: "efectivo",
      referencia: "",
      con_traspaso: "false",
      costo_traspaso: "",
      nota_traspaso: "",
      observaciones_compra: "",
      idempotency_key: "compra-existente",
    });

    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.articulo_id).toBe(
        "aaaaaaaa-0000-0000-0000-000000000002",
      );
      expect(result.data.costo_traspaso).toBe(0);
    }
  });

  it("rechaza un artículo vacío", () => {
    const result = compraExistenteSchema.safeParse({
      cliente_id: "aaaaaaaa-0000-0000-0000-000000000001",
      articulo_id: "",
      precio_compra: "400000",
      metodo_pago: "efectivo",
    });

    expect(result.success).toBe(false);
  });
});
