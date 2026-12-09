export function escaparCsv(valor: unknown): string {
  if (valor === null || valor === undefined) {
    return "";
  }

  if (typeof valor === "boolean") {
    return valor ? "si" : "no";
  }

  const texto =
    typeof valor === "object" ? JSON.stringify(valor) : String(valor);

  return /[",\n\r]/.test(texto) ? `"${texto.replaceAll('"', '""')}"` : texto;
}

export function construirCsv({
  columnas,
  filas,
  metadatos = [],
}: {
  columnas: string[];
  filas: Record<string, unknown>[];
  metadatos?: string[];
}): string {
  const lineas: string[] = [];

  for (const meta of metadatos) {
    lineas.push(`# ${meta.replaceAll("\n", " ")}`);
  }

  lineas.push(columnas.map(escaparCsv).join(","));

  for (const fila of filas) {
    lineas.push(columnas.map((columna) => escaparCsv(fila[columna])).join(","));
  }

  return `\uFEFF${lineas.join("\r\n")}\r\n`;
}

export function nombreArchivoModulo(
  modulo: string,
  desde: string | null,
  hasta: string | null,
  hash: string,
): string {
  const rango =
    desde || hasta ? `${desde ?? "inicio"}-${hasta ?? "hoy"}` : "todo";

  return `modulo-${modulo}-${rango}-${hash.slice(0, 8)}.csv`;
}
