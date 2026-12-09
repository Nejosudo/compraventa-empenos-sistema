import "server-only";

import { createClient } from "@/lib/supabase/server";

export type ImportacionResumen = {
  id: string;
  modulo: string;
  archivo_nombre: string;
  estado: string;
  total_filas: number;
  filas_validas: number;
  filas_error: number;
  created_at: string;
  aplicado_en: string | null;
  local_nombre: string | null;
};

export type ImportacionFila = {
  numero_fila: number;
  estado: string;
  errores: string[];
  datos: Record<string, unknown>;
  entidad_id: string | null;
};

export type ExportacionResumen = {
  id: string;
  tipo: string;
  formato: string;
  estado: string;
  hash: string | null;
  created_at: string;
  completado_en: string | null;
  local_nombre: string | null;
};

function asRecord(value: unknown): Record<string, unknown> {
  return value && typeof value === "object" && !Array.isArray(value)
    ? (value as Record<string, unknown>)
    : {};
}

export async function getImportacionDetalle(id: string): Promise<{
  importacion: {
    id: string;
    modulo: string;
    archivo_nombre: string;
    estado: string;
    total_filas: number;
    filas_validas: number;
    filas_error: number;
    resumen: Record<string, unknown>;
  } | null;
  filas: ImportacionFila[];
  error: string | null;
}> {
  const supabase = await createClient();
  const { data: importacion, error } = await supabase
    .from("importaciones")
    .select(
      "id, modulo, archivo_nombre, estado, total_filas, filas_validas, filas_error, resumen",
    )
    .eq("id", id)
    .maybeSingle();

  if (error || !importacion) {
    return { importacion: null, filas: [], error: error?.message ?? null };
  }

  const { data: filas } = await supabase
    .from("importacion_filas")
    .select("numero_fila, estado, errores, datos, entidad_id")
    .eq("importacion_id", id)
    .order("numero_fila")
    .limit(5000);

  return {
    importacion: {
      ...importacion,
      resumen: asRecord(importacion.resumen),
    },
    filas: (filas ?? []).map((fila) => ({
      numero_fila: fila.numero_fila,
      estado: fila.estado,
      errores: Array.isArray(fila.errores)
        ? fila.errores.filter(
            (item): item is string => typeof item === "string",
          )
        : [],
      datos: asRecord(fila.datos),
      entidad_id: fila.entidad_id,
    })),
    error: null,
  };
}

export async function getHistorialImportExport(): Promise<{
  importaciones: ImportacionResumen[];
  exportaciones: ExportacionResumen[];
  error: string | null;
}> {
  const supabase = await createClient();
  const { data, error } = await supabase.rpc("rpc_historial_import_export");
  const raw = asRecord(data);

  const importaciones = Array.isArray(raw.importaciones)
    ? raw.importaciones.map((item) => {
        const fila = asRecord(item);
        return {
          id: String(fila.id ?? ""),
          modulo: String(fila.modulo ?? ""),
          archivo_nombre: String(fila.archivo_nombre ?? ""),
          estado: String(fila.estado ?? ""),
          total_filas: Number(fila.total_filas ?? 0),
          filas_validas: Number(fila.filas_validas ?? 0),
          filas_error: Number(fila.filas_error ?? 0),
          created_at: String(fila.created_at ?? ""),
          aplicado_en:
            typeof fila.aplicado_en === "string" ? fila.aplicado_en : null,
          local_nombre:
            typeof fila.local_nombre === "string" ? fila.local_nombre : null,
        };
      })
    : [];

  const exportaciones = Array.isArray(raw.exportaciones)
    ? raw.exportaciones.map((item) => {
        const fila = asRecord(item);
        return {
          id: String(fila.id ?? ""),
          tipo: String(fila.tipo ?? ""),
          formato: String(fila.formato ?? ""),
          estado: String(fila.estado ?? ""),
          hash: typeof fila.hash === "string" ? fila.hash : null,
          created_at: String(fila.created_at ?? ""),
          completado_en:
            typeof fila.completado_en === "string" ? fila.completado_en : null,
          local_nombre:
            typeof fila.local_nombre === "string" ? fila.local_nombre : null,
        };
      })
    : [];

  return {
    importaciones,
    exportaciones,
    error: error?.message ?? null,
  };
}
