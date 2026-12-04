"use server";

import { createHash, randomUUID } from "node:crypto";
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { revalidatePath } from "next/cache";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { requireProfile } from "@/lib/auth/guards";
import type { ActionState } from "@/lib/action-state";
import { renderContratoPdf } from "@/lib/contratos/pdf/render";
import type { BrandingPdf } from "@/lib/contratos/pdf/documento";
import { createAdminClient } from "@/lib/supabase/admin";
import { createClient } from "@/lib/supabase/server";
import { fieldErrors } from "@/lib/validation";
import {
  actualizarPlantillaContratoSchema,
  anularContratoSchema,
  archivarPlantillaSchema,
  generarContratoSchema,
  plantillaContratoSchema,
  publicarPlantillaSchema,
} from "./schemas";

type SupabaseServerClient = Awaited<ReturnType<typeof createClient>>;

function mensajeRpc(error: { code?: string; message?: string }): string {
  if (error.code === "42501") return "No tienes permiso para esta acción.";
  if (error.code === "23505") return "Ya existe un registro con esos datos.";
  if (error.code === "22023" || error.code === "23514") {
    return error.message?.replace(/^AUTH_\d+:\s*/, "") ?? "Datos inválidos.";
  }
  return "No se pudo completar la operación. Intenta de nuevo.";
}

async function requireContratosAccess() {
  const ctx = await requireProfile();

  if (ctx.app.rol !== "administrador" && ctx.app.rol !== "colaborador") {
    redirect("/dashboard");
  }

  return ctx;
}

function revalidarContratos(contratoId?: string) {
  if (contratoId) revalidatePath(`/contratos/${contratoId}`);
  revalidatePath("/contratos");
  revalidatePath("/dashboard");
  revalidatePath("/auditoria");
}

type ContratoPreparado = {
  contrato_id: string;
  numero: string;
  tipo: string;
  plantilla_id: string;
  plantilla_nombre: string;
  plantilla_version: number;
  contenido: string;
  snapshot: Record<string, unknown>;
  snapshot_hash: string;
  estado: string;
};

function leerAssetPublico(path: string | null | undefined): Buffer | undefined {
  if (!path) return undefined;
  const fullPath = join(process.cwd(), "public", path);
  if (!existsSync(fullPath)) return undefined;
  return readFileSync(fullPath);
}

async function cargarBranding(
  supabase: SupabaseServerClient,
  localId: string,
): Promise<BrandingPdf | undefined> {
  const { data } = await supabase
    .from("configuracion_documentos")
    .select(
      "logo_path, marca_agua_path, sello_path, encabezado_texto, pie_texto",
    )
    .eq("local_id", localId)
    .maybeSingle();

  if (!data) return undefined;

  return {
    logo: leerAssetPublico(data.logo_path),
    watermark: leerAssetPublico(data.marca_agua_path),
    stamp: leerAssetPublico(data.sello_path),
    encabezado: data.encabezado_texto ?? undefined,
    pie: data.pie_texto ?? undefined,
  };
}

async function generarPdfYFinalizar(
  supabase: SupabaseServerClient,
  localId: string,
  contrato: ContratoPreparado,
) {
  const branding = await cargarBranding(supabase, localId);
  const pdf = await renderContratoPdf({
    numero: contrato.numero,
    tipo: contrato.tipo,
    contenido: contrato.contenido,
    snapshot: contrato.snapshot,
    snapshotHash: contrato.snapshot_hash,
    copia: false,
    branding,
  });

  const hash = createHash("sha256").update(pdf).digest("hex");
  const path = `${localId}/${contrato.contrato_id}/v${contrato.plantilla_version}.pdf`;
  const admin = createAdminClient();
  const { error: uploadError } = await admin.storage
    .from("contratos")
    .upload(path, pdf, { contentType: "application/pdf", upsert: true });

  if (uploadError) {
    throw new Error("No se pudo guardar el PDF del contrato.");
  }

  const { data: existente } = await supabase
    .from("documentos")
    .select("id")
    .eq("entidad_tipo", "contrato")
    .eq("entidad_id", contrato.contrato_id)
    .maybeSingle();

  let documentoId = existente?.id ?? null;

  if (!documentoId) {
    const { data: nuevoDocumento, error: documentoError } = await supabase.rpc(
      "fn_registrar_documento_contrato",
      {
        p_contrato_id: contrato.contrato_id,
        p_entidad_tipo: "contrato",
        p_nombre: `Contrato ${contrato.numero}.pdf`,
        p_storage_path: path,
        p_mime: "application/pdf",
        p_tamano: pdf.length,
        p_hash_sha256: hash,
      },
    );

    if (documentoError || !nuevoDocumento) {
      throw new Error(
        documentoError
          ? mensajeRpc(documentoError)
          : "No se pudo registrar el documento.",
      );
    }

    documentoId = nuevoDocumento;
  }

  const { error: finalizarError } = await supabase.rpc(
    "fn_finalizar_contrato",
    {
      p_contrato_id: contrato.contrato_id,
      p_documento_id: documentoId,
      p_hash: hash,
    },
  );

  if (finalizarError) {
    throw new Error(mensajeRpc(finalizarError));
  }

  return { hash, path, documentoId };
}

export async function createPlantillaContratoAction(
  _previous: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const ctx = await requireProfile();

  if (ctx.app.rol !== "administrador" && ctx.app.rol !== "superadmin") {
    return { status: "error", message: "No tienes permiso para esta acción." };
  }

  const parsed = plantillaContratoSchema.safeParse({
    tipo: formData.get("tipo"),
    nombre: formData.get("nombre"),
    contenido: formData.get("contenido"),
    revisada_legal: formData.get("revisada_legal"),
    revisor_nombre: formData.get("revisor_nombre"),
  });

  if (!parsed.success) {
    return {
      status: "error",
      message: "Revisa la plantilla.",
      fields: fieldErrors(parsed.error),
    };
  }

  const data = parsed.data;
  const supabase = await createClient();
  const { data: plantillaId, error } = await supabase.rpc(
    "fn_crear_plantilla_contrato",
    {
      p_tipo: data.tipo,
      p_nombre: data.nombre,
      p_contenido: data.contenido,
      p_revisada_legal: data.revisada_legal,
      p_revisor_nombre: data.revisor_nombre,
    },
  );

  if (error || !plantillaId) {
    return {
      status: "error",
      message: error ? mensajeRpc(error) : "No se pudo crear la plantilla.",
    };
  }

  revalidatePath("/configuracion/plantillas");
  revalidatePath("/auditoria");
  redirect(`/configuracion/plantillas/${plantillaId}`);
}

export async function updatePlantillaContratoAction(
  _previous: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const ctx = await requireProfile();

  if (ctx.app.rol !== "administrador" && ctx.app.rol !== "superadmin") {
    return { status: "error", message: "No tienes permiso para esta acción." };
  }

  const parsed = actualizarPlantillaContratoSchema.safeParse({
    plantilla_id: formData.get("plantilla_id"),
    tipo: formData.get("tipo"),
    nombre: formData.get("nombre"),
    contenido: formData.get("contenido"),
    revisada_legal: formData.get("revisada_legal"),
    revisor_nombre: formData.get("revisor_nombre"),
  });

  if (!parsed.success) {
    return {
      status: "error",
      message: "Revisa la plantilla.",
      fields: fieldErrors(parsed.error),
    };
  }

  const data = parsed.data;
  const supabase = await createClient();
  const { data: plantillaId, error } = await supabase.rpc(
    "fn_actualizar_plantilla_contrato",
    {
      p_plantilla_id: data.plantilla_id,
      p_nombre: data.nombre,
      p_contenido: data.contenido,
      p_revisada_legal: data.revisada_legal,
      p_revisor_nombre: data.revisor_nombre,
    },
  );

  if (error || !plantillaId) {
    return {
      status: "error",
      message: error ? mensajeRpc(error) : "No se pudo actualizar la plantilla.",
    };
  }

  revalidatePath("/configuracion/plantillas");
  revalidatePath(`/configuracion/plantillas/${data.plantilla_id}`);
  revalidatePath("/auditoria");
  redirect(`/configuracion/plantillas/${plantillaId}`);
}

export async function publicarPlantillaContratoAction(
  _previous: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const ctx = await requireProfile();

  if (ctx.app.rol !== "administrador" && ctx.app.rol !== "superadmin") {
    return { status: "error", message: "No tienes permiso para esta acción." };
  }

  const parsed = publicarPlantillaSchema.safeParse({
    plantilla_id: formData.get("plantilla_id"),
    revisor_nombre: formData.get("revisor_nombre"),
  });

  if (!parsed.success) {
    return {
      status: "error",
      message: "Indica quién revisó la plantilla.",
      fields: fieldErrors(parsed.error),
    };
  }

  const supabase = await createClient();
  const { error } = await supabase.rpc("fn_publicar_plantilla_contrato", {
    p_plantilla_id: parsed.data.plantilla_id,
    p_revisor_nombre: parsed.data.revisor_nombre,
  });

  if (error) return { status: "error", message: mensajeRpc(error) };

  revalidatePath("/configuracion/plantillas");
  revalidatePath(`/configuracion/plantillas/${parsed.data.plantilla_id}`);
  revalidatePath("/auditoria");
  return { status: "success", message: "Plantilla publicada." };
}

export async function archivarPlantillaContratoAction(
  _previous: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const ctx = await requireProfile();

  if (ctx.app.rol !== "administrador" && ctx.app.rol !== "superadmin") {
    return { status: "error", message: "No tienes permiso para esta acción." };
  }

  const parsed = archivarPlantillaSchema.safeParse({
    plantilla_id: formData.get("plantilla_id"),
    motivo: formData.get("motivo"),
  });

  if (!parsed.success) {
    return { status: "error", message: "Revisa la solicitud." };
  }

  const supabase = await createClient();
  const { error } = await supabase.rpc("fn_archivar_plantilla_contrato", {
    p_plantilla_id: parsed.data.plantilla_id,
    p_motivo: parsed.data.motivo,
  });

  if (error) return { status: "error", message: mensajeRpc(error) };

  revalidatePath("/configuracion/plantillas");
  revalidatePath(`/configuracion/plantillas/${parsed.data.plantilla_id}`);
  revalidatePath("/auditoria");
  return { status: "success", message: "Plantilla archivada." };
}

export async function generarContratoAction(
  _previous: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const ctx = await requireContratosAccess();
  const parsed = generarContratoSchema.safeParse({
    tipo: formData.get("tipo"),
    entidad_tipo: formData.get("entidad_tipo"),
    entidad_id: formData.get("entidad_id"),
    aceptacion: formData.get("aceptacion"),
    evidencia_documento_id: formData.get("evidencia_documento_id"),
    idempotency_key: formData.get("idempotency_key"),
  });

  if (!parsed.success) {
    return {
      status: "error",
      message: "Revisa los datos del contrato.",
      fields: fieldErrors(parsed.error),
    };
  }

  if (!ctx.app.localId) {
    return { status: "error", message: "No tienes un local asignado." };
  }

  const data = parsed.data;
  const supabase = await createClient();
  const { data: prepared, error } = await supabase.rpc("fn_preparar_contrato", {
    p_tipo: data.tipo,
    p_entidad_tipo: data.entidad_tipo,
    p_entidad_id: data.entidad_id,
    p_aceptacion: data.aceptacion,
    p_evidencia_documento_id: data.evidencia_documento_id,
    p_idempotency_key: data.idempotency_key,
  });

  if (error || !prepared) {
    return {
      status: "error",
      message: error ? mensajeRpc(error) : "No se pudo preparar el contrato.",
    };
  }

  const contrato = prepared as unknown as ContratoPreparado;

  if (contrato.estado !== "emitido") {
    try {
      await generarPdfYFinalizar(supabase, ctx.app.localId, contrato);
    } catch (pdfError) {
      return {
        status: "error",
        message:
          pdfError instanceof Error
            ? pdfError.message
            : "No se pudo generar el PDF.",
      };
    }
  }

  revalidarContratos(contrato.contrato_id);
  redirect(`/contratos/${contrato.contrato_id}`);
}

export async function reintentarContratoAction(
  _previous: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const ctx = await requireContratosAccess();
  const contratoId = String(formData.get("contrato_id") ?? "");

  if (!contratoId || !ctx.app.localId) {
    return { status: "error", message: "Solicitud inválida." };
  }

  const supabase = await createClient();
  const { data: contrato, error } = await supabase
    .from("contratos_generados")
    .select(
      "id, numero, tipo, plantilla_version, contenido, snapshot, snapshot_hash, estado",
    )
    .eq("id", contratoId)
    .maybeSingle();

  if (error || !contrato) {
    return { status: "error", message: "Contrato no disponible." };
  }

  if (contrato.estado === "emitido") {
    revalidarContratos(contratoId);
    return { status: "success", message: "El contrato ya está emitido." };
  }

  try {
    await generarPdfYFinalizar(supabase, ctx.app.localId, {
      contrato_id: contrato.id,
      numero: contrato.numero,
      tipo: contrato.tipo,
      plantilla_id: "",
      plantilla_nombre: "",
      plantilla_version: contrato.plantilla_version,
      contenido: contrato.contenido,
      snapshot: contrato.snapshot as Record<string, unknown>,
      snapshot_hash: contrato.snapshot_hash,
      estado: contrato.estado,
    });
  } catch (pdfError) {
    return {
      status: "error",
      message:
        pdfError instanceof Error ? pdfError.message : "No se pudo generar el PDF.",
    };
  }

  revalidarContratos(contratoId);
  return { status: "success", message: "PDF generado." };
}

export async function anularContratoAction(
  _previous: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const ctx = await requireProfile();

  if (ctx.app.rol !== "administrador") {
    return { status: "error", message: "Solo el administrador anula contratos." };
  }

  const parsed = anularContratoSchema.safeParse({
    contrato_id: formData.get("contrato_id"),
    motivo: formData.get("motivo"),
  });

  if (!parsed.success) {
    return { status: "error", message: "Indica el motivo." };
  }

  const supabase = await createClient();
  const { error } = await supabase.rpc("fn_anular_contrato", {
    p_contrato_id: parsed.data.contrato_id,
    p_motivo: parsed.data.motivo,
  });

  if (error) return { status: "error", message: mensajeRpc(error) };

  revalidarContratos(parsed.data.contrato_id);
  return { status: "success", message: "Contrato anulado." };
}

export async function registrarImpresionContratoAction(
  _previous: ActionState,
  formData: FormData,
): Promise<ActionState> {
  await requireContratosAccess();
  const contratoId = String(formData.get("contrato_id") ?? "");
  const copia = formData.get("copia") === "true";

  if (!contratoId) {
    return { status: "error", message: "Solicitud inválida." };
  }

  const h = await headers();
  const ip = h.get("x-forwarded-for")?.split(",")[0]?.trim();
  const userAgent = h.get("user-agent") ?? undefined;

  const supabase = await createClient();
  const { error } = await supabase.rpc("fn_registrar_impresion_contrato", {
    p_contrato_id: contratoId,
    p_copia: copia,
    p_ip: ip,
    p_user_agent: userAgent,
  });

  if (error) return { status: "error", message: mensajeRpc(error) };

  revalidarContratos(contratoId);
  return { status: "success", message: "Impresión registrada." };
}

export async function subirEvidenciaContratoAction(
  _previous: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const ctx = await requireContratosAccess();
  const contratoId = String(formData.get("contrato_id") ?? "");
  const file = formData.get("evidencia");

  if (!contratoId || !(file instanceof File) || file.size === 0) {
    return { status: "error", message: "Selecciona un archivo." };
  }

  if (!ctx.app.localId) {
    return { status: "error", message: "No tienes un local asignado." };
  }

  const tiposPermitidos = ["application/pdf", "image/png", "image/jpeg"];
  if (!tiposPermitidos.includes(file.type)) {
    return {
      status: "error",
      message: "Solo se permiten PDF, PNG o JPG.",
    };
  }

  if (file.size > 10 * 1024 * 1024) {
    return { status: "error", message: "El archivo supera 10 MB." };
  }

  const extension =
    file.type === "application/pdf"
      ? "pdf"
      : file.type === "image/png"
        ? "png"
        : "jpg";
  const path = `${ctx.app.localId}/contratos/${contratoId}/evidencia-${randomUUID()}.${extension}`;
  const buffer = Buffer.from(await file.arrayBuffer());
  const hash = createHash("sha256").update(buffer).digest("hex");
  const admin = createAdminClient();
  const { error: uploadError } = await admin.storage
    .from("sensible")
    .upload(path, buffer, { contentType: file.type, upsert: false });

  if (uploadError) {
    return { status: "error", message: "No se pudo subir la evidencia." };
  }

  const supabase = await createClient();
  const { error } = await supabase.rpc("fn_registrar_documento_contrato", {
    p_contrato_id: contratoId,
    p_entidad_tipo: "contrato_evidencia",
    p_nombre: file.name,
    p_storage_path: path,
    p_mime: file.type,
    p_tamano: file.size,
    p_hash_sha256: hash,
  });

  if (error) {
    await admin.storage.from("sensible").remove([path]);
    return { status: "error", message: mensajeRpc(error) };
  }

  revalidarContratos(contratoId);
  return { status: "success", message: "Evidencia adjuntada." };
}
