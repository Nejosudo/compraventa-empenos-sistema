import { formatBusinessDate } from "@/lib/dates";
import { formatCOP } from "@/lib/money";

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
  "numero",
  "version",
  "plazo_dias",
  "dias_gracia",
  "dias_periodo",
  "numero_cuotas",
  "cilindraje",
  "cantidad",
]);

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
    return formatCOP(valor);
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

export function dividirBloquesContrato(texto: string): BloqueContrato[] {
  return texto
    .split(/\n{2,}/)
    .map((bloque) => bloque.trim())
    .filter(Boolean)
    .map((bloque) => {
      const lineas = bloque.split("\n");
      const primera = lineas[0]?.trim() ?? "";
      const esTitulo =
        lineas.length === 1 &&
        primera.length <= 90 &&
        primera === primera.toUpperCase() &&
        /[A-ZÁÉÍÓÚÑ]/.test(primera);

      if (esTitulo) {
        return { tipo: "titulo" as const, texto: primera };
      }

      return { tipo: "parrafo" as const, texto: lineas.join(" ").trim() };
    });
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
