import { Document, Page, StyleSheet, Text, View } from "@react-pdf/renderer";

import type {
  ReporteContenido,
  ReporteMeta,
} from "@/features/reportes/export";

export type ReportePdfProps = {
  contenido: ReporteContenido;
  meta: ReporteMeta;
};

const styles = StyleSheet.create({
  page: {
    paddingTop: 36,
    paddingBottom: 48,
    paddingHorizontal: 40,
    fontFamily: "Times-Roman",
    fontSize: 9,
    color: "#111111",
  },
  header: {
    borderBottomWidth: 1,
    borderBottomColor: "#999999",
    paddingBottom: 8,
    marginBottom: 12,
  },
  local: {
    fontFamily: "Times-Bold",
    fontSize: 13,
  },
  titulo: {
    fontFamily: "Times-Bold",
    fontSize: 11,
    marginTop: 3,
  },
  meta: {
    color: "#555555",
    fontSize: 8,
    marginTop: 2,
  },
  hash: {
    color: "#555555",
    fontSize: 7,
    marginTop: 2,
  },
  section: {
    marginBottom: 12,
  },
  sectionTitle: {
    fontFamily: "Times-Bold",
    fontSize: 10,
    borderBottomWidth: 0.5,
    borderBottomColor: "#cccccc",
    paddingBottom: 2,
    marginBottom: 4,
  },
  row: {
    flexDirection: "row",
    borderBottomWidth: 0.3,
    borderBottomColor: "#e0e0e0",
    paddingVertical: 2.5,
  },
  cellLabel: {
    width: "55%",
    paddingRight: 6,
  },
  cellValue: {
    width: "45%",
    textAlign: "right",
  },
  headRow: {
    flexDirection: "row",
    backgroundColor: "#f0f0f0",
    paddingVertical: 3,
    borderBottomWidth: 0.5,
    borderBottomColor: "#999999",
  },
  headCell: {
    flex: 1,
    fontFamily: "Times-Bold",
    fontSize: 8,
    paddingRight: 4,
  },
  bodyCell: {
    flex: 1,
    fontSize: 8,
    paddingRight: 4,
  },
  footer: {
    position: "absolute",
    bottom: 22,
    left: 40,
    right: 40,
    flexDirection: "row",
    justifyContent: "space-between",
    borderTopWidth: 0.5,
    borderTopColor: "#cccccc",
    paddingTop: 4,
    color: "#555555",
    fontSize: 7,
  },
});

export function ReportePdf({ contenido, meta }: ReportePdfProps) {
  return (
    <Document
      title={`${contenido.titulo} · ${meta.desde} a ${meta.hasta}`}
      author={meta.localNombre}
      subject={contenido.titulo}
    >
      <Page size="A4" style={styles.page} wrap>
        <View style={styles.header}>
          <Text style={styles.local}>{meta.localNombre}</Text>
          <Text style={styles.titulo}>{contenido.titulo}</Text>
          <Text style={styles.meta}>
            Período {meta.desde} a {meta.hasta} · Generado {meta.generadoEn}
          </Text>
          <Text style={styles.meta}>Usuario: {meta.usuarioEmail}</Text>
          <Text style={styles.hash}>Hash de datos: {meta.hash}</Text>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Resumen</Text>
          {contenido.resumen.map((item) => (
            <View key={item.etiqueta} style={styles.row} wrap={false}>
              <Text style={styles.cellLabel}>{item.etiqueta}</Text>
              <Text style={styles.cellValue}>{item.valor}</Text>
            </View>
          ))}
        </View>

        {contenido.tablas.map((tabla) => (
          <View key={tabla.titulo} style={styles.section}>
            <Text style={styles.sectionTitle}>{tabla.titulo}</Text>
            <View style={styles.headRow} wrap={false}>
              {tabla.encabezados.map((encabezado) => (
                <Text key={encabezado} style={styles.headCell}>
                  {encabezado}
                </Text>
              ))}
            </View>
            {tabla.filas.map((fila, indice) => (
              <View
                key={`${tabla.titulo}-${indice}`}
                style={styles.row}
                wrap={false}
              >
                {fila.map((celda, columna) => (
                  <Text
                    key={`${tabla.titulo}-${indice}-${columna}`}
                    style={styles.bodyCell}
                  >
                    {celda}
                  </Text>
                ))}
              </View>
            ))}
          </View>
        ))}

        <View style={styles.footer} fixed>
          <Text>
            {meta.localNombre} · {contenido.titulo}
          </Text>
          <Text
            render={({ pageNumber, totalPages }) =>
              `Página ${pageNumber} de ${totalPages}`
            }
          />
        </View>
      </Page>
    </Document>
  );
}
