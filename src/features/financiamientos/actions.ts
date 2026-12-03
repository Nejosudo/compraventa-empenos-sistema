"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireProfile } from "@/lib/auth/guards";
import type { ActionState } from "@/lib/action-state";
import { createClient } from "@/lib/supabase/server";
import { fieldErrors } from "@/lib/validation";
import {
  actualizarPlanFinanciamientoSchema,
  anularFinanciamientoSchema,
  entregaFinanciamientoSchema,
  financiamientoSchema,
  liquidacionFinanciamientoSchema,
  pagoFinanciamientoSchema,
  planFinanciamientoSchema,
} from "./schemas";

function mensajeRpc(error: { code?: string; message?: string }): string {
  if (error.code === "42501") return "No tienes permiso para esta acción.";
  if (error.code === "23505") return "Ya existe un registro con esos datos.";
  if (error.code === "22023" || error.code === "23514") {
    return error.message?.replace(/^AUTH_\d+:\s*/, "") ?? "Datos inválidos.";
  }
  return "No se pudo completar la operación. Intenta de nuevo.";
}

async function requireFinanciamientosAccess() {
  const ctx = await requireProfile();

  if (ctx.app.rol !== "administrador" && ctx.app.rol !== "colaborador") {
    redirect("/dashboard");
  }

  return ctx;
}

export async function createPlanFinanciamientoAction(
  _previous: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const ctx = await requireProfile();

  if (ctx.app.rol !== "administrador") {
    return { status: "error", message: "Solo el administrador crea planes." };
  }

  const parsed = planFinanciamientoSchema.safeParse({
    nombre: formData.get("nombre"),
    frecuencia: formData.get("frecuencia"),
    tasa_ea: formData.get("tasa_ea"),
    plazo_min: formData.get("plazo_min"),
    plazo_max: formData.get("plazo_max"),
    cuota_inicial_minima_pct: formData.get("cuota_inicial_minima_pct"),
    cuota_inicial_minima_valor: formData.get("cuota_inicial_minima_valor"),
    mora_mensual: formData.get("mora_mensual"),
    dias_gracia: formData.get("dias_gracia"),
    redondeo: formData.get("redondeo"),
    penalidad_pct: formData.get("penalidad_pct"),
  });

  if (!parsed.success) {
    return {
      status: "error",
      message: "Revisa el plan.",
      fields: fieldErrors(parsed.error),
    };
  }

  const data = parsed.data;
  const supabase = await createClient();
  const { error } = await supabase.rpc("fn_crear_plan_financiamiento", {
    p_nombre: data.nombre,
    p_frecuencia: data.frecuencia,
    p_tasa_ea: data.tasa_ea,
    p_plazo_min: data.plazo_min,
    p_plazo_max: data.plazo_max,
    p_cuota_inicial_minima_pct: data.cuota_inicial_minima_pct,
    p_cuota_inicial_minima_valor: data.cuota_inicial_minima_valor,
    p_mora_mensual: data.mora_mensual,
    p_dias_gracia: data.dias_gracia,
    p_redondeo: data.redondeo,
    p_penalidad_pct: data.penalidad_pct,
  });

  if (error) return { status: "error", message: mensajeRpc(error) };

  revalidatePath("/financiamientos/planes");
  revalidatePath("/financiamientos/nuevo");
  revalidatePath("/auditoria");
  return { status: "success", message: "Plan creado." };
}

export async function updatePlanFinanciamientoAction(
  _previous: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const ctx = await requireProfile();

  if (ctx.app.rol !== "administrador") {
    return { status: "error", message: "Solo el administrador edita planes." };
  }

  const parsed = actualizarPlanFinanciamientoSchema.safeParse({
    plan_id: formData.get("plan_id"),
    nombre: formData.get("nombre"),
    frecuencia: formData.get("frecuencia"),
    tasa_ea: formData.get("tasa_ea"),
    plazo_min: formData.get("plazo_min"),
    plazo_max: formData.get("plazo_max"),
    cuota_inicial_minima_pct: formData.get("cuota_inicial_minima_pct"),
    cuota_inicial_minima_valor: formData.get("cuota_inicial_minima_valor"),
    mora_mensual: formData.get("mora_mensual"),
    dias_gracia: formData.get("dias_gracia"),
    redondeo: formData.get("redondeo"),
    penalidad_pct: formData.get("penalidad_pct"),
  });

  if (!parsed.success) {
    return {
      status: "error",
      message: "Revisa el plan.",
      fields: fieldErrors(parsed.error),
    };
  }

  const data = parsed.data;
  const supabase = await createClient();
  const { error } = await supabase.rpc("fn_actualizar_plan_financiamiento", {
    p_plan_id: data.plan_id,
    p_nombre: data.nombre,
    p_frecuencia: data.frecuencia,
    p_tasa_ea: data.tasa_ea,
    p_plazo_min: data.plazo_min,
    p_plazo_max: data.plazo_max,
    p_cuota_inicial_minima_pct: data.cuota_inicial_minima_pct,
    p_cuota_inicial_minima_valor: data.cuota_inicial_minima_valor,
    p_mora_mensual: data.mora_mensual,
    p_dias_gracia: data.dias_gracia,
    p_redondeo: data.redondeo,
    p_penalidad_pct: data.penalidad_pct,
  });

  if (error) return { status: "error", message: mensajeRpc(error) };

  revalidatePath("/financiamientos/planes");
  revalidatePath("/financiamientos/nuevo");
  revalidatePath("/auditoria");
  return { status: "success", message: "Nueva versión del plan creada." };
}

export async function createFinanciamientoAction(
  _previous: ActionState,
  formData: FormData,
): Promise<ActionState> {
  await requireFinanciamientosAccess();
  const parsed = financiamientoSchema.safeParse({
    cliente_id: formData.get("cliente_id"),
    articulo_id: formData.get("articulo_id"),
    plan_id: formData.get("plan_id"),
    precio_venta: formData.get("precio_venta"),
    cuota_inicial: formData.get("cuota_inicial"),
    numero_cuotas: formData.get("numero_cuotas"),
    metodo_pago_inicial: formData.get("metodo_pago_inicial"),
    fecha_inicio: formData.get("fecha_inicio"),
    descuento: formData.get("descuento"),
    impuestos: formData.get("impuestos"),
    aceptacion: formData.get("aceptacion"),
    observaciones: formData.get("observaciones"),
    idempotency_key: formData.get("idempotency_key"),
  });

  if (!parsed.success) {
    return {
      status: "error",
      message: "Revisa el financiamiento.",
      fields: fieldErrors(parsed.error),
    };
  }

  const data = parsed.data;
  const supabase = await createClient();
  const { data: financiamientoId, error } = await supabase.rpc(
    "fn_registrar_financiamiento",
    {
      p_cliente_id: data.cliente_id,
      p_articulo_id: data.articulo_id,
      p_precio_venta: data.precio_venta,
      p_cuota_inicial: data.cuota_inicial,
      p_plan_id: data.plan_id,
      p_numero_cuotas: data.numero_cuotas,
      p_metodo_pago_inicial: data.metodo_pago_inicial,
      p_fecha_inicio: data.fecha_inicio,
      p_descuento: data.descuento,
      p_impuestos: data.impuestos,
      p_aceptacion: data.aceptacion,
      p_observaciones: data.observaciones,
      p_idempotency_key: data.idempotency_key,
    },
  );

  if (error || !financiamientoId) {
    return {
      status: "error",
      message: error
        ? mensajeRpc(error)
        : "No se pudo registrar el financiamiento.",
    };
  }

  revalidatePath("/financiamientos");
  revalidatePath("/inventario");
  revalidatePath("/ventas");
  revalidatePath("/caja");
  revalidatePath("/auditoria");
  redirect(`/financiamientos/${financiamientoId}`);
}

export async function registrarPagoFinanciamientoAction(
  _previous: ActionState,
  formData: FormData,
): Promise<ActionState> {
  await requireFinanciamientosAccess();
  const parsed = pagoFinanciamientoSchema.safeParse({
    financiamiento_id: formData.get("financiamiento_id"),
    monto: formData.get("monto"),
    metodo_pago: formData.get("metodo_pago"),
    referencia: formData.get("referencia"),
    fecha_efectiva: formData.get("fecha_efectiva"),
    idempotency_key: formData.get("idempotency_key"),
  });

  if (!parsed.success) {
    return {
      status: "error",
      message: "Revisa el pago.",
      fields: fieldErrors(parsed.error),
    };
  }

  const data = parsed.data;
  const supabase = await createClient();
  const { error } = await supabase.rpc("fn_registrar_pago_financiamiento", {
    p_fin_id: data.financiamiento_id,
    p_monto: data.monto,
    p_metodo_pago: data.metodo_pago,
    p_referencia: data.referencia,
    p_fecha: data.fecha_efectiva,
    p_idempotency_key: data.idempotency_key,
  });

  if (error) return { status: "error", message: mensajeRpc(error) };

  revalidatePath(`/financiamientos/${data.financiamiento_id}`);
  revalidatePath("/financiamientos");
  revalidatePath("/caja");
  revalidatePath("/auditoria");
  return { status: "success", message: "Pago registrado." };
}

export async function pagarLiquidacionFinanciamientoAction(
  _previous: ActionState,
  formData: FormData,
): Promise<ActionState> {
  await requireFinanciamientosAccess();
  const parsed = liquidacionFinanciamientoSchema.safeParse({
    financiamiento_id: formData.get("financiamiento_id"),
    metodo_pago: formData.get("metodo_pago"),
    referencia: formData.get("referencia"),
    fecha_efectiva: formData.get("fecha_efectiva"),
    condonar_penalidad: formData.get("condonar_penalidad"),
    motivo_condonacion: formData.get("motivo_condonacion"),
    idempotency_key: formData.get("idempotency_key"),
  });

  if (!parsed.success) {
    return {
      status: "error",
      message: "Revisa la liquidación.",
      fields: fieldErrors(parsed.error),
    };
  }

  const data = parsed.data;
  const supabase = await createClient();
  const { error } = await supabase.rpc("fn_pagar_liquidacion_financiamiento", {
    p_fin_id: data.financiamiento_id,
    p_metodo_pago: data.metodo_pago,
    p_referencia: data.referencia,
    p_fecha: data.fecha_efectiva,
    p_condonar_penalidad: data.condonar_penalidad,
    p_motivo_condonacion: data.motivo_condonacion,
    p_idempotency_key: data.idempotency_key,
  });

  if (error) return { status: "error", message: mensajeRpc(error) };

  revalidatePath(`/financiamientos/${data.financiamiento_id}`);
  revalidatePath("/financiamientos");
  revalidatePath("/inventario");
  revalidatePath("/ventas");
  revalidatePath("/caja");
  revalidatePath("/auditoria");
  return { status: "success", message: "Financiamiento liquidado." };
}

export async function registrarEntregaFinanciamientoAction(
  _previous: ActionState,
  formData: FormData,
): Promise<ActionState> {
  await requireFinanciamientosAccess();
  const parsed = entregaFinanciamientoSchema.safeParse({
    venta_id: formData.get("venta_id"),
    receptor_nombre: formData.get("receptor_nombre"),
    receptor_documento: formData.get("receptor_documento"),
    receptor_telefono: formData.get("receptor_telefono"),
    observaciones: formData.get("observaciones"),
  });

  if (!parsed.success) {
    return {
      status: "error",
      message: "Revisa los datos del receptor.",
      fields: fieldErrors(parsed.error),
    };
  }

  const data = parsed.data;
  const supabase = await createClient();
  const { error } = await supabase.rpc("fn_registrar_entrega", {
    p_venta_id: data.venta_id,
    p_receptor_nombre: data.receptor_nombre,
    p_receptor_documento: data.receptor_documento,
    p_receptor_telefono: data.receptor_telefono,
    p_observaciones: data.observaciones,
  });

  if (error) return { status: "error", message: mensajeRpc(error) };

  const financiamientoId = formData.get("financiamiento_id");

  if (typeof financiamientoId === "string" && financiamientoId) {
    revalidatePath(`/financiamientos/${financiamientoId}`);
  }

  revalidatePath("/financiamientos");
  revalidatePath("/ventas");
  revalidatePath("/inventario");
  revalidatePath("/auditoria");
  return { status: "success", message: "Entrega registrada." };
}

export async function anularFinanciamientoAction(
  _previous: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const ctx = await requireProfile();

  if (ctx.app.rol !== "administrador") {
    return {
      status: "error",
      message: "Solo el administrador anula financiamientos.",
    };
  }

  const parsed = anularFinanciamientoSchema.safeParse({
    financiamiento_id: formData.get("financiamiento_id"),
    motivo: formData.get("motivo"),
  });

  if (!parsed.success) {
    return { status: "error", message: "Indica el motivo." };
  }

  const supabase = await createClient();
  const { error } = await supabase.rpc("fn_anular_financiamiento", {
    p_fin_id: parsed.data.financiamiento_id,
    p_motivo: parsed.data.motivo,
  });

  if (error) return { status: "error", message: mensajeRpc(error) };

  revalidatePath(`/financiamientos/${parsed.data.financiamiento_id}`);
  revalidatePath("/financiamientos");
  revalidatePath("/inventario");
  revalidatePath("/ventas");
  revalidatePath("/caja");
  revalidatePath("/auditoria");
  return { status: "success", message: "Financiamiento anulado." };
}
