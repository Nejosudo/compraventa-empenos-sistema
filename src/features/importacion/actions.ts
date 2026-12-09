"use server";

import { createHash } from "node:crypto";

import { revalidatePath } from "next/cache";

import { requireRole } from "@/lib/auth/guards";
import { createAdminClient } from "@/lib/supabase/admin";
import { createClient } from "@/lib/supabase/server";

import { parseImportacionCsv, type ModuloImportacion } from "./csv";

const MAX_BYTES = 5 * 1024 * 1024;

export type ImportacionResultado =
  | {
      ok: true;
      id: string;
      estado: string;
      total: number;
      validas: number;
      errores: number;
    }
  | { ok: false; message: string };

function mensajeRpc(error: { code?: string; message?: string }): string {
  if (error.code === "42501") {
    return "No tienes permiso para importar datos.";
  }

  if (error.code === "P0002") {
    return error.message ?? "La importación no existe.";
  }

  if (error.code === "22023") {
    return error.message?.replace(/^AUTH_\d+:\s*/, "") ?? "Revisa el archivo.";
  }

  return "No se pudo completar la importación. Intenta de nuevo.";
}

function esModulo(value: string): value is ModuloImportacion {
  return value === "clientes" || value === "articulos";
}

export async function crearImportacionAction(
  formData: FormData,
): Promise<ImportacionResultado> {
  const ctx = await requireRole(["administrador"]);
  const modulo = String(formData.get("modulo") ?? "");
  const archivo = formData.get("archivo");

  if (!esModulo(modulo)) {
    return { ok: false, message: "Selecciona un módulo válido." };
  }

  if (!(archivo instanceof File) || archivo.size === 0) {
    return { ok: false, message: "Selecciona un archivo CSV." };
  }

  if (archivo.size > MAX_BYTES) {
    return { ok: false, message: "El archivo supera el máximo de 5 MB." };
  }

  if (!archivo.name.toLowerCase().endsWith(".csv")) {
    return { ok: false, message: "El archivo debe ser CSV." };
  }

  const texto = await archivo.text();
  const parseado = parseImportacionCsv(modulo, texto);

  if (!parseado.ok) {
    return { ok: false, message: parseado.message };
  }

  const hash = createHash("sha256")
    .update(Buffer.from(texto, "utf8"))
    .digest("hex");
  const localId = ctx.profile.local_id;
  const ruta = `${localId}/${hash.slice(0, 16)}-${Date.now()}.csv`;
  const admin = createAdminClient();

  const { error: uploadError } = await admin.storage
    .from("importaciones")
    .upload(ruta, new Blob([texto], { type: "text/csv" }), {
      contentType: "text/csv",
      upsert: false,
    });

  if (uploadError) {
    return { ok: false, message: "No se pudo guardar el archivo original." };
  }

  const supabase = await createClient();
  const { data, error } = await supabase.rpc("fn_crear_importacion", {
    p_modulo: modulo,
    p_archivo_nombre: archivo.name.slice(0, 200),
    p_archivo_hash: hash,
    p_archivo_path: ruta,
    p_filas: parseado.filas.map((fila) => fila.datos),
  });

  if (error) {
    await admin.storage.from("importaciones").remove([ruta]);
    return { ok: false, message: mensajeRpc(error) };
  }

  const raw = (data ?? {}) as Record<string, unknown>;

  revalidatePath("/importar-exportar");

  return {
    ok: true,
    id: String(raw.id ?? ""),
    estado: String(raw.estado ?? "validada"),
    total: Number(raw.total ?? 0),
    validas: Number(raw.validas ?? 0),
    errores: Number(raw.errores ?? 0),
  };
}

export async function aplicarImportacionAction(
  importacionId: string,
): Promise<
  | { ok: true; resumen: Record<string, unknown>; repetida: boolean }
  | { ok: false; message: string }
> {
  await requireRole(["administrador"]);

  const supabase = await createClient();
  const { data, error } = await supabase.rpc("fn_aplicar_importacion", {
    p_importacion_id: importacionId,
  });

  if (error) {
    return { ok: false, message: mensajeRpc(error) };
  }

  const raw = (data ?? {}) as Record<string, unknown>;

  revalidatePath("/importar-exportar");
  revalidatePath("/clientes");
  revalidatePath("/inventario");
  revalidatePath("/auditoria");

  return {
    ok: true,
    resumen:
      raw.resumen && typeof raw.resumen === "object"
        ? (raw.resumen as Record<string, unknown>)
        : {},
    repetida: raw.repetida === true,
  };
}
