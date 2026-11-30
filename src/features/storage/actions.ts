"use server";

import { revalidatePath } from "next/cache";
import { requireProfile } from "@/lib/auth/guards";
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

export type EntidadDocumento =
  | "local"
  | "cliente"
  | "articulo"
  | "compra"
  | "venta"
  | "pago_venta"
  | "pago_compra"
  | "pago_reserva";

const ENTIDADES: EntidadDocumento[] = [
  "local",
  "cliente",
  "articulo",
  "compra",
  "venta",
  "pago_venta",
  "pago_compra",
  "pago_reserva",
];

function bucketParaEntidad(entidad: EntidadDocumento): StorageBucket {
  return entidad === "articulo" ? "operativo" : LOCAL_DOCUMENTS_BUCKET;
}

function carpetaParaEntidad(entidad: EntidadDocumento): string {
  return entidad === "articulo" ? "articulos" : "documentos";
}

function puedeSubirArchivo(
  rol: string | null,
  entidad: EntidadDocumento,
): boolean {
  return (
    rol === "administrador" ||
    (rol === "colaborador" &&
      (entidad === "pago_venta" ||
        entidad === "pago_compra" ||
        entidad === "pago_reserva"))
  );
}

function esEntidadValida(value: string): value is EntidadDocumento {
  return (ENTIDADES as string[]).includes(value);
}

export type UploadTargetResult =
  | { ok: true; bucket: StorageBucket; path: string; token: string }
  | { ok: false; message: string };

export type StorageActionResult =
  { ok: true; message?: string } | { ok: false; message: string };

export async function createUploadTargetAction(input: {
  nombre: string;
  mime: string;
  size: number;
  entidadTipo?: string;
  entidadId?: string;
}): Promise<UploadTargetResult> {
  const ctx = await requireProfile();
  const localId = ctx.profile.local_id;
  const rol = ctx.app.rol;
  const entidadTipo = input.entidadTipo ?? "local";

  if (!localId) {
    return { ok: false, message: "Tu usuario no tiene local." };
  }

  if (!esEntidadValida(entidadTipo)) {
    return { ok: false, message: "Tipo de documento no válido." };
  }

  if (!puedeSubirArchivo(rol, entidadTipo)) {
    return {
      ok: false,
      message: "No tienes permiso para subir este archivo.",
    };
  }

  const entidadId = input.entidadId ?? localId;

  if (!/^[0-9a-fA-F-]{36}$/.test(entidadId)) {
    return { ok: false, message: "Registro no válido." };
  }

  if (!Number.isFinite(input.size) || input.size <= 0) {
    return { ok: false, message: "El archivo está vacío." };
  }

  if (input.size > 10 * 1024 * 1024) {
    return { ok: false, message: "El archivo supera el límite de 10 MB." };
  }

  const bucket = bucketParaEntidad(entidadTipo);

  if (!isAllowedMime(bucket, input.mime)) {
    return {
      ok: false,
      message:
        entidadTipo === "articulo"
          ? "Solo se permiten JPG, PNG o WebP."
          : "Solo se permiten PDF, DOCX, JPG, PNG o WebP.",
    };
  }

  if (entidadTipo === "articulo" && !input.mime.startsWith("image/")) {
    return { ok: false, message: "La foto debe ser una imagen." };
  }

  const path = buildDocumentPath({
    localId,
    entidadId,
    mime: input.mime,
    carpeta: carpetaParaEntidad(entidadTipo),
  });

  const admin = createAdminClient();
  const { data, error } = await admin.storage
    .from(bucket)
    .createSignedUploadUrl(path);

  if (error || !data) {
    return {
      ok: false,
      message: "No se pudo preparar la subida del archivo.",
    };
  }

  return {
    ok: true,
    bucket,
    path,
    token: data.token,
  };
}

export async function confirmDocumentAction(input: {
  bucket: string;
  path: string;
  nombre: string;
  mime: string;
  entidadTipo?: string;
  entidadId?: string;
}): Promise<StorageActionResult> {
  const ctx = await requireProfile();
  const localId = ctx.profile.local_id;
  const rol = ctx.app.rol;
  const entidadTipo = input.entidadTipo ?? "local";

  if (!localId) {
    return { ok: false, message: "Tu usuario no tiene local." };
  }

  if (!esEntidadValida(entidadTipo)) {
    return { ok: false, message: "Tipo de documento no válido." };
  }

  if (!puedeSubirArchivo(rol, entidadTipo)) {
    return {
      ok: false,
      message: "No tienes permiso para subir este archivo.",
    };
  }

  const entidadId = input.entidadId ?? localId;
  const bucket = bucketParaEntidad(entidadTipo);

  if (
    input.bucket !== bucket ||
    !pathBelongsToLocal(input.path, localId) ||
    !pathBelongsToLocal(input.path, `${localId}/${carpetaParaEntidad(entidadTipo)}/${entidadId}`)
  ) {
    return { ok: false, message: "Ruta de documento no válida." };
  }

  if (entidadTipo !== "local") {
    const supabaseCheck = await createClient();
    let entidadExiste: { id: string } | null = null;

    if (entidadTipo === "cliente") {
      entidadExiste = (
        await supabaseCheck
          .from("clientes")
          .select("id")
          .eq("id", entidadId)
          .eq("local_id", localId)
          .maybeSingle()
      ).data;
    } else if (entidadTipo === "articulo") {
      entidadExiste = (
        await supabaseCheck
          .from("articulos")
          .select("id")
          .eq("id", entidadId)
          .eq("local_id", localId)
          .maybeSingle()
      ).data;
    } else if (entidadTipo === "compra") {
      entidadExiste = (
        await supabaseCheck
          .from("compras")
          .select("id")
          .eq("id", entidadId)
          .eq("local_id", localId)
          .maybeSingle()
      ).data;
    } else if (entidadTipo === "pago_venta") {
      entidadExiste = (
        await supabaseCheck
          .from("venta_pagos")
          .select("id")
          .eq("id", entidadId)
          .eq("local_id", localId)
          .maybeSingle()
      ).data;
    } else if (entidadTipo === "pago_compra") {
      entidadExiste = (
        await supabaseCheck
          .from("compras")
          .select("id")
          .eq("id", entidadId)
          .eq("local_id", localId)
          .maybeSingle()
      ).data;
    } else if (entidadTipo === "pago_reserva") {
      entidadExiste = (
        await supabaseCheck
          .from("reservas")
          .select("id")
          .eq("id", entidadId)
          .eq("local_id", localId)
          .maybeSingle()
      ).data;
    } else {
      entidadExiste = (
        await supabaseCheck
          .from("ventas")
          .select("id")
          .eq("id", entidadId)
          .eq("local_id", localId)
          .maybeSingle()
      ).data;
    }

    if (!entidadExiste) {
      return { ok: false, message: "El registro no existe en tu local." };
    }
  }

  const admin = createAdminClient();
  const { data: blob, error: downloadError } = await admin.storage
    .from(bucket)
    .download(input.path);

  if (downloadError || !blob) {
    return { ok: false, message: "No se encontró el archivo subido." };
  }

  if (blob.size > 10 * 1024 * 1024) {
    await admin.storage.from(bucket).remove([input.path]);
    return { ok: false, message: "El archivo supera el límite de 10 MB." };
  }

  let validated;

  try {
    validated = await validateBlob(blob, bucket);
  } catch (error) {
    await admin.storage.from(bucket).remove([input.path]);
    return {
      ok: false,
      message:
        error instanceof Error ? error.message : "El archivo no es válido.",
    };
  }

  if (entidadTipo === "articulo" && !validated.mime.startsWith("image/")) {
    await admin.storage.from(bucket).remove([input.path]);
    return { ok: false, message: "La foto debe ser una imagen." };
  }

  const supabase = await createClient();
  const { data: documentoId, error } = await supabase.rpc(
    "fn_registrar_documento",
    {
      p_local_id: localId,
      p_entidad_tipo: entidadTipo,
      p_entidad_id: entidadId,
      p_nombre: safeFileName(input.nombre || "documento"),
      p_storage_path: input.path,
      p_mime: validated.mime,
      p_tamano: validated.size,
      p_hash_sha256: validated.hashSha256,
      p_es_sensible: entidadTipo !== "articulo",
    },
  );

  if (error || !documentoId) {
    await admin.storage.from(bucket).remove([input.path]);

    return {
      ok: false,
      message:
        error?.code === "42501"
          ? "No tienes permiso para registrar el documento."
          : "No se pudo registrar el documento.",
    };
  }

  if (entidadTipo === "pago_venta") {
    const { error: linkError } = await supabase.rpc(
      "fn_adjuntar_comprobante_venta",
      { p_pago_id: entidadId, p_documento_id: documentoId },
    );

    if (linkError) {
      await admin.storage.from(bucket).remove([input.path]);
      return {
        ok: false,
        message: "No se pudo vincular el comprobante al pago.",
      };
    }
  }

  if (entidadTipo === "pago_compra") {
    const { error: linkError } = await supabase.rpc(
      "fn_adjuntar_comprobante_compra",
      { p_compra_id: entidadId, p_documento_id: documentoId },
    );

    if (linkError) {
      await admin.storage.from(bucket).remove([input.path]);
      return {
        ok: false,
        message: "No se pudo vincular el comprobante a la compra.",
      };
    }
  }

  if (entidadTipo === "pago_reserva") {
    const { error: linkError } = await supabase.rpc(
      "fn_adjuntar_comprobante_reserva",
      { p_reserva_id: entidadId, p_documento_id: documentoId },
    );

    if (linkError) {
      await admin.storage.from(bucket).remove([input.path]);
      return {
        ok: false,
        message: "No se pudo vincular el comprobante a la reserva.",
      };
    }
  }

  if (entidadTipo === "articulo") {
    revalidatePath(`/inventario/${entidadId}`);
  } else if (entidadTipo === "cliente") {
    revalidatePath(`/clientes/${entidadId}`);
  } else if (entidadTipo === "compra") {
    revalidatePath(`/compras/${entidadId}`);
  } else if (entidadTipo === "venta") {
    revalidatePath(`/ventas/${entidadId}`);
  } else if (entidadTipo === "pago_venta") {
    revalidatePath("/ventas");
    revalidatePath("/caja");
  } else if (entidadTipo === "pago_compra") {
    revalidatePath("/compras");
    revalidatePath("/caja");
  } else if (entidadTipo === "pago_reserva") {
    revalidatePath("/reservas");
    revalidatePath("/caja");
  } else {
    revalidatePath("/configuracion");
  }

  revalidatePath("/auditoria");

  return {
    ok: true,
    message: `Documento guardado (${formatBytes(validated.size)}).`,
  };
}
