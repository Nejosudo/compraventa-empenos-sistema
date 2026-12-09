"use server";

import { revalidatePath } from "next/cache";

import { requireProfile } from "@/lib/auth/guards";
import { createClient } from "@/lib/supabase/server";

import {
  archivarNotificacionSchema,
  notificacionIdSchema,
  preferenciaSchema,
} from "./schemas";

export type ResultadoNotificacion =
  { ok: true; message?: string } | { ok: false; message: string };

function mensajeRpc(error: { code?: string; message?: string }): string {
  if (error.code === "42501") {
    return "No tienes permiso para esta acción.";
  }

  if (error.code === "P0002") {
    return error.message ?? "La notificación no existe.";
  }

  if (error.code === "22023") {
    return (
      error.message?.replace(/^AUTH_\d+:\s*/, "") ??
      "Revisa los datos ingresados."
    );
  }

  return "No se pudo completar la operación. Intenta de nuevo.";
}

async function requireBandeja() {
  const ctx = await requireProfile();

  if (ctx.app.rol !== "administrador" && ctx.app.rol !== "colaborador") {
    return null;
  }

  return ctx;
}

function revalidar() {
  revalidatePath("/notificaciones");
  revalidatePath("/", "layout");
}

export async function marcarLeidaAction(input: {
  notificacion_id: string;
  leida: boolean;
}): Promise<ResultadoNotificacion> {
  const ctx = await requireBandeja();

  if (!ctx) {
    return { ok: false, message: "No tienes permiso para esta acción." };
  }

  const parsed = notificacionIdSchema.safeParse({
    notificacion_id: input.notificacion_id,
  });

  if (!parsed.success) {
    return { ok: false, message: "Notificación inválida." };
  }

  const supabase = await createClient();
  const { error } = await supabase.rpc("fn_marcar_notificacion", {
    p_notificacion_id: parsed.data.notificacion_id,
    p_leida: input.leida,
  });

  if (error) {
    return { ok: false, message: mensajeRpc(error) };
  }

  revalidar();

  return { ok: true };
}

export async function archivarNotificacionAction(input: {
  notificacion_id: string;
  archivada: boolean;
}): Promise<ResultadoNotificacion> {
  const ctx = await requireBandeja();

  if (!ctx) {
    return { ok: false, message: "No tienes permiso para esta acción." };
  }

  const parsed = archivarNotificacionSchema.safeParse(input);

  if (!parsed.success) {
    return { ok: false, message: "Notificación inválida." };
  }

  const supabase = await createClient();
  const { error } = await supabase.rpc("fn_archivar_notificacion", {
    p_notificacion_id: parsed.data.notificacion_id,
    p_archivada: parsed.data.archivada,
  });

  if (error) {
    return { ok: false, message: mensajeRpc(error) };
  }

  revalidar();

  return { ok: true };
}

export async function marcarTodasLeidasAction(): Promise<ResultadoNotificacion> {
  const ctx = await requireBandeja();

  if (!ctx) {
    return { ok: false, message: "No tienes permiso para esta acción." };
  }

  const supabase = await createClient();
  const { data, error } = await supabase.rpc("fn_marcar_todas_leidas");

  if (error) {
    return { ok: false, message: mensajeRpc(error) };
  }

  const marcadas = Number(
    (data as { marcadas?: number } | null)?.marcadas ?? 0,
  );

  revalidar();

  return {
    ok: true,
    message:
      marcadas === 0
        ? "No había notificaciones pendientes."
        : `Marcaste ${marcadas} notificación(es) como leídas.`,
  };
}

export async function guardarPreferenciaAction(input: {
  tipo: string;
  activo: boolean;
}): Promise<ResultadoNotificacion> {
  const ctx = await requireBandeja();

  if (!ctx) {
    return { ok: false, message: "No tienes permiso para esta acción." };
  }

  const parsed = preferenciaSchema.safeParse(input);

  if (!parsed.success) {
    return { ok: false, message: "Preferencia inválida." };
  }

  const supabase = await createClient();
  const { error } = await supabase.rpc("fn_guardar_preferencia", {
    p_tipo: parsed.data.tipo,
    p_activo: parsed.data.activo,
  });

  if (error) {
    return { ok: false, message: mensajeRpc(error) };
  }

  revalidar();

  return {
    ok: true,
    message: parsed.data.activo
      ? "Preferencia activada."
      : "Preferencia silenciada.",
  };
}

export async function generarRecordatoriosAction(): Promise<
  ResultadoNotificacion & { creados?: number; cancelados?: number }
> {
  const ctx = await requireBandeja();

  if (!ctx || ctx.app.rol !== "administrador") {
    return {
      ok: false,
      message: "Solo el administrador revisa los vencimientos.",
    };
  }

  const supabase = await createClient();
  const { data, error } = await supabase.rpc("fn_generar_recordatorios");

  if (error) {
    return { ok: false, message: mensajeRpc(error) };
  }

  const resultado = (data ?? {}) as {
    creados?: number;
    cancelados?: number;
    notificados?: number;
  };

  revalidar();

  return {
    ok: true,
    creados: Number(resultado.creados ?? 0),
    cancelados: Number(resultado.cancelados ?? 0),
    message:
      Number(resultado.creados ?? 0) === 0
        ? "No hay vencimientos nuevos en las franjas de hoy."
        : `Se crearon ${resultado.creados} recordatorio(s) y se cancelaron ${resultado.cancelados ?? 0}.`,
  };
}
