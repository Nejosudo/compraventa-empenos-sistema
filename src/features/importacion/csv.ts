export type ModuloImportacion = "clientes" | "articulos";

export type ColumnaPlantilla = {
  clave: string;
  etiqueta: string;
  requerido: boolean;
  ejemplo: string;
};

export type Plantilla = {
  modulo: ModuloImportacion;
  nombre: string;
  descripcion: string;
  columnas: ColumnaPlantilla[];
};

export const PLANTILLAS: Record<ModuloImportacion, Plantilla> = {
  clientes: {
    modulo: "clientes",
    nombre: "clientes",
    descripcion:
      "Clientes con documento, nombre o razón social y datos de contacto. Una fila por cliente.",
    columnas: [
      {
        clave: "tipo_documento",
        etiqueta: "Tipo documento",
        requerido: true,
        ejemplo: "CC",
      },
      {
        clave: "documento",
        etiqueta: "Documento",
        requerido: true,
        ejemplo: "1005237063",
      },
      {
        clave: "nombres",
        etiqueta: "Nombres",
        requerido: false,
        ejemplo: "Nestor Joel",
      },
      {
        clave: "apellidos",
        etiqueta: "Apellidos",
        requerido: false,
        ejemplo: "Suescun",
      },
      {
        clave: "razon_social",
        etiqueta: "Razón social",
        requerido: false,
        ejemplo: "",
      },
      {
        clave: "telefono",
        etiqueta: "Teléfono",
        requerido: false,
        ejemplo: "3001234567",
      },
      {
        clave: "email",
        etiqueta: "Correo",
        requerido: false,
        ejemplo: "cliente@correo.com",
      },
      {
        clave: "direccion",
        etiqueta: "Dirección",
        requerido: false,
        ejemplo: "Calle 1 # 2-3",
      },
      {
        clave: "ciudad",
        etiqueta: "Ciudad",
        requerido: false,
        ejemplo: "Bogotá",
      },
      {
        clave: "departamento",
        etiqueta: "Departamento",
        requerido: false,
        ejemplo: "Cundinamarca",
      },
      {
        clave: "tipo_cliente",
        etiqueta: "Tipo cliente",
        requerido: false,
        ejemplo: "mixto",
      },
    ],
  },
  articulos: {
    modulo: "articulos",
    nombre: "articulos",
    descripcion:
      "Artículos con inventario inicial. El costo se registra como compra de carga inicial sin caja. Una fila por unidad.",
    columnas: [
      {
        clave: "categoria",
        etiqueta: "Categoría",
        requerido: true,
        ejemplo: "Joyeria",
      },
      {
        clave: "descripcion",
        etiqueta: "Descripción",
        requerido: true,
        ejemplo: "Anillo de oro 18k",
      },
      { clave: "marca", etiqueta: "Marca", requerido: false, ejemplo: "" },
      { clave: "modelo", etiqueta: "Modelo", requerido: false, ejemplo: "" },
      { clave: "linea", etiqueta: "Línea", requerido: false, ejemplo: "" },
      { clave: "anio", etiqueta: "Año", requerido: false, ejemplo: "" },
      {
        clave: "color",
        etiqueta: "Color",
        requerido: false,
        ejemplo: "Dorado",
      },
      {
        clave: "serial",
        etiqueta: "Serial",
        requerido: false,
        ejemplo: "AN-001",
      },
      { clave: "placa", etiqueta: "Placa", requerido: false, ejemplo: "" },
      {
        clave: "condicion",
        etiqueta: "Condición",
        requerido: false,
        ejemplo: "usado",
      },
      {
        clave: "ubicacion",
        etiqueta: "Ubicación",
        requerido: false,
        ejemplo: "Vitrina 1",
      },
      {
        clave: "valor_avaluo",
        etiqueta: "Valor avalúo",
        requerido: false,
        ejemplo: "0",
      },
      {
        clave: "precio_venta",
        etiqueta: "Precio venta",
        requerido: false,
        ejemplo: "250000",
      },
      { clave: "costo", etiqueta: "Costo", requerido: true, ejemplo: "150000" },
      {
        clave: "cantidad",
        etiqueta: "Cantidad",
        requerido: false,
        ejemplo: "1",
      },
      {
        clave: "fecha_ingreso",
        etiqueta: "Fecha ingreso",
        requerido: false,
        ejemplo: "2026-12-09",
      },
      {
        clave: "observaciones",
        etiqueta: "Observaciones",
        requerido: false,
        ejemplo: "",
      },
    ],
  },
};

/** Parser CSV mínimo: comillas dobles, comas y saltos dentro de comillas. */
export function parseCsv(input: string): string[][] {
  const text = input.replace(/^\uFEFF/, "");
  const rows: string[][] = [];
  let row: string[] = [];
  let field = "";
  let inQuotes = false;

  for (let i = 0; i < text.length; i += 1) {
    const char = text[i];

    if (inQuotes) {
      if (char === '"') {
        if (text[i + 1] === '"') {
          field += '"';
          i += 1;
        } else {
          inQuotes = false;
        }
      } else {
        field += char;
      }
      continue;
    }

    if (char === '"') {
      inQuotes = true;
    } else if (char === ",") {
      row.push(field);
      field = "";
    } else if (char === "\n") {
      row.push(field);
      rows.push(row);
      row = [];
      field = "";
    } else if (char === "\r") {
      // Se ignora; el salto real es \n.
    } else {
      field += char;
    }
  }

  if (field.length > 0 || row.length > 0) {
    row.push(field);
    rows.push(row);
  }

  return rows.filter((fila) => fila.some((valor) => valor.trim() !== ""));
}

export type FilaImportacion = {
  numero: number;
  datos: Record<string, string>;
};

export type CsvParseado =
  | { ok: true; filas: FilaImportacion[]; encabezados: string[] }
  | { ok: false; message: string };

export function parseImportacionCsv(
  modulo: ModuloImportacion,
  text: string,
): CsvParseado {
  const plantilla = PLANTILLAS[modulo];
  const rows = parseCsv(text).filter(
    (fila) => !(fila[0] ?? "").trim().startsWith("#"),
  );

  if (rows.length < 2) {
    return {
      ok: false,
      message: "El archivo debe tener encabezados y al menos una fila.",
    };
  }

  const encabezados = (rows[0] ?? []).map((valor) =>
    valor.trim().toLowerCase(),
  );
  const requeridas = plantilla.columnas
    .filter((columna) => columna.requerido)
    .map((columna) => columna.clave);
  const faltantes = requeridas.filter((clave) => !encabezados.includes(clave));

  if (faltantes.length > 0) {
    return {
      ok: false,
      message: `Faltan columnas obligatorias: ${faltantes.join(", ")}.`,
    };
  }

  const filas: FilaImportacion[] = [];

  for (let index = 1; index < rows.length; index += 1) {
    const valores = rows[index] ?? [];
    const datos: Record<string, string> = {};

    for (const columna of plantilla.columnas) {
      const posicion = encabezados.indexOf(columna.clave);
      datos[columna.clave] =
        posicion >= 0 ? (valores[posicion] ?? "").trim() : "";
    }

    filas.push({ numero: index, datos });
  }

  if (filas.length === 0) {
    return { ok: false, message: "El archivo no tiene filas de datos." };
  }

  if (filas.length > 5000) {
    return { ok: false, message: "Máximo 5.000 filas por importación." };
  }

  return { ok: true, filas, encabezados };
}

function escaparCsv(valor: string): string {
  return /[",\n\r]/.test(valor) ? `"${valor.replaceAll('"', '""')}"` : valor;
}

export function buildPlantillaCsv(modulo: ModuloImportacion): string {
  const plantilla = PLANTILLAS[modulo];
  const encabezados = plantilla.columnas.map((columna) => columna.clave);
  const ejemplo = plantilla.columnas.map((columna) => columna.ejemplo);
  const lineas = [
    `# Plantilla de ${plantilla.nombre}. ${plantilla.descripcion}`,
    `# Columnas obligatorias: ${plantilla.columnas
      .filter((columna) => columna.requerido)
      .map((columna) => columna.clave)
      .join(", ")}`,
    encabezados.map(escaparCsv).join(","),
    ejemplo.map(escaparCsv).join(","),
  ];

  return `\uFEFF${lineas.join("\r\n")}\r\n`;
}
