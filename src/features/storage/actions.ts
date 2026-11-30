"use server";

import { revalidatePath } from "next/cache";
import { requireAdminLocal, requireAdminOrSuperadmin } from "@/lib/auth/guards";
import { createAdminClient } from "@/lib/supabase/admin";
import { createClient } from "@/lib/supabase/server";
import { formatBytes } from "@/lib/format";
import { validateBlob } from "@/lib/storage/files";
import {
  buildDocumentPath,
  isAllowedMime,
  LOCAL_DOCUMENTS_BUCKET,
  pathBelongsToLocal,
  safeFileName,
  type StorageBucket,
} from "@/lib/storage/paths";

export type UploadTargetResult =
  | { ok: true; bucket: StorageBucket; path: string; token: string }
  | { ok: false; message: string };

export type StorageActionResult =
  { ok: true; message?: string } | { ok: false; message: string };

export async function createUploadTargetAction(input: {
  nombre: string;
  mime: string;
  size: number;
}): Promise<UploadTargetResult> {
  const ctx = await requireAdminLocal();
  const localId = ctx.profile.local_id;

  if (!localId) {
    return { ok: false, message: "Tu usuario no tiene local." };
  }

  if (!Number.isFinite(input.size) || input.size <= 0) {
    return { ok: false, message: "El archivo está vacío." };
  }

  if (input.size > 10 * 1024 * 1024) {
    return { ok: false, message: "El archivo supera el límite de 10 MB." };
  }

  if (!isAllowedMime(LOCAL_DOCUMENTS_BUCKET, input.mime)) {
    return {
      ok: false,
      message: "Solo se permiten PDF, JPG, PNG o WebP.",
    };
  }

  const path = buildDocumentPath({
    localId,
    entidadId: localId,
    mime: input.mime,
  });

  const admin = createAdminClient();
  const { data, error } = await admin.storage
    .from(LOCAL_DOCUMENTS_BUCKET)
    .createSignedUploadUrl(path);

  if (error || !data) {
    return {
      ok: false,
      message: "No se pudo preparar la subida del archivo.",
    };
  }

  return {
    ok: true,
    bucket: LOCAL_DOCUMENTS_BUCKET,
    path,
    token: data.token,
  };
}

export async function confirmDocumentAction(input: {
  bucket: string;
  path: string;
  nombre: string;
  mime: string;
}): Promise<StorageActionResult> {
  const ctx = await requireAdminLocal();
  const localId = ctx.profile.local_id;

  if (!localId) {
    return { ok: false, message: "Tu usuario no tiene local." };
  }

  if (
    input.bucket !== LOCAL_DOCUMENTS_BUCKET ||
    !pathBelongsToLocal(input.path, localId)
  ) {
    return { ok: false, message: "Ruta de documento no válida." };
  }

  const admin = createAdminClient();
  const { data: blob, error: downloadError } = await admin.storage
    .from(LOCAL_DOCUMENTS_BUCKET)
    .download(input.path);

  if (downloadError || !blob) {
    return { ok: false, message: "No se encontró el archivo subido." };
  }

  if (blob.size > 10 * 1024 * 1024) {
    await admin.storage.from(LOCAL_DOCUMENTS_BUCKET).remove([input.path]);
    return { ok: false, message: "El archivo supera el límite de 10 MB." };
  }

  let validated;

  try {
    validated = await validateBlob(blob, LOCAL_DOCUMENTS_BUCKET);
  } catch (error) {
    await admin.storage.from(LOCAL_DOCUMENTS_BUCKET).remove([input.path]);
    return {
      ok: false,
      message:
        error instanceof Error ? error.message : "El archivo no es válido.",
    };
  }

  const supabase = await createClient();
  const { error } = await supabase.rpc("fn_registrar_documento", {
    p_local_id: localId,
    p_entidad_tipo: "local",
    p_entidad_id: localId,
    p_nombre: safeFileName(input.nombre || "documento"),
    p_storage_path: input.path,
    p_mime: validated.mime,
    p_tamano: validated.size,
    p_hash_sha256: validated.hashSha256,
    p_es_sensible: true,
  });

  if (error) {
    await admin.storage.from(LOCAL_DOCUMENTS_BUCKET).remove([input.path]);

    return {
      ok: false,
      message:
        error.code === "42501"
          ? "No tienes permiso para registrar el documento."
          : "No se pudo registrar el documento.",
    };
  }

  revalidatePath("/configuracion");
  revalidatePath("/auditoria");

  return {
    ok: true,
    message: `Documento guardado (${formatBytes(validated.size)}).`,
  };
}

export async function getDocumentDownloadUrlAction(
  documentoId: string,
): Promise<{ ok: true; url: string } | { ok: false; message: string }> {
  await requireAdminOrSuperadmin();
  const supabase = await createClient();
  const { data: documento, error } = await supabase
    .from("documentos")
    .select("id, storage_path")
    .eq("id", documentoId)
    .maybeSingle();

  if (error || !documento) {
    return { ok: false, message: "El documento no existe o no tienes acceso." };
  }

  const admin = createAdminClient();
  const { data, error: signError } = await admin.storage
    .from(LOCAL_DOCUMENTS_BUCKET)
    .createSignedUrl(documento.storage_path, 60);

  if (signError || !data?.signedUrl) {
    return { ok: false, message: "No se pudo generar el enlace de descarga." };
  }

  await supabase.rpc("fn_registrar_descarga", {
    p_documento_id: documentoId,
  });

  return { ok: true, url: data.signedUrl };
}
