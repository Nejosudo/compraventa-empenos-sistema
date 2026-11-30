"use server";

import { revalidatePath } from "next/cache";
import { requireProfile } from "@/lib/auth/guards";
import type { ActionState } from "@/lib/action-state";
import { createClient } from "@/lib/supabase/server";
import { fieldErrors } from "@/lib/validation";
import {
  abrirCajaSchema,
  anularGastoSchema,
  cerrarCajaSchema,
  gastoSchema,
  movimientoCajaSchema,
} from "./schemas";

function mensajeRpc(error: { code?: string; message?: string }): string {
  if (error.code === "42501") {
    return "No tienes permiso para esta acción.";
  }

  if (error.code === "23505") {
    return "Ya existe un registro con esos datos.";
  }

  if (error.code === "22023" || error.code === "23514") {
    return error.message?.replace(/^AUTH_\d+:\s*/, "") ?? "Datos inválidos.";
  }

  return "No se pudo completar la operación. Intenta de nuevo.";
}

async function requireCajaAccess() {
  const ctx = await requireProfile();

  if (ctx.app.rol !== "administrador" && ctx.app.rol !== "colaborador") {
    throw new Error("Sin permiso de caja.");
  }

  return ctx;
}

export async function abrirCajaAction(
  _previous: ActionState,
  formData: FormData,
): Promise<ActionState> {
  await requireCajaAccess();
  const parsed = abrirCajaSchema.safeParse({
    saldo_apertura: formData.get("saldo_apertura"),
    observaciones: formData.get("observaciones"),
    justificacion: formData.get("justificacion"),
  });

  if (!parsed.success) {
    return {
      status: "error",
      message: "Revisa el saldo de apertura.",
      fields: fieldErrors(parsed.error),
    };
  }

  const supabase = await createClient();
  const { error } = await supabase.rpc("fn_abrir_caja", {
    p_saldo_apertura: parsed.data.saldo_apertura,
    p_observaciones: parsed.data.observaciones,
    p_justificacion: parsed.data.justificacion,
  });

  if (error) {
    return { status: "error", message: mensajeRpc(error) };
  }

  revalidatePath("/caja");
  revalidatePath("/caja/cerrar");
  revalidatePath("/auditoria");

  return { status: "success", message: "Caja abierta." };
}

export async function cerrarCajaAction(
  _previous: ActionState,
  formData: FormData,
): Promise<ActionState> {
  await requireCajaAccess();
  const parsed = cerrarCajaSchema.safeParse({
    sesion_id: formData.get("sesion_id"),
    saldo_contado: formData.get("saldo_contado"),
    observaciones: formData.get("observaciones"),
  });

  if (!parsed.success) {
    return {
      status: "error",
      message: "Revisa el conteo de caja.",
      fields: fieldErrors(parsed.error),
    };
  }

  const supabase = await createClient();
  const { data, error } = await supabase.rpc("fn_cerrar_caja", {
    p_sesion_id: parsed.data.sesion_id,
    p_saldo_contado: parsed.data.saldo_contado,
    p_observaciones: parsed.data.observaciones,
  });

  if (error) {
    return { status: "error", message: mensajeRpc(error) };
  }

  const diferencia = Number(data ?? 0);

  revalidatePath("/caja");
  revalidatePath("/caja/cerrar");
  revalidatePath("/auditoria");

  return {
    status: "success",
    message:
      diferencia === 0
        ? "Caja cerrada sin diferencia."
        : `Caja cerrada con diferencia de ${diferencia.toLocaleString("es-CO")}.`,
  };
}

export async function registrarMovimientoAction(
  _previous: ActionState,
  formData: FormData,
): Promise<ActionState> {
  await requireCajaAccess();
  const parsed = movimientoCajaSchema.safeParse({
    tipo: formData.get("tipo"),
    categoria: formData.get("categoria"),
    monto: formData.get("monto"),
    metodo_pago: formData.get("metodo_pago"),
    descripcion: formData.get("descripcion"),
    fecha_efectiva: formData.get("fecha_efectiva"),
    idempotency_key: formData.get("idempotency_key"),
  });

  if (!parsed.success) {
    return {
      status: "error",
      message: "Revisa el movimiento.",
      fields: fieldErrors(parsed.error),
    };
  }

  const supabase = await createClient();
  const { error } = await supabase.rpc("fn_registrar_movimiento_caja", {
    p_tipo: parsed.data.tipo,
    p_categoria: parsed.data.categoria,
    p_monto: parsed.data.monto,
    p_metodo: parsed.data.metodo_pago,
    p_descripcion: parsed.data.descripcion,
    p_fecha: parsed.data.fecha_efectiva,
    p_idempotency_key: parsed.data.idempotency_key,
  });

  if (error) {
    return { status: "error", message: mensajeRpc(error) };
  }

  revalidatePath("/caja");
  revalidatePath("/caja/gastos");
  revalidatePath("/auditoria");

  return { status: "success", message: "Movimiento registrado." };
}

export async function registrarGastoAction(
  _previous: ActionState,
  formData: FormData,
): Promise<ActionState> {
  await requireCajaAccess();
  const parsed = gastoSchema.safeParse({
    tipo_gasto_id: formData.get("tipo_gasto_id"),
    monto: formData.get("monto"),
    metodo_pago: formData.get("metodo_pago"),
    descripcion: formData.get("descripcion"),
    fecha_efectiva: formData.get("fecha_efectiva"),
    idempotency_key: formData.get("idempotency_key"),
  });

  if (!parsed.success) {
    return {
      status: "error",
      message: "Revisa el gasto.",
      fields: fieldErrors(parsed.error),
    };
  }

  const supabase = await createClient();
  const { error } = await supabase.rpc("fn_registrar_gasto", {
    p_tipo_gasto_id: parsed.data.tipo_gasto_id,
    p_monto: parsed.data.monto,
    p_metodo: parsed.data.metodo_pago,
    p_descripcion: parsed.data.descripcion,
    p_fecha: parsed.data.fecha_efectiva,
    p_idempotency_key: parsed.data.idempotency_key,
  });

  if (error) {
    return { status: "error", message: mensajeRpc(error) };
  }

  revalidatePath("/caja");
  revalidatePath("/caja/gastos");
  revalidatePath("/auditoria");

  return { status: "success", message: "Gasto registrado." };
}

export async function anularGastoAction(
  _previous: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const ctx = await requireProfile();

  if (ctx.app.rol !== "administrador") {
    return { status: "error", message: "Solo el administrador anula gastos." };
  }

  const parsed = anularGastoSchema.safeParse({
    gasto_id: formData.get("gasto_id"),
    motivo: formData.get("motivo"),
  });

  if (!parsed.success) {
    return {
      status: "error",
      message: "Indica el motivo de anulación.",
      fields: fieldErrors(parsed.error),
    };
  }

  const supabase = await createClient();
  const { error } = await supabase.rpc("fn_anular_gasto", {
    p_gasto_id: parsed.data.gasto_id,
    p_motivo: parsed.data.motivo,
  });

  if (error) {
    return { status: "error", message: mensajeRpc(error) };
  }

  revalidatePath("/caja");
  revalidatePath("/caja/gastos");
  revalidatePath("/auditoria");

  return { status: "success", message: "Gasto anulado." };
}
