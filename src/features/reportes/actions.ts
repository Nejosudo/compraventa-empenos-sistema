"use server";

import { revalidatePath } from "next/cache";

import { requireProfile } from "@/lib/auth/guards";
import { formatDateTime } from "@/lib/dates";
import { createAdminClient } from "@/lib/supabase/admin";
import { createClient } from "@/lib/supabase/server";
import { renderReportePdf } from "@/lib/reportes/pdf/render";

import {
  construirContenidoReporte,
  construirCsvCompleto,
  construirCuerpoCsv,
  hashTexto,
  nombreArchivoReporte,
  type ReporteContenido,
  type ReporteMeta,
} from "./export";
import {
  getReporte,
  getReporteCartera,
  getReporteDetalle,
  getReporteInventario,
} from "./queries";
import { exportarReporteSchema } from "./schemas";

export type ExportarReporteResult =
  | { ok: true; url: string; nombre: string }
  | { ok: false; message: string };

export async function exportarReporteAction(
  formData: FormData,
): Promise<ExportarReporteResult> {
  const ctx = await requireProfile();

  if (ctx.app.rol !== "administrador") {
    return { ok: false, message: "No tienes permiso para exportar reportes." };
  }

  const parsed = exportarReporteSchema.safeParse({
    vista: formData.get("vista"),
    formato: formData.get("formato"),
    desde: formData.get("desde"),
    hasta: formData.get("hasta"),
    idempotency_key: formData.get("idempotency_key"),
  });

  if (!parsed.success) {
    return {
      ok: false,
      message:
        parsed.error.issues[0]?.message ?? "La solicitud de exportación no es válida.",
    };
  }

  const { vista, formato, desde, hasta, idempotency_key } = parsed.data;
  const supabase = await createClient();
  const admin = createAdminClient();

  const { data: existente } = await supabase
    .from("exportaciones")
    .select("id, nombre, storage_path")
    .eq("idempotency_key", idempotency_key)
    .eq("estado", "generado")
    .maybeSingle();

  if (existente?.storage_path) {
    const { data: firmada } = await admin.storage
      .from("exportaciones")
      .createSignedUrl(existente.storage_path, 300);

    if (firmada?.signedUrl) {
      return {
        ok: true,
        url: firmada.signedUrl,
        nombre: existente.nombre,
      };
    }
  }

  let contenido: ReporteContenido;

  if (vista === "operacion") {
    const [{ data: reporte, error }, detalle] = await Promise.all([
      getReporte(desde, hasta),
      getReporteDetalle(desde, hasta),
    ]);

    if (error || !reporte) {
      return { ok: false, message: error ?? "No hay datos para exportar." };
    }

    contenido = construirContenidoReporte(
      "operacion",
      { reporte, detalle },
      formato,
    );
  } else if (vista === "cartera") {
    const { data, error } = await getReporteCartera(desde, hasta);

    if (error || !data) {
      return { ok: false, message: error ?? "No hay datos para exportar." };
    }

    contenido = construirContenidoReporte("cartera", data, formato);
  } else {
    const { data, error } = await getReporteInventario(desde, hasta);

    if (error || !data) {
      return { ok: false, message: error ?? "No hay datos para exportar." };
    }

    contenido = construirContenidoReporte("inventario", data, formato);
  }

  const { data: local } = await supabase
    .from("locales")
    .select("nombre")
    .eq("id", ctx.profile.local_id ?? "")
    .maybeSingle();

  const cuerpo = construirCuerpoCsv(contenido);
  const hash = hashTexto(cuerpo);
  const meta: ReporteMeta = {
    localNombre: local?.nombre ?? "Local",
    usuarioEmail: ctx.profile.email,
    desde,
    hasta,
    generadoEn: formatDateTime(new Date()),
    hash,
  };

  let buffer: Buffer;
  let mime: string;

  if (formato === "csv") {
    buffer = Buffer.from(construirCsvCompleto(contenido, meta, hash), "utf8");
    mime = "text/csv; charset=utf-8";
  } else {
    buffer = await renderReportePdf({ contenido, meta });
    mime = "application/pdf";
  }

  const nombre = nombreArchivoReporte(vista, desde, hasta, formato);
  const storagePath = `${ctx.profile.local_id}/reportes/${vista}/${idempotency_key}.${formato}`;

  const { error: uploadError } = await admin.storage
    .from("exportaciones")
    .upload(storagePath, buffer, { contentType: mime, upsert: true });

  if (uploadError) {
    await supabase.rpc("fn_registrar_exportacion", {
      p_modulo: vista,
      p_formato: formato,
      p_filtros: { desde, hasta },
      p_nombre: nombre,
      p_storage_path: "",
      p_tamano: 0,
      p_hash_sha256: "",
      p_estado: "error",
      p_error: uploadError.message,
      p_idempotency_key: idempotency_key,
    });

    return {
      ok: false,
      message: "No se pudo guardar el archivo de exportación.",
    };
  }

  const { data: registro, error: registroError } = await supabase.rpc(
    "fn_registrar_exportacion",
    {
      p_modulo: vista,
      p_formato: formato,
      p_filtros: { desde, hasta },
      p_nombre: nombre,
      p_storage_path: storagePath,
      p_tamano: buffer.length,
      p_hash_sha256: hash,
      p_estado: "generado",
      p_idempotency_key: idempotency_key,
    },
  );

  if (registroError || !registro) {
    return {
      ok: false,
      message:
        registroError?.message.replace(/^AUTH_\d+:\s*/, "") ??
        "No se pudo registrar la exportación.",
    };
  }

  const row = registro as { storage_path?: string | null; nombre?: string };
  const pathFinal = row.storage_path ?? storagePath;
  const { data: firmada, error: firmaError } = await admin.storage
    .from("exportaciones")
    .createSignedUrl(pathFinal, 300);

  if (firmaError || !firmada?.signedUrl) {
    return {
      ok: false,
      message: "La exportación se generó, pero no se pudo firmar el enlace.",
    };
  }

  revalidatePath("/reportes");

  return {
    ok: true,
    url: firmada.signedUrl,
    nombre: row.nombre ?? nombre,
  };
}

export async function firmarExportacionAction(
  exportacionId: string,
): Promise<ExportarReporteResult> {
  const ctx = await requireProfile();

  if (ctx.app.rol !== "administrador") {
    return { ok: false, message: "No tienes permiso para descargar reportes." };
  }

  const supabase = await createClient();
  const { data: registro } = await supabase
    .from("exportaciones")
    .select("id, nombre, storage_path, estado")
    .eq("id", exportacionId)
    .maybeSingle();

  if (!registro || registro.estado !== "generado" || !registro.storage_path) {
    return {
      ok: false,
      message: "La exportación no está disponible. Genera el reporte de nuevo.",
    };
  }

  const admin = createAdminClient();
  const { data: firmada, error } = await admin.storage
    .from("exportaciones")
    .createSignedUrl(registro.storage_path, 300);

  if (error || !firmada?.signedUrl) {
    return {
      ok: false,
      message: "No se pudo firmar el enlace. Genera el reporte de nuevo.",
    };
  }

  return { ok: true, url: firmada.signedUrl, nombre: registro.nombre };
}
