"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireProfile } from "@/lib/auth/guards";
import type { ActionState } from "@/lib/action-state";
import { createClient } from "@/lib/supabase/server";
import { fieldErrors } from "@/lib/validation";
import {
  actualizarPlanAhorroSchema,
  anularAhorroSchema,
  aporteAhorroSchema,
  aplicarAhorroSchema,
  cancelarAhorroSchema,
  planAhorroSchema,
  retiroAhorroSchema,
} from "./schemas";

function mensajeRpc(error: { code?: string; message?: string }): string {
  if (error.code === "42501") return "No tienes permiso para esta acción.";
  if (error.code === "23505") return "Ya existe un registro con esos datos.";
  if (error.code === "22023" || error.code === "23514") {
    return error.message?.replace(/^AUTH_\d+:\s*/, "") ?? "Datos inválidos.";
  }
  return "No se pudo completar la operación. Intenta de nuevo.";
}

async function requireAhorrosAccess() {
  const ctx = await requireProfile();

  if (ctx.app.rol !== "administrador" && ctx.app.rol !== "colaborador") {
    redirect("/dashboard");
  }

  return ctx;
}

export async function createPlanAhorroAction(
  _previous: ActionState,
  formData: FormData,
): Promise<ActionState> {
  await requireAhorrosAccess();
  const parsed = planAhorroSchema.safeParse({
    cliente_id: formData.get("cliente_id"),
    meta_monto: formData.get("meta_monto"),
    cuota: formData.get("cuota"),
    frecuencia: formData.get("frecuencia"),
    fecha_inicio: formData.get("fecha_inicio"),
    tasa_ea: formData.get("tasa_ea"),
    penalidad_retiro_pct: formData.get("penalidad_retiro_pct"),
    articulo_objetivo_id: formData.get("articulo_objetivo_id"),
    aceptacion: formData.get("aceptacion"),
    idempotency_key: formData.get("idempotency_key"),
  });

  if (!parsed.success) {
    return {
      status: "error",
      message: "Revisa el plan de ahorro.",
      fields: fieldErrors(parsed.error),
    };
  }

  const data = parsed.data;
  const supabase = await createClient();
  const { data: planId, error } = await supabase.rpc("fn_crear_plan_ahorro", {
    p_cliente_id: data.cliente_id,
    p_meta_monto: data.meta_monto,
    p_cuota: data.cuota,
    p_frecuencia: data.frecuencia,
    p_fecha_inicio: data.fecha_inicio,
    p_tasa_ea: data.tasa_ea,
    p_penalidad_retiro_pct: data.penalidad_retiro_pct,
    p_articulo_objetivo_id: data.articulo_objetivo_id,
    p_aceptacion: data.aceptacion,
    p_idempotency_key: data.idempotency_key,
  });

  if (error || !planId) {
    return {
      status: "error",
      message: error ? mensajeRpc(error) : "No se pudo crear el plan.",
    };
  }

  revalidatePath("/ahorros");
  revalidatePath("/dashboard");
  revalidatePath("/auditoria");
  redirect(`/ahorros/${planId}`);
}

export async function updatePlanAhorroAction(
  _previous: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const ctx = await requireProfile();

  if (ctx.app.rol !== "administrador") {
    return {
      status: "error",
      message: "Solo el administrador cambia las condiciones.",
    };
  }

  const parsed = actualizarPlanAhorroSchema.safeParse({
    plan_id: formData.get("plan_id"),
    meta_monto: formData.get("meta_monto"),
    cuota: formData.get("cuota"),
    frecuencia: formData.get("frecuencia"),
    tasa_ea: formData.get("tasa_ea"),
    penalidad_retiro_pct: formData.get("penalidad_retiro_pct"),
  });

  if (!parsed.success) {
    return {
      status: "error",
      message: "Revisa las condiciones.",
      fields: fieldErrors(parsed.error),
    };
  }

  const data = parsed.data;
  const supabase = await createClient();
  const { error } = await supabase.rpc("fn_actualizar_plan_ahorro", {
    p_plan_id: data.plan_id,
    p_meta_monto: data.meta_monto,
    p_cuota: data.cuota,
    p_frecuencia: data.frecuencia,
    p_tasa_ea: data.tasa_ea,
    p_penalidad_retiro_pct: data.penalidad_retiro_pct,
  });

  if (error) return { status: "error", message: mensajeRpc(error) };

  revalidatePath(`/ahorros/${data.plan_id}`);
  revalidatePath("/ahorros");
  revalidatePath("/auditoria");
  return { status: "success", message: "Condiciones actualizadas." };
}

export async function registrarAporteAhorroAction(
  _previous: ActionState,
  formData: FormData,
): Promise<ActionState> {
  await requireAhorrosAccess();
  const parsed = aporteAhorroSchema.safeParse({
    plan_id: formData.get("plan_id"),
    monto: formData.get("monto"),
    metodo_pago: formData.get("metodo_pago"),
    fecha_efectiva: formData.get("fecha_efectiva"),
    referencia: formData.get("referencia"),
    observacion: formData.get("observacion"),
    idempotency_key: formData.get("idempotency_key"),
  });

  if (!parsed.success) {
    return {
      status: "error",
      message: "Revisa el aporte.",
      fields: fieldErrors(parsed.error),
    };
  }

  const data = parsed.data;
  const supabase = await createClient();
  const { error } = await supabase.rpc("fn_registrar_aporte_ahorro", {
    p_plan_id: data.plan_id,
    p_monto: data.monto,
    p_metodo_pago: data.metodo_pago,
    p_fecha_efectiva: data.fecha_efectiva,
    p_referencia: data.referencia,
    p_observacion: data.observacion,
    p_idempotency_key: data.idempotency_key,
  });

  if (error) return { status: "error", message: mensajeRpc(error) };

  revalidatePath(`/ahorros/${data.plan_id}`);
  revalidatePath("/ahorros");
  revalidatePath("/caja");
  revalidatePath("/dashboard");
  revalidatePath("/auditoria");
  return { status: "success", message: "Aporte registrado." };
}

export async function retirarAhorroAction(
  _previous: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const ctx = await requireProfile();

  if (ctx.app.rol !== "administrador") {
    return {
      status: "error",
      message: "Solo el administrador retira ahorros.",
    };
  }

  const parsed = retiroAhorroSchema.safeParse({
    plan_id: formData.get("plan_id"),
    monto: formData.get("monto"),
    metodo_pago: formData.get("metodo_pago"),
    motivo: formData.get("motivo"),
    identidad_verificada: formData.get("identidad_verificada"),
    fecha_efectiva: formData.get("fecha_efectiva"),
    idempotency_key: formData.get("idempotency_key"),
  });

  if (!parsed.success) {
    return {
      status: "error",
      message: "Revisa el retiro.",
      fields: fieldErrors(parsed.error),
    };
  }

  const data = parsed.data;
  const supabase = await createClient();
  const { error } = await supabase.rpc("fn_retirar_ahorro", {
    p_plan_id: data.plan_id,
    p_monto: data.monto,
    p_metodo_pago: data.metodo_pago,
    p_motivo: data.motivo,
    p_identidad_verificada: data.identidad_verificada,
    p_fecha_efectiva: data.fecha_efectiva,
    p_idempotency_key: data.idempotency_key,
  });

  if (error) return { status: "error", message: mensajeRpc(error) };

  revalidatePath(`/ahorros/${data.plan_id}`);
  revalidatePath("/ahorros");
  revalidatePath("/caja");
  revalidatePath("/dashboard");
  revalidatePath("/auditoria");
  return { status: "success", message: "Retiro registrado." };
}

export async function cancelarAhorroAction(
  _previous: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const ctx = await requireProfile();

  if (ctx.app.rol !== "administrador") {
    return {
      status: "error",
      message: "Solo el administrador cancela ahorros.",
    };
  }

  const parsed = cancelarAhorroSchema.safeParse({
    plan_id: formData.get("plan_id"),
    motivo: formData.get("motivo"),
    metodo_pago: formData.get("metodo_pago"),
    identidad_verificada: formData.get("identidad_verificada"),
    fecha_efectiva: formData.get("fecha_efectiva"),
    idempotency_key: formData.get("idempotency_key"),
  });

  if (!parsed.success) {
    return {
      status: "error",
      message: "Revisa la cancelación.",
      fields: fieldErrors(parsed.error),
    };
  }

  const data = parsed.data;
  const supabase = await createClient();
  const { error } = await supabase.rpc("fn_cancelar_ahorro", {
    p_plan_id: data.plan_id,
    p_motivo: data.motivo,
    p_metodo_pago: data.metodo_pago,
    p_identidad_verificada: data.identidad_verificada,
    p_fecha_efectiva: data.fecha_efectiva,
    p_idempotency_key: data.idempotency_key,
  });

  if (error) return { status: "error", message: mensajeRpc(error) };

  revalidatePath(`/ahorros/${data.plan_id}`);
  revalidatePath("/ahorros");
  revalidatePath("/caja");
  revalidatePath("/dashboard");
  revalidatePath("/auditoria");
  return { status: "success", message: "Plan cancelado." };
}

export async function aplicarAhorroAction(
  _previous: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const ctx = await requireProfile();

  if (ctx.app.rol !== "administrador") {
    return {
      status: "error",
      message: "Solo el administrador aplica ahorros.",
    };
  }

  const parsed = aplicarAhorroSchema.safeParse({
    plan_id: formData.get("plan_id"),
    articulo_id: formData.get("articulo_id"),
    modalidad: formData.get("modalidad"),
    plan_financiamiento_id: formData.get("plan_financiamiento_id"),
    numero_cuotas: formData.get("numero_cuotas"),
    metodo_pago_inicial: formData.get("metodo_pago_inicial"),
    fecha: formData.get("fecha"),
    idempotency_key: formData.get("idempotency_key"),
  });

  if (!parsed.success) {
    return {
      status: "error",
      message: "Revisa la conversión.",
      fields: fieldErrors(parsed.error),
    };
  }

  const data = parsed.data;
  const supabase = await createClient();
  const { data: result, error } = await supabase.rpc("fn_aplicar_ahorro", {
    p_plan_id: data.plan_id,
    p_articulo_id: data.articulo_id,
    p_modalidad: data.modalidad,
    p_plan_financiamiento_id: data.plan_financiamiento_id,
    p_numero_cuotas: data.numero_cuotas,
    p_metodo_pago_inicial: data.metodo_pago_inicial,
    p_fecha: data.fecha,
    p_idempotency_key: data.idempotency_key,
  });

  if (error || !result) {
    return {
      status: "error",
      message: error ? mensajeRpc(error) : "No se pudo aplicar el ahorro.",
    };
  }

  revalidatePath(`/ahorros/${data.plan_id}`);
  revalidatePath("/ahorros");
  revalidatePath("/inventario");
  revalidatePath("/ventas");
  revalidatePath("/financiamientos");
  revalidatePath("/caja");
  revalidatePath("/dashboard");
  revalidatePath("/auditoria");
  redirect(`/ahorros/${data.plan_id}`);
}

export async function anularAhorroAction(
  _previous: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const ctx = await requireProfile();

  if (ctx.app.rol !== "administrador") {
    return { status: "error", message: "Solo el administrador anula ahorros." };
  }

  const parsed = anularAhorroSchema.safeParse({
    plan_id: formData.get("plan_id"),
    motivo: formData.get("motivo"),
  });

  if (!parsed.success) {
    return { status: "error", message: "Indica el motivo." };
  }

  const data = parsed.data;
  const supabase = await createClient();
  const { error } = await supabase.rpc("fn_anular_ahorro", {
    p_plan_id: data.plan_id,
    p_motivo: data.motivo,
  });

  if (error) return { status: "error", message: mensajeRpc(error) };

  revalidatePath(`/ahorros/${data.plan_id}`);
  revalidatePath("/ahorros");
  revalidatePath("/caja");
  revalidatePath("/dashboard");
  revalidatePath("/auditoria");
  return { status: "success", message: "Plan anulado." };
}
