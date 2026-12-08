import { createHash } from "node:crypto";

import { formatCOP } from "@/lib/money";

import type {
  ReporteCarteraData,
  ReporteData,
  ReporteInventarioData,
} from "./queries";

export type ReporteVista = "operacion" | "cartera" | "inventario";
export type ReporteFormato = "csv" | "pdf";

export type ReporteDetalle = {
  ventas: Array<{
    numero: string;
    total: number;
    fecha_efectiva: string;
    estado: string;
  }>;
  compras: Array<{
    numero: string;
    precio_compra: number;
    fecha_efectiva: string;
    estado: string;
  }>;
  gastos: Array<{
    descripcion: string;
    monto: number;
    fecha_efectiva: string;
    anulado: boolean;
  }>;
  nomina: Array<{
    monto_total: number;
    fecha_efectiva: string;
    estado: string;
  }>;
};

export type ReporteContenido = {
  titulo: string;
  resumen: Array<{ etiqueta: string; valor: string }>;
  tablas: Array<{
    titulo: string;
    encabezados: string[];
    filas: string[][];
  }>;
};

export type ReporteMeta = {
  localNombre: string;
  usuarioEmail: string;
  desde: string;
  hasta: string;
  generadoEn: string;
  hash: string;
};

type FormatoSalida = "csv" | "pdf";

function dinero(valor: number | null | undefined, formato: FormatoSalida): string {
  const numero = Number(valor ?? 0);
  return formato === "csv" ? numero.toFixed(2) : formatCOP(numero);
}

function porcentaje(valor: number | null | undefined): string {
  return valor === null || valor === undefined
    ? "—"
    : `${Number(valor).toFixed(2)}%`;
}

function texto(valor: unknown): string {
  return valor === null || valor === undefined ? "—" : String(valor);
}

export function construirContenidoReporte(
  vista: ReporteVista,
  data:
    | { reporte: ReporteData; detalle: ReporteDetalle }
    | ReporteCarteraData
    | ReporteInventarioData,
  formato: FormatoSalida = "pdf",
): ReporteContenido {
  if (vista === "cartera") {
    const cartera = data as ReporteCarteraData;

    return {
      titulo: "Reporte de cartera",
      resumen: [
        { etiqueta: "Empeños activos", valor: texto(cartera.empenos.activos) },
        {
          etiqueta: "Capital de empeños por recuperar",
          valor: dinero(cartera.empenos.capital_por_recuperar, formato),
        },
        {
          etiqueta: "Interés de empeños por cobrar",
          valor: dinero(cartera.empenos.interes_por_cobrar, formato),
        },
        {
          etiqueta: "Financiamientos activos",
          valor: texto(cartera.financiamientos.activos),
        },
        {
          etiqueta: "Saldo de capital financiado",
          valor: dinero(cartera.financiamientos.saldo_capital, formato),
        },
        {
          etiqueta: "Cuotas vencidas",
          valor: texto(cartera.financiamientos.cuotas_vencidas),
        },
        {
          etiqueta: "Clientes en mora",
          valor: texto(cartera.financiamientos.clientes_en_mora),
        },
        {
          etiqueta: "Saldo de ahorro",
          valor: dinero(cartera.ahorro.saldo_total, formato),
        },
      ],
      tablas: [
        {
          titulo: "Empeños",
          encabezados: ["Indicador", "Valor"],
          filas: [
            ["Activos", texto(cartera.empenos.activos)],
            ["Vencidos", texto(cartera.empenos.vencidos)],
            ["En recuperación", texto(cartera.empenos.en_recuperacion)],
            [
              "Colocados en el período",
              texto(cartera.empenos.colocados_periodo),
            ],
            [
              "Capital colocado en el período",
              dinero(cartera.empenos.capital_colocado_periodo, formato),
            ],
            [
              "Capital por recuperar",
              dinero(cartera.empenos.capital_por_recuperar, formato),
            ],
            [
              "Interés por cobrar",
              dinero(cartera.empenos.interes_por_cobrar, formato),
            ],
            [
              "Recuperado en el período",
              dinero(cartera.empenos.recuperado_periodo, formato),
            ],
          ],
        },
        {
          titulo: "Financiamientos",
          encabezados: ["Indicador", "Valor"],
          filas: [
            ["Activos", texto(cartera.financiamientos.activos)],
            [
              "Colocados en el período",
              texto(cartera.financiamientos.colocados_periodo),
            ],
            [
              "Capital colocado en el período",
              dinero(cartera.financiamientos.capital_colocado_periodo, formato),
            ],
            [
              "Saldo de capital",
              dinero(cartera.financiamientos.saldo_capital, formato),
            ],
            [
              "Saldo de interés",
              dinero(cartera.financiamientos.saldo_interes, formato),
            ],
            ["Mora", dinero(cartera.financiamientos.mora, formato)],
            ["Cuotas vencidas", texto(cartera.financiamientos.cuotas_vencidas)],
            ["Clientes en mora", texto(cartera.financiamientos.clientes_en_mora)],
            [
              "Recuperado en el período",
              dinero(cartera.financiamientos.recuperado_periodo, formato),
            ],
          ],
        },
        {
          titulo: "Ahorro",
          encabezados: ["Indicador", "Valor"],
          filas: [
            ["Planes activos", texto(cartera.ahorro.planes_activos)],
            ["Saldo total", dinero(cartera.ahorro.saldo_total, formato)],
            [
              "Aportes del período",
              dinero(cartera.ahorro.aportes_periodo, formato),
            ],
            [
              "Retiros del período",
              dinero(cartera.ahorro.retiros_periodo, formato),
            ],
          ],
        },
      ],
    };
  }

  if (vista === "inventario") {
    const inventario = data as ReporteInventarioData;

    return {
      titulo: "Reporte de inventario",
      resumen: [
        {
          etiqueta: "Inventario propio (unidades)",
          valor: texto(inventario.inventario.propio.unidades),
        },
        {
          etiqueta: "Inventario propio (costo)",
          valor: dinero(inventario.inventario.propio.costo, formato),
        },
        {
          etiqueta: "Ventas del período",
          valor: dinero(inventario.ventas.total, formato),
        },
        {
          etiqueta: "Utilidad bruta",
          valor: dinero(inventario.ventas.utilidad, formato),
        },
        {
          etiqueta: "Margen",
          valor: porcentaje(inventario.ventas.margen_pct),
        },
        {
          etiqueta: "Rotación",
          valor: inventario.rotacion.valor?.toFixed(2) ?? "—",
        },
        {
          etiqueta: "Artículos sin movimiento",
          valor: texto(inventario.sin_movimiento),
        },
        {
          etiqueta: "Artículos sin costo",
          valor: texto(inventario.sin_costo),
        },
      ],
      tablas: [
        {
          titulo: "Inventario por propiedad",
          encabezados: ["Propiedad", "Unidades", "Costo", "Precio"],
          filas: [
            [
              "Propio",
              texto(inventario.inventario.propio.unidades),
              dinero(inventario.inventario.propio.costo, formato),
              dinero(inventario.inventario.propio.precio, formato),
            ],
            [
              "Garantía",
              texto(inventario.inventario.garantia.unidades),
              dinero(inventario.inventario.garantia.costo, formato),
              dinero(inventario.inventario.garantia.precio, formato),
            ],
            [
              "Adjudicado",
              texto(inventario.inventario.adjudicado.unidades),
              dinero(inventario.inventario.adjudicado.costo, formato),
              dinero(inventario.inventario.adjudicado.precio, formato),
            ],
          ],
        },
        {
          titulo: "Ventas y rotación",
          encabezados: ["Indicador", "Valor"],
          filas: [
            ["Ventas", texto(inventario.ventas.count)],
            ["Total vendido", dinero(inventario.ventas.total, formato)],
            ["Costo de ventas", dinero(inventario.ventas.costo, formato)],
            ["Utilidad bruta", dinero(inventario.ventas.utilidad, formato)],
            ["Margen", porcentaje(inventario.ventas.margen_pct)],
            [
              "Inventario inicial estimado",
              dinero(inventario.rotacion.inventario_inicial, formato),
            ],
            [
              "Inventario promedio",
              dinero(inventario.rotacion.inventario_promedio, formato),
            ],
            ["Rotación", inventario.rotacion.valor?.toFixed(2) ?? "—"],
          ],
        },
        {
          titulo: "Artículos sin costo",
          encabezados: ["Código", "Descripción", "Estado"],
          filas:
            inventario.detalle_sin_costo.length > 0
              ? inventario.detalle_sin_costo.map((item) => [
                  item.codigo_interno,
                  item.descripcion,
                  item.estado,
                ])
              : [["—", "Sin artículos sin costo", "—"]],
        },
      ],
    };
  }

  const { reporte, detalle } = data as {
    reporte: ReporteData;
    detalle: ReporteDetalle;
  };

  return {
    titulo: "Reporte de operación",
    resumen: [
      { etiqueta: "Ventas netas", valor: dinero(reporte.ventas_total, formato) },
      { etiqueta: "Costo de ventas", valor: dinero(reporte.costo_ventas, formato) },
      {
        etiqueta: "Utilidad bruta",
        valor: dinero(reporte.utilidad_bruta, formato),
      },
      {
        etiqueta: "Utilidad neta",
        valor: dinero(reporte.utilidad_neta, formato),
      },
      { etiqueta: "Compras", valor: dinero(reporte.compras_total, formato) },
      { etiqueta: "Gastos", valor: dinero(reporte.gastos_total, formato) },
      { etiqueta: "Nómina", valor: dinero(reporte.nomina_total, formato) },
      {
        etiqueta: "Flujo operativo",
        valor: dinero(reporte.flujo_total, formato),
      },
      {
        etiqueta: "Ahorro neto",
        valor: dinero(reporte.ahorro_neto, formato),
      },
      {
        etiqueta: "Flujo total de caja",
        valor: dinero(reporte.flujo_caja_total, formato),
      },
      {
        etiqueta: "Pagos por verificar",
        valor: texto(reporte.pagos_pendientes_count),
      },
    ],
    tablas: [
      {
        titulo: "Pagos por método",
        encabezados: ["Método", "Ingresos", "Egresos", "Neto"],
        filas:
          reporte.por_metodo.length > 0
            ? reporte.por_metodo.map((item) => [
                item.metodo_pago,
                dinero(item.ingresos, formato),
                dinero(item.egresos, formato),
                dinero(item.ingresos - item.egresos, formato),
              ])
            : [["—", "0.00", "0.00", "0.00"]],
      },
      {
        titulo: "Ahorro por método",
        encabezados: ["Método", "Aportes", "Retiros", "Neto"],
        filas:
          reporte.por_metodo_ahorro.length > 0
            ? reporte.por_metodo_ahorro.map((item) => [
                item.metodo_pago,
                dinero(item.ingresos, formato),
                dinero(item.egresos, formato),
                dinero(item.ingresos - item.egresos, formato),
              ])
            : [["—", "0.00", "0.00", "0.00"]],
      },
      {
        titulo: "Ventas del período",
        encabezados: ["Número", "Fecha", "Estado", "Total"],
        filas: detalle.ventas.map((venta) => [
          venta.numero,
          venta.fecha_efectiva,
          venta.estado,
          dinero(venta.total, formato),
        ]),
      },
      {
        titulo: "Compras del período",
        encabezados: ["Número", "Fecha", "Estado", "Total"],
        filas: detalle.compras.map((compra) => [
          compra.numero,
          compra.fecha_efectiva,
          compra.estado,
          dinero(compra.precio_compra, formato),
        ]),
      },
      {
        titulo: "Gastos del período",
        encabezados: ["Descripción", "Fecha", "Estado", "Monto"],
        filas: detalle.gastos.map((gasto) => [
          gasto.descripcion,
          gasto.fecha_efectiva,
          gasto.anulado ? "anulado" : "vigente",
          dinero(gasto.monto, formato),
        ]),
      },
      {
        titulo: "Nómina del período",
        encabezados: ["Fecha", "Estado", "Total"],
        filas: detalle.nomina.map((pago) => [
          pago.fecha_efectiva,
          pago.estado,
          dinero(pago.monto_total, formato),
        ]),
      },
    ],
  };
}

export function escaparCsv(valor: string): string {
  if (/[",\n\r]/.test(valor)) {
    return `"${valor.replaceAll('"', '""')}"`;
  }

  return valor;
}

function filaCsv(valores: string[]): string {
  return valores.map(escaparCsv).join(",");
}

export function construirCuerpoCsv(contenido: ReporteContenido): string {
  const lineas: string[] = [];

  for (const item of contenido.resumen) {
    lineas.push(filaCsv([item.etiqueta, item.valor]));
  }

  for (const tabla of contenido.tablas) {
    lineas.push("");
    lineas.push(filaCsv([tabla.titulo]));
    lineas.push(filaCsv(tabla.encabezados));
    for (const fila of tabla.filas) {
      lineas.push(filaCsv(fila));
    }
  }

  return lineas.join("\r\n");
}

export function hashTexto(texto: string): string {
  return createHash("sha256").update(texto, "utf8").digest("hex");
}

export function construirCsvCompleto(
  contenido: ReporteContenido,
  meta: ReporteMeta,
  hash: string,
): string {
  const encabezado = [
    filaCsv(["Reporte", contenido.titulo]),
    filaCsv(["Local", meta.localNombre]),
    filaCsv(["Desde", meta.desde]),
    filaCsv(["Hasta", meta.hasta]),
    filaCsv(["Generado", meta.generadoEn]),
    filaCsv(["Usuario", meta.usuarioEmail]),
    filaCsv(["Hash de datos (SHA-256)", hash]),
    "",
  ].join("\r\n");

  return `${encabezado}\r\n${construirCuerpoCsv(contenido)}`;
}

export function nombreArchivoReporte(
  vista: ReporteVista,
  desde: string,
  hasta: string,
  formato: ReporteFormato,
): string {
  return `reporte-${vista}-${desde}-${hasta}.${formato}`;
}
