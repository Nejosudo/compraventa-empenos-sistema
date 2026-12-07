import { Document, Image, Page, StyleSheet, Text, View } from "@react-pdf/renderer";

import type { BrandingPdf } from "@/lib/contratos/pdf/documento";
import { formatBusinessDate } from "@/lib/dates";
import { formatCOP } from "@/lib/money";

type Snapshot = Record<string, unknown>;

type ItemPdf = {
  descripcion?: string;
  cantidad?: number;
  valor_unitario?: number;
  descuento?: number;
  impuesto_valor?: number;
  total?: number;
};

type PagoPdf = {
  monto?: number;
  metodo?: string;
  referencia?: string;
  fecha?: string;
  estado_verificacion?: string;
};

export type FacturaPdfProps = {
  numero: string;
  tipo: "factura" | "recibo";
  estado: string;
  snapshot: Snapshot;
  snapshotHash: string;
  copia?: boolean;
  branding?: BrandingPdf;
};

const styles = StyleSheet.create({
  page: {
    paddingTop: 40,
    paddingBottom: 52,
    paddingHorizontal: 42,
    fontFamily: "Times-Roman",
    fontSize: 10,
    color: "#111111",
  },
  watermark: {
    position: "absolute",
    top: 170,
    left: 70,
    width: 460,
    height: 307,
    opacity: 0.07,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    borderBottomWidth: 1,
    borderBottomColor: "#999999",
    paddingBottom: 8,
    marginBottom: 14,
  },
  headerLeft: {
    flexDirection: "row",
    gap: 10,
    alignItems: "flex-start",
    flex: 1,
  },
  logo: {
    width: 88,
    height: 59,
    objectFit: "contain",
  },
  local: {
    fontFamily: "Times-Bold",
    fontSize: 12,
  },
  muted: {
    fontSize: 8,
    color: "#555555",
  },
  meta: {
    textAlign: "right",
  },
  metaNumero: {
    fontFamily: "Times-Bold",
    fontSize: 12,
  },
  copyMark: {
    position: "absolute",
    top: 108,
    right: 42,
    borderWidth: 1,
    borderColor: "#555555",
    paddingVertical: 2,
    paddingHorizontal: 5,
    fontFamily: "Times-Bold",
    fontSize: 9,
    color: "#555555",
    letterSpacing: 2,
  },
  voidMark: {
    marginTop: 8,
    marginBottom: 6,
    paddingVertical: 5,
    paddingHorizontal: 8,
    borderWidth: 2,
    borderColor: "#111111",
    fontFamily: "Times-Bold",
    fontSize: 12,
    textAlign: "center",
    letterSpacing: 3,
  },
  title: {
    fontFamily: "Times-Bold",
    fontSize: 15,
    marginBottom: 8,
  },
  subtitle: {
    fontFamily: "Times-Bold",
    fontSize: 10,
    marginTop: 10,
    marginBottom: 4,
  },
  paragraph: {
    lineHeight: 1.45,
    textAlign: "justify",
    marginBottom: 4,
  },
  grid: {
    flexDirection: "row",
    gap: 18,
    marginBottom: 8,
  },
  column: {
    flex: 1,
  },
  label: {
    fontSize: 8,
    color: "#555555",
  },
  value: {
    fontSize: 10,
    marginBottom: 3,
  },
  tableHeader: {
    flexDirection: "row",
    borderBottomWidth: 1,
    borderBottomColor: "#777777",
    paddingBottom: 3,
    marginTop: 8,
    fontSize: 8,
    fontFamily: "Times-Bold",
  },
  tableRow: {
    flexDirection: "row",
    borderBottomWidth: 0.5,
    borderBottomColor: "#dddddd",
    paddingVertical: 4,
    fontSize: 9,
  },
  cell: {
    paddingRight: 3,
  },
  cellRight: {
    paddingRight: 3,
    textAlign: "right",
  },
  totals: {
    width: "45%",
    marginLeft: "auto",
    marginTop: 8,
  },
  totalRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingVertical: 1,
    fontSize: 9,
  },
  totalFinal: {
    flexDirection: "row",
    justifyContent: "space-between",
    borderTopWidth: 1,
    borderTopColor: "#777777",
    paddingTop: 4,
    marginTop: 3,
    fontFamily: "Times-Bold",
    fontSize: 11,
  },
  signature: {
    marginTop: 30,
    flexDirection: "row",
    justifyContent: "space-between",
  },
  signatureLine: {
    width: "45%",
    borderTopWidth: 1,
    borderTopColor: "#555555",
    paddingTop: 4,
    fontSize: 8,
  },
  footer: {
    position: "absolute",
    bottom: 22,
    left: 42,
    right: 42,
    fontSize: 7,
    color: "#666666",
    flexDirection: "row",
    justifyContent: "space-between",
  },
});

function texto(value: unknown): string {
  if (value === null || value === undefined || value === "") return "—";
  return String(value);
}

function dinero(value: unknown): string {
  if (value === null || value === undefined || value === "") return "—";
  const numero = typeof value === "number" ? value : Number(value);
  return Number.isFinite(numero) ? formatCOP(numero) : "—";
}

function fecha(value: unknown): string {
  if (typeof value !== "string" || value.length < 10) return "—";
  return formatBusinessDate(value);
}

const ETIQUETAS: Record<string, string> = {
  empeno: "Empeño",
  financiamiento: "Financiamiento",
  ahorro: "Ahorro",
  aporte: "Aporte",
  retiro: "Retiro",
  interes: "Interés",
  cuota: "Cuota",
  liquidacion: "Liquidación",
  mora: "Mora",
  capital: "Capital",
  cargo: "Cargo",
  penalidad: "Penalidad",
};

function etiquetaConcepto(value: unknown): string {
  const clave = texto(value).toLowerCase();
  return ETIQUETAS[clave] ?? texto(value);
}

function objeto(value: unknown): Snapshot {
  return value && typeof value === "object" && !Array.isArray(value)
    ? (value as Snapshot)
    : {};
}

function arreglo(value: unknown): Snapshot[] {
  return Array.isArray(value) ? (value as Snapshot[]) : [];
}

export function FacturaPdf({
  numero,
  tipo,
  estado,
  snapshot,
  snapshotHash,
  copia = false,
  branding,
}: FacturaPdfProps) {
  const documento = objeto(snapshot.documento);
  const local = objeto(snapshot.local);
  const cliente = objeto(snapshot.cliente);
  const venta = objeto(snapshot.venta);
  const operacion = objeto(snapshot.operacion);
  const pago = objeto(snapshot.pago);
  const items = arreglo(snapshot.items) as ItemPdf[];
  const pagos = arreglo(snapshot.pagos) as PagoPdf[];
  const aplicado = objeto(pago.aplicado);
  const saldo = objeto(pago.saldo);
  const anulacion = objeto(snapshot.anulacion);
  const totalRecibido =
    pago.concepto === "retiro" ? pago.neto_pagado : pago.monto;
  const anulada = estado === "anulada";
  const etiqueta = tipo === "factura" ? "FACTURA DE VENTA" : "RECIBO DE PAGO";
  const fechaDocumento = documento.fecha ?? venta.fecha ?? pago.fecha;

  return (
    <Document
      title={`${etiqueta} ${numero}`}
      author={texto(local.nombre)}
      subject={etiqueta}
      creator="Compraventa Sistema"
    >
      <Page size="LETTER" style={styles.page}>
        {branding?.watermark ? (
          // eslint-disable-next-line jsx-a11y/alt-text
          <Image src={branding.watermark} style={styles.watermark} fixed />
        ) : null}

        <View style={styles.header} fixed>
          <View style={styles.headerLeft}>
            {branding?.logo ? (
              // eslint-disable-next-line jsx-a11y/alt-text
              <Image src={branding.logo} style={styles.logo} />
            ) : null}
            <View>
              <Text style={styles.local}>{texto(local.nombre)}</Text>
              <Text style={styles.muted}>
                {local.nit ? `NIT ${local.nit}` : ""}
                {local.direccion ? ` · ${local.direccion}` : ""}
                {local.telefono ? ` · ${local.telefono}` : ""}
              </Text>
              <Text style={styles.muted}>
                {local.ciudad ? texto(local.ciudad) : ""}
                {local.email ? ` · ${local.email}` : ""}
              </Text>
            </View>
          </View>
          <View style={styles.meta}>
            <Text style={styles.muted}>
              {tipo === "factura" ? "Factura" : "Recibo"}
            </Text>
            <Text style={styles.metaNumero}>{numero}</Text>
            <Text style={styles.muted}>{fecha(fechaDocumento)}</Text>
          </View>
        </View>

        {copia ? (
          <Text style={styles.copyMark} fixed>
            COPIA
          </Text>
        ) : null}

        <Text style={styles.title}>{etiqueta}</Text>

        {anulada ? (
          <Text style={styles.voidMark}>
            {tipo === "factura" ? "ANULADA" : "ANULADO"}
          </Text>
        ) : null}

        <View style={styles.grid}>
          <View style={styles.column}>
            <Text style={styles.label}>Cliente</Text>
            <Text style={styles.value}>{texto(cliente.nombre_completo)}</Text>
            <Text style={styles.value}>
              {texto(cliente.tipo_documento)} {texto(cliente.documento)}
            </Text>
            <Text style={styles.value}>{texto(cliente.direccion)}</Text>
          </View>
          <View style={styles.column}>
            <Text style={styles.label}>Contacto</Text>
            {[cliente.telefono, cliente.email, cliente.ciudad].filter(
              (valor) => valor !== null && valor !== undefined && valor !== "",
            ).length > 0 ? (
              [cliente.telefono, cliente.email, cliente.ciudad]
                .filter(
                  (valor) =>
                    valor !== null && valor !== undefined && valor !== "",
                )
                .map((valor, index) => (
                  <Text key={`contacto-${index}`} style={styles.value}>
                    {texto(valor)}
                  </Text>
                ))
            ) : (
              <Text style={styles.value}>—</Text>
            )}
          </View>
        </View>

        {tipo === "factura" ? (
          <>
            <View style={styles.grid}>
              <View style={styles.column}>
                <Text style={styles.label}>Venta</Text>
                <Text style={styles.value}>{texto(venta.numero)}</Text>
              </View>
              <View style={styles.column}>
                <Text style={styles.label}>Fecha de venta</Text>
                <Text style={styles.value}>{fecha(venta.fecha)}</Text>
              </View>
              <View style={styles.column}>
                <Text style={styles.label}>Traspaso</Text>
                <Text style={styles.value}>
                  {venta.con_traspaso ? "Con traspaso" : "Sin traspaso"}
                </Text>
              </View>
            </View>

            <Text style={styles.subtitle}>Detalle</Text>
            <View style={styles.tableHeader}>
              <Text style={[styles.cell, { width: "50%" }]}>Descripción</Text>
              <Text style={[styles.cellRight, { width: "10%" }]}>Cant.</Text>
              <Text style={[styles.cellRight, { width: "20%" }]}>Valor</Text>
              <Text style={[styles.cellRight, { width: "20%" }]}>Total</Text>
            </View>
            {items.map((item, index) => (
              <View key={`item-${index}`} style={styles.tableRow} wrap={false}>
                <Text style={[styles.cell, { width: "50%" }]}>
                  {texto(item.descripcion)}
                </Text>
                <Text style={[styles.cellRight, { width: "10%" }]}>
                  {texto(item.cantidad ?? 1)}
                </Text>
                <Text style={[styles.cellRight, { width: "20%" }]}>
                  {dinero(item.valor_unitario)}
                </Text>
                <Text style={[styles.cellRight, { width: "20%" }]}>
                  {dinero(item.total)}
                </Text>
              </View>
            ))}

            <View style={styles.totals}>
              <View style={styles.totalRow}>
                <Text>Subtotal</Text>
                <Text>
                  {dinero(
                    Number(documento.subtotal ?? venta.precio ?? 0) +
                      Number(documento.descuento ?? venta.descuento ?? 0),
                  )}
                </Text>
              </View>
              <View style={styles.totalRow}>
                <Text>Descuento</Text>
                <Text>{dinero(documento.descuento ?? venta.descuento)}</Text>
              </View>
              <View style={styles.totalRow}>
                <Text>Impuestos</Text>
                <Text>{dinero(documento.impuestos ?? venta.impuestos)}</Text>
              </View>
              <View style={styles.totalFinal}>
                <Text>Total</Text>
                <Text>{dinero(documento.total ?? venta.total)}</Text>
              </View>
            </View>

            {pagos.length > 0 ? (
              <>
                <Text style={styles.subtitle}>Pagos registrados</Text>
                <View style={styles.tableHeader}>
                  <Text style={[styles.cell, { width: "25%" }]}>Fecha</Text>
                  <Text style={[styles.cell, { width: "30%" }]}>Método</Text>
                  <Text style={[styles.cell, { width: "25%" }]}>
                    Referencia
                  </Text>
                  <Text style={[styles.cellRight, { width: "20%" }]}>
                    Monto
                  </Text>
                </View>
                {pagos.map((item, index) => (
                  <View
                    key={`pago-${index}`}
                    style={styles.tableRow}
                    wrap={false}
                  >
                    <Text style={[styles.cell, { width: "25%" }]}>
                      {fecha(item.fecha)}
                    </Text>
                    <Text style={[styles.cell, { width: "30%" }]}>
                      {texto(item.metodo)}
                    </Text>
                    <Text style={[styles.cell, { width: "25%" }]}>
                      {texto(item.referencia)}
                    </Text>
                    <Text style={[styles.cellRight, { width: "20%" }]}>
                      {dinero(item.monto)}
                    </Text>
                  </View>
                ))}
              </>
            ) : null}
          </>
        ) : (
          <>
            <View style={styles.grid}>
              <View style={styles.column}>
                <Text style={styles.label}>Operación</Text>
                <Text style={styles.value}>{texto(operacion.numero)}</Text>
                <Text style={styles.value}>{etiquetaConcepto(operacion.tipo)}</Text>
              </View>
              <View style={styles.column}>
                <Text style={styles.label}>Concepto</Text>
                <Text style={styles.value}>{etiquetaConcepto(pago.concepto)}</Text>
                <Text style={styles.value}>
                  {texto(pago.metodo)} · {texto(pago.referencia)}
                </Text>
              </View>
              <View style={styles.column}>
                <Text style={styles.label}>Fecha del pago</Text>
                <Text style={styles.value}>{fecha(pago.fecha)}</Text>
                <Text style={styles.value}>
                  Recibo interno {texto(pago.numero_interno)}
                </Text>
              </View>
            </View>

            <Text style={styles.subtitle}>Detalle del pago</Text>
            <View style={styles.tableHeader}>
              <Text style={[styles.cell, { width: "60%" }]}>Concepto</Text>
              <Text style={[styles.cellRight, { width: "40%" }]}>Valor</Text>
            </View>
            <View style={styles.tableRow} wrap={false}>
              <Text style={[styles.cell, { width: "60%" }]}>
                {etiquetaConcepto(pago.concepto ?? "Pago")}
              </Text>
              <Text style={[styles.cellRight, { width: "40%" }]}>
                {dinero(pago.monto)}
              </Text>
            </View>
            {Object.entries(aplicado).map(([clave, valor]) => (
              <View key={clave} style={styles.tableRow} wrap={false}>
                <Text style={[styles.cell, { width: "60%" }]}>
                  Aplicado a {etiquetaConcepto(clave)}
                </Text>
                <Text style={[styles.cellRight, { width: "40%" }]}>
                  {dinero(valor)}
                </Text>
              </View>
            ))}
            <View style={styles.tableRow} wrap={false}>
              <Text style={[styles.cell, { width: "60%" }]}>
                Total del pago
              </Text>
              <Text style={[styles.cellRight, { width: "40%" }]}>
                {dinero(totalRecibido)}
              </Text>
            </View>

            <View style={styles.totals}>
              {Object.entries(saldo).map(([clave, valor]) => (
                <View key={clave} style={styles.totalRow}>
                  <Text>Saldo {clave}</Text>
                  <Text>{dinero(valor)}</Text>
                </View>
              ))}
              <View style={styles.totalFinal}>
                <Text>Total recibido</Text>
                <Text>{dinero(totalRecibido)}</Text>
              </View>
            </View>
          </>
        )}

        {venta.observaciones ? (
          <Text style={styles.paragraph}>
            Observaciones: {texto(venta.observaciones)}
          </Text>
        ) : null}

        {anulada ? (
          <Text style={styles.paragraph}>
            Documento anulado: {texto(documento.motivo ?? anulacion.motivo)}
          </Text>
        ) : null}

        <View style={styles.signature} wrap={false}>
          <View style={styles.signatureLine}>
            <Text>Recibido por</Text>
          </View>
          <View style={styles.signatureLine}>
            <Text>Responsable del local</Text>
          </View>
        </View>

        <Text style={styles.muted}>
          Documento interno generado por el sistema. No tiene validez
          electrónica DIAN.
        </Text>

        <View style={styles.footer} fixed>
          <Text>
            {numero} · {etiqueta}
          </Text>
          <Text
            render={({ pageNumber, totalPages }) =>
              `Página ${pageNumber} de ${totalPages}`
            }
          />
          <Text>Hash snapshot: {snapshotHash.slice(0, 16)}…</Text>
        </View>
      </Page>
    </Document>
  );
}
