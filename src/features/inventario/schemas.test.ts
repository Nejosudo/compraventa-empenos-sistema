// @vitest-environment node

import { describe, expect, it } from "vitest";
import {
  articuloSchema,
  categoriaSchema,
  checklistSchema,
  conteoSchema,
  editarArticuloSchema,
  editarVehiculoSchema,
} from "@/features/inventario/schemas";

describe("categoriaSchema", () => {
  it("interpreta los requisitos como booleanos", () => {
    const result = categoriaSchema.safeParse({
      nombre: "Motos",
      padre_id: "",
      tipo_control: "vehiculo",
      requiere_serial: "false",
      requiere_placa: "true",
      requiere_traspaso: "true",
      requiere_soat: "true",
      requiere_tecnomecanica: "false",
    });

    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.requiere_placa).toBe(true);
      expect(result.data.requiere_serial).toBe(false);
      expect(result.data.padre_id).toBeUndefined();
    }
  });

  it("rechaza un tipo de control desconocido", () => {
    const result = categoriaSchema.safeParse({
      nombre: "Otra",
      tipo_control: "compuesto",
    });

    expect(result.success).toBe(false);
  });
});

describe("articuloSchema", () => {
  it("convierte valores numéricos y limpia opcionales vacíos", () => {
    const result = articuloSchema.safeParse({
      categoria_id: "aaaaaaaa-0000-0000-0000-000000000001",
      descripcion: "Laptop",
      marca: "",
      modelo: "",
      linea: "",
      anio: "2021",
      color: "",
      serial: "",
      placa: "",
      condicion: "usado",
      ubicacion: "",
      valor_avaluo: "1500000",
      precio_venta: "1800000",
      fecha_ingreso: "",
      observaciones: "",
      vehiculo_prenda: "false",
    });

    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.anio).toBe(2021);
      expect(result.data.valor_avaluo).toBe(1500000);
      expect(result.data.marca).toBeUndefined();
      expect(result.data.fecha_ingreso).toBeUndefined();
    }
  });

  it("rechaza precios negativos", () => {
    const result = articuloSchema.safeParse({
      categoria_id: "aaaaaaaa-0000-0000-0000-000000000001",
      descripcion: "Laptop",
      condicion: "usado",
      valor_avaluo: "-1",
      precio_venta: "0",
      vehiculo_prenda: "false",
    });

    expect(result.success).toBe(false);
  });
});

describe("checklistSchema", () => {
  it("acepta un alcance por ubicación", () => {
    const result = checklistSchema.safeParse({
      nombre: "Conteo vitrina",
      alcance_tipo: "ubicacion",
      categoria_id: "",
      ubicacion: "Vitrina 1",
    });

    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.alcance_tipo).toBe("ubicacion");
      expect(result.data.categoria_id).toBeUndefined();
    }
  });
});

describe("editarArticuloSchema", () => {
  it("permite omitir el avalúo al editar", () => {
    const result = editarArticuloSchema.safeParse({
      articulo_id: "aaaaaaaa-0000-0000-0000-000000000001",
      descripcion: "Laptop editada",
      marca: "",
      modelo: "",
      linea: "",
      anio: "",
      color: "",
      serial: "",
      placa: "",
      condicion: "usado",
      ubicacion: "",
      valor_avaluo: "",
      observaciones: "",
    });

    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.valor_avaluo).toBeUndefined();
      expect(result.data.anio).toBeUndefined();
    }
  });
});

describe("editarVehiculoSchema", () => {
  it("exige una placa válida", () => {
    const result = editarVehiculoSchema.safeParse({
      articulo_id: "aaaaaaaa-0000-0000-0000-000000000001",
      vehiculo_tipo: "moto",
      placa: "AB",
      vehiculo_prenda: "false",
    });

    expect(result.success).toBe(false);
  });
});

describe("conteoSchema", () => {
  it("no permite guardar pendiente como resultado", () => {
    const result = conteoSchema.safeParse({
      checklist_id: "aaaaaaaa-0000-0000-0000-000000000001",
      articulo_id: "aaaaaaaa-0000-0000-0000-000000000002",
      estado: "pendiente",
    });

    expect(result.success).toBe(false);
  });
});
