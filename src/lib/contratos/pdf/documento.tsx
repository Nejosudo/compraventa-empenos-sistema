/* eslint-disable jsx-a11y/alt-text */
import {
  Document,
  Image,
  Page,
  StyleSheet,
  Text,
  View,
} from "@react-pdf/renderer";
import { formatBusinessDate } from "@/lib/dates";
import { formatCOP } from "@/lib/money";
import {
  dividirBloquesContrato,
  resolverTextoContrato,
  tituloContrato,
  type SnapshotContrato,
} from "@/lib/contratos/variables";

const styles = StyleSheet.create({
  page: {
    paddingTop: 40,
    paddingBottom: 48,
    paddingHorizontal: 42,
    fontFamily: "Times-Roman",
    fontSize: 10,
    color: "#111111",
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    borderBottomWidth: 1,
    borderBottomColor: "#999999",
    paddingBottom: 8,
    marginBottom: 12,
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
  watermark: {
    position: "absolute",
    top: 170,
    left: 70,
    width: 460,
    height: 307,
    opacity: 0.09,
  },
  stamp: {
    width: 74,
    height: 74,
    marginTop: 8,
    alignSelf: "flex-end",
  },
  local: {
    fontFamily: "Times-Bold",
    fontSize: 12,
    marginBottom: 2,
  },
  muted: {
    fontSize: 8,
    color: "#555555",
  },
  title: {
    fontFamily: "Times-Bold",
    fontSize: 13,
    marginTop: 8,
    marginBottom: 8,
    textTransform: "uppercase",
  },
  heading: {
    fontFamily: "Times-Bold",
    fontSize: 10,
    marginTop: 8,
    marginBottom: 3,
  },
  paragraph: {
    marginBottom: 6,
    lineHeight: 1.45,
    textAlign: "justify",
  },
  section: {
    marginTop: 8,
  },
  tableHeader: {
    flexDirection: "row",
    borderBottomWidth: 1,
    borderBottomColor: "#777777",
    paddingBottom: 2,
    marginBottom: 2,
    fontFamily: "Times-Bold",
    fontSize: 8,
  },
  tableRow: {
    flexDirection: "row",
    borderBottomWidth: 0.5,
    borderBottomColor: "#DDDDDD",
    paddingVertical: 1.5,
    fontSize: 8,
  },
  cell: {
    paddingRight: 3,
  },
  cellRight: {
    paddingRight: 3,
    textAlign: "right",
  },
  signatures: {
    marginTop: 32,
    flexDirection: "row",
    justifyContent: "space-between",
  },
  signature: {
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

type CuotaPdf = {
  numero?: number;
  fecha_vencimiento?: string;
  fecha?: string;
  monto?: number;
  acumulado?: number;
  capital?: number;
  interes?: number;
  cuota?: number;
  saldo_capital?: number;
};

type PagoPdf = {
  monto?: number;
  metodo?: string;
  fecha?: string;
  referencia?: string;
};

function monto(value: unknown): string {
  return typeof value === "number" ? formatCOP(value) : "—";
}

function celda(value: unknown): string {
  if (value === null || value === undefined || value === "") return "—";
  return String(value);
}

export type BrandingPdf = {
  logo?: Buffer;
  watermark?: Buffer;
  stamp?: Buffer;
  encabezado?: string;
  pie?: string;
};

export type ContratoPdfProps = {
  numero: string;
  tipo: string;
  contenido: string;
  snapshot: SnapshotContrato;
  snapshotHash: string;
  copia?: boolean;
  branding?: BrandingPdf;
};

export function ContratoPdf({
  numero,
  tipo,
  contenido,
  snapshot,
  snapshotHash,
  copia = false,
  branding,
}: ContratoPdfProps) {
  const local = (snapshot.local ?? {}) as Record<string, unknown>;
  const contrato = (snapshot.contrato ?? {}) as Record<string, unknown>;
  const vehiculo = (snapshot.vehiculo ?? {}) as Record<string, unknown>;
  const cuotas = Array.isArray(snapshot.cuotas)
    ? (snapshot.cuotas as CuotaPdf[])
    : [];
  const pagos = Array.isArray(snapshot.pagos)
    ? (snapshot.pagos as PagoPdf[])
    : [];
  const texto = resolverTextoContrato(contenido, snapshot);
  const bloques = dividirBloquesContrato(texto);
  const esFinanciamiento = tipo === "FIN";
  const esAhorro = tipo === "AHO";
  const esActa = tipo === "ACTA_ENTREGA" || tipo === "ACTA_DEVOLUCION";
  const firmaIzquierda = esActa
    ? "Receptor"
    : tipo.startsWith("VENTA") || esFinanciamiento
      ? "Comprador"
      : tipo.startsWith("COMPRA")
        ? "Vendedor"
        : tipo === "EMP"
          ? "Deudor"
          : tipo === "AHO"
            ? "Ahorrador"
            : "Cliente";
  const firmaDerecha = tipo.startsWith("VENTA")
    ? "Vendedor / Responsable del local"
    : tipo.startsWith("COMPRA")
      ? "Comprador / Responsable del local"
      : tipo === "EMP"
        ? "Acreedor / Responsable del local"
        : "Responsable del local";
  const fecha = contrato.fecha ? String(contrato.fecha) : "";
  const mostrarVehiculo =
    typeof vehiculo.placa === "string" && vehiculo.placa.length > 0;

  return (
    <Document
      title={`${tituloContrato(tipo)} ${numero}`}
      author={String(local.nombre ?? "Local")}
      subject={tituloContrato(tipo)}
      creator="Compraventa Sistema"
    >
      <Page size="LETTER" style={styles.page} wrap>
        {branding?.watermark ? (
          <Image src={branding.watermark} style={styles.watermark} fixed />
        ) : null}

        <View style={styles.header} fixed>
          <View style={styles.headerLeft}>
            {branding?.logo ? (
              <Image src={branding.logo} style={styles.logo} />
            ) : null}
            <View>
              <Text style={styles.local}>{celda(local.nombre)}</Text>
              <Text style={styles.muted}>
                {local.nit ? `NIT ${local.nit}` : ""}
                {local.direccion ? ` · ${local.direccion}` : ""}
                {local.telefono ? ` · ${local.telefono}` : ""}
              </Text>
              {branding?.encabezado ? (
                <Text style={styles.muted}>{branding.encabezado}</Text>
              ) : null}
            </View>
          </View>
          <View>
            <Text style={styles.muted}>Contrato</Text>
            <Text style={{ fontFamily: "Times-Bold", fontSize: 10 }}>
              {numero}
            </Text>
            <Text style={styles.muted}>
              {fecha ? formatBusinessDate(fecha) : ""} {copia ? " · COPIA" : ""}
            </Text>
          </View>
        </View>

        <Text style={styles.title}>{tituloContrato(tipo)}</Text>

        <View>
          {bloques.map((bloque, index) =>
            bloque.tipo === "titulo" ? (
              <Text key={`b-${index}`} style={styles.heading}>
                {bloque.texto}
              </Text>
            ) : (
              <Text
                key={`b-${index}`}
                style={styles.paragraph}
                wrap={!bloque.texto.includes("\n")}
              >
                {bloque.texto}
              </Text>
            ),
          )}
        </View>

        {mostrarVehiculo ? (
          <View style={styles.section}>
            <Text style={styles.heading}>Datos del vehículo</Text>
            <Text style={styles.paragraph}>
              Placa {celda(vehiculo.placa)} · Marca {celda(vehiculo.marca)} ·
              Línea {celda(vehiculo.linea)} · Modelo{" "}
              {celda(vehiculo.modelo_anio)} · Motor {celda(vehiculo.motor)} ·
              Chasis {celda(vehiculo.chasis)} · Color {celda(vehiculo.color)}.
            </Text>
            <Text style={styles.paragraph}>
              SOAT:{" "}
              {vehiculo.soat_vencimiento
                ? formatBusinessDate(String(vehiculo.soat_vencimiento))
                : "—"}{" "}
              · Tecnomecánica:{" "}
              {vehiculo.tecnomecanica_vencimiento
                ? formatBusinessDate(String(vehiculo.tecnomecanica_vencimiento))
                : "—"}{" "}
              · Propietario registral:{" "}
              {celda(vehiculo.propietario_registral)}.
            </Text>
          </View>
        ) : null}

        {esFinanciamiento && cuotas.length > 0 ? (
          <View style={styles.section}>
            <Text style={styles.heading}>Tabla de amortización</Text>
            <View style={styles.tableHeader}>
              <Text style={[styles.cell, { width: "8%" }]}>#</Text>
              <Text style={[styles.cell, { width: "20%" }]}>Vence</Text>
              <Text style={[styles.cellRight, { width: "18%" }]}>Cuota</Text>
              <Text style={[styles.cellRight, { width: "18%" }]}>Capital</Text>
              <Text style={[styles.cellRight, { width: "18%" }]}>Interés</Text>
              <Text style={[styles.cellRight, { width: "18%" }]}>Saldo</Text>
            </View>
            {cuotas.map((cuota) => (
              <View
                key={`cuota-${cuota.numero}`}
                style={styles.tableRow}
                wrap={false}
              >
                <Text style={[styles.cell, { width: "8%" }]}>
                  {cuota.numero}
                </Text>
                <Text style={[styles.cell, { width: "20%" }]}>
                  {cuota.fecha_vencimiento
                    ? formatBusinessDate(cuota.fecha_vencimiento)
                    : "—"}
                </Text>
                <Text style={[styles.cellRight, { width: "18%" }]}>
                  {monto(cuota.cuota)}
                </Text>
                <Text style={[styles.cellRight, { width: "18%" }]}>
                  {monto(cuota.capital)}
                </Text>
                <Text style={[styles.cellRight, { width: "18%" }]}>
                  {monto(cuota.interes)}
                </Text>
                <Text style={[styles.cellRight, { width: "18%" }]}>
                  {monto(cuota.saldo_capital)}
                </Text>
              </View>
            ))}
          </View>
        ) : null}

        {esAhorro && cuotas.length > 0 ? (
          <View style={styles.section}>
            <Text style={styles.heading}>Calendario de aportes</Text>
            <View style={styles.tableHeader}>
              <Text style={[styles.cell, { width: "10%" }]}>#</Text>
              <Text style={[styles.cell, { width: "30%" }]}>Fecha</Text>
              <Text style={[styles.cellRight, { width: "30%" }]}>Aporte</Text>
              <Text style={[styles.cellRight, { width: "30%" }]}>
                Acumulado
              </Text>
            </View>
            {cuotas.map((cuota) => (
              <View
                key={`aporte-${cuota.numero}`}
                style={styles.tableRow}
                wrap={false}
              >
                <Text style={[styles.cell, { width: "10%" }]}>
                  {cuota.numero}
                </Text>
                <Text style={[styles.cell, { width: "30%" }]}>
                  {cuota.fecha ? formatBusinessDate(cuota.fecha) : "—"}
                </Text>
                <Text style={[styles.cellRight, { width: "30%" }]}>
                  {monto(cuota.monto)}
                </Text>
                <Text style={[styles.cellRight, { width: "30%" }]}>
                  {monto(cuota.acumulado)}
                </Text>
              </View>
            ))}
          </View>
        ) : null}

        {pagos.length > 0 ? (
          <View style={styles.section}>
            <Text style={styles.heading}>Pagos registrados</Text>
            <View style={styles.tableHeader}>
              <Text style={[styles.cell, { width: "30%" }]}>Fecha</Text>
              <Text style={[styles.cell, { width: "25%" }]}>Método</Text>
              <Text style={[styles.cellRight, { width: "25%" }]}>Monto</Text>
              <Text style={[styles.cell, { width: "20%" }]}>Referencia</Text>
            </View>
            {pagos.map((pago, index) => (
              <View key={`pago-${index}`} style={styles.tableRow} wrap={false}>
                <Text style={[styles.cell, { width: "30%" }]}>
                  {pago.fecha ? formatBusinessDate(pago.fecha) : "—"}
                </Text>
                <Text style={[styles.cell, { width: "25%" }]}>
                  {celda(pago.metodo)}
                </Text>
                <Text style={[styles.cellRight, { width: "25%" }]}>
                  {monto(pago.monto)}
                </Text>
                <Text style={[styles.cell, { width: "20%" }]}>
                  {celda(pago.referencia)}
                </Text>
              </View>
            ))}
          </View>
        ) : null}

        <View wrap={false}>
          <View style={styles.signatures}>
            <View
              style={[
                styles.signature,
                { width: esFinanciamiento ? "30%" : "45%" },
              ]}
            >
              <Text>{firmaIzquierda}</Text>
            </View>
            <View
              style={[
                styles.signature,
                { width: esFinanciamiento ? "30%" : "45%" },
              ]}
            >
              <Text>{firmaDerecha}</Text>
            </View>
            {esFinanciamiento ? (
              <View style={[styles.signature, { width: "30%" }]}>
                <Text>Codeudor solidario</Text>
              </View>
            ) : null}
          </View>

          {branding?.stamp ? (
            <Image src={branding.stamp} style={styles.stamp} />
          ) : null}

          <Text style={styles.muted}>
            Documento generado por el sistema. La validez legal definitiva
            requiere revisión de un abogado.
          </Text>
        </View>

        <View style={styles.footer} fixed>
          <Text>
            {numero} · {tituloContrato(tipo)}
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
