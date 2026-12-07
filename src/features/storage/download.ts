import "server-only";

import { getSessionClaims } from "@/lib/auth";
import { createAdminClient } from "@/lib/supabase/admin";
import { createClient } from "@/lib/supabase/server";
import { LOCAL_DOCUMENTS_BUCKET } from "@/lib/storage/paths";

export type DocumentRedirectResult =
  { ok: true; url: string } | { ok: false; status: 401 | 404; message: string };

function isUuid(value: string): boolean {
  return /^[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}$/.test(
    value,
  );
}

export async function getDocumentRedirectUrl(
  documentoId: string,
): Promise<DocumentRedirectResult> {
  if (!isUuid(documentoId)) {
    return { ok: false, status: 404, message: "Documento no encontrado." };
  }

  const claims = await getSessionClaims();

  if (!claims) {
    return { ok: false, status: 401, message: "Sesión no válida." };
  }

  const supabase = await createClient();
  const { data: documento, error } = await supabase
    .from("documentos")
    .select("id, storage_path, entidad_tipo")
    .eq("id", documentoId)
    .maybeSingle();

  if (error || !documento) {
    return { ok: false, status: 404, message: "Documento no encontrado." };
  }

  const bucket =
    documento.entidad_tipo === "articulo"
      ? ("operativo" as const)
      : documento.entidad_tipo === "contrato"
        ? ("contratos" as const)
        : documento.entidad_tipo === "factura"
          ? ("facturas" as const)
          : LOCAL_DOCUMENTS_BUCKET;

  const admin = createAdminClient();
  const { data, error: signError } = await admin.storage
    .from(bucket)
    .createSignedUrl(documento.storage_path, 60);

  if (signError || !data?.signedUrl) {
    return {
      ok: false,
      status: 404,
      message: "No se pudo generar el enlace de descarga.",
    };
  }

  if (documento.entidad_tipo === "contrato" || documento.entidad_tipo === "contrato_evidencia") {
    await supabase.rpc("fn_registrar_descarga_contrato", {
      p_documento_id: documentoId,
    });
  } else if (documento.entidad_tipo === "factura") {
    await supabase.rpc("fn_registrar_descarga_factura", {
      p_documento_id: documentoId,
    });
  } else {
    await supabase.rpc("fn_registrar_descarga", {
      p_documento_id: documentoId,
    });
  }

  return { ok: true, url: data.signedUrl };
}
