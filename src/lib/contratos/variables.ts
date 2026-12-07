import { formatBusinessDate } from "@/lib/dates";

export type SnapshotContrato = Record<string, unknown>;

export function extraerVariablesContrato(contenido: string): string[] {
  const variables = new Set<string>();
  const regex = /\{\{\s*([a-zA-Z0-9_.]+)\s*\}\}/g;
  let match: RegExpExecArray | null;

  while ((match = regex.exec(contenido)) !== null) {
    variables.add(match[1]);
  }

  return [...variables].sort();
}

function valorEnRuta(snapshot: SnapshotContrato, ruta: string): unknown {
  return ruta.split(".").reduce<unknown>((actual, parte) => {
    if (actual && typeof actual === "object" && parte in actual) {
      return (actual as Record<string, unknown>)[parte];
    }
    return undefined;
  }, snapshot);
}

const CAMPOS_NO_DINERO = new Set([
  "anio",
  "modelo_anio",
  "numero",
  "version",
  "plazo_dias",
  "dias_gracia",
  "dias_periodo",
  "numero_cuotas",
  "cilindraje",
  "cantidad",
]);

/**
 * Las plantillas legales escriben el símbolo "$" antes de la variable, así que
 * aquí solo se formatea la cifra. Evita renderizar "$$ 670.000".
 */
const numeroFormatter = new Intl.NumberFormat("es-CO", {
  minimumFractionDigits: 0,
  maximumFractionDigits: 2,
});

function formatearNumero(valor: number): string {
  return numeroFormatter.format(valor);
}

function formatearValor(ruta: string, valor: unknown): string {
  if (valor === null || valor === undefined || valor === "") {
    return "—";
  }

  const campo = ruta.split(".").pop() ?? "";

  if (typeof valor === "boolean") {
    return valor ? "Sí" : "No";
  }

  if (typeof valor === "number") {
    if (CAMPOS_NO_DINERO.has(campo)) {
      return String(valor);
    }
    return formatearNumero(valor);
  }

  if (typeof valor === "string") {
    if (/^\d{4}-\d{2}-\d{2}/.test(valor)) {
      return formatBusinessDate(valor);
    }
    return valor;
  }

  return "—";
}

export function resolverTextoContrato(
  contenido: string,
  snapshot: SnapshotContrato,
): string {
  return contenido.replace(
    /\{\{\s*([a-zA-Z0-9_.]+)\s*\}\}/g,
    (_match, ruta: string) => formatearValor(ruta, valorEnRuta(snapshot, ruta)),
  );
}

export type BloqueContrato =
  | { tipo: "titulo"; texto: string }
  | { tipo: "parrafo"; texto: string };

const ETIQUETAS_DATOS = new Set([
  "PLACA",
  "MARCA",
  "LINEA",
  "LÍNEA",
  "MODELO",
  "MOTOR",
  "CHASIS",
  "COLOR",
  "CILINDRAJE",
  "SOAT",
  "TECNOMECANICA",
  "TECNOMECÁNICA",
  "PROPIETARIO REGISTRAL",
  "DOCUMENTO",
  "FECHA",
  "VALOR",
]);

function esEtiquetaDeDatos(linea: string): boolean {
  const match = linea.match(/^([A-ZÁÉÍÓÚÑ0-9][A-ZÁÉÍÓÚÑ0-9 .,#/-]{0,48}):\s*\S/);
  return match !== null && ETIQUETAS_DATOS.has(match[1].trim());
}

export function dividirBloquesContrato(texto: string): BloqueContrato[] {
  const bloques = texto
    .split(/\n{2,}/)
    .map((bloque) => bloque.trim())
    .filter(Boolean);
  const resultado: BloqueContrato[] = [];
  let etiquetas: string[] = [];

  const cerrarEtiquetas = () => {
    if (etiquetas.length === 0) return;
    resultado.push({ tipo: "parrafo", texto: etiquetas.join("\n") });
    etiquetas = [];
  };

  for (const bloque of bloques) {
    const lineas = bloque.split("\n");
    const primera = lineas[0]?.trim() ?? "";

    // Datos como "PLACA: KGT-90I" van juntos para no partirse entre páginas.
    if (lineas.length === 1 && esEtiquetaDeDatos(primera)) {
      etiquetas.push(primera);
      continue;
    }

    cerrarEtiquetas();

    const esTitulo =
      lineas.length === 1 &&
      primera.length <= 90 &&
      primera === primera.toUpperCase() &&
      /[A-ZÁÉÍÓÚÑ]/.test(primera);

    if (esTitulo) {
      resultado.push({ tipo: "titulo", texto: primera });
      continue;
    }

    resultado.push({ tipo: "parrafo", texto: lineas.join(" ").trim() });
  }

  cerrarEtiquetas();

  return resultado;
}

export function tituloContrato(tipo: string): string {
  const titulos: Record<string, string> = {
    EMP: "Contrato de empeño",
    VENTA_CON: "Contrato de venta con traspaso",
    VENTA_SIN: "Contrato de venta sin traspaso",
    COMPRA_CON: "Contrato de compra con traspaso",
    COMPRA_SIN: "Contrato de compra sin traspaso",
    FIN: "Contrato de financiamiento",
    AHO: "Contrato de ahorro programado",
    ACTA_ENTREGA: "Acta de entrega",
    ACTA_DEVOLUCION: "Acta de devolución",
  };

  return titulos[tipo] ?? tipo;
}
