"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireProfile } from "@/lib/auth/guards";
import type { ActionState } from "@/lib/action-state";
import { createClient } from "@/lib/supabase/server";
import { fieldErrors } from "@/lib/validation";
import {
  actualizarPlanEmpenoSchema,
  adjudicacionEmpenoSchema,
  anularEmpenoSchema,
  anularPagoEmpenoSchema,
  empenoSchema,
  pagoEmpenoSchema,
  pagoRecuperacionSchema,
  planEmpenoSchema,
  recuperacionEmpenoSchema,
  renovacionEmpenoSchema,
  rescateEmpenoSchema,
} from "./schemas";

function mensajeRpc(error: { code?: string; message?: string }): string {
  if (error.code === "42501") return "No tienes permiso para esta acción.";
  if (error.code === "23505") return "Ya existe un registro con esos datos.";
  if (error.code === "22023" || error.code === "23514") {
    return error.message?.replace(/^AUTH_\d+:\s*/, "") ?? "Datos inválidos.";
  }
  return "No se pudo completar la operación. Intenta de nuevo.";
}

async function requireEmpenosAccess() {
  const ctx = await requireProfile();

  if (ctx.app.rol !== "administrador" && ctx.app.rol !== "colaborador") {
    redirect("/dashboard");
  }

  return ctx;
}

export async function createPlanEmpenoAction(
  _previous: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const ctx = await requireProfile();

  if (ctx.app.rol !== "administrador") {
    return { status: "error", message: "Solo el administrador crea planes." };
  }

  const parsed = planEmpenoSchema.safeParse({
    nombre: formData.get("nombre"),
    tasa_interes_mensual: formData.get("tasa_interes_mensual"),
    plazo_default_dias: formData.get("plazo_default_dias"),
    dias_gracia: formData.get("dias_gracia"),
    tasa_mora_mensual: formData.get("tasa_mora_mensual"),
    cargo_admin: formData.get("cargo_admin"),
    redondeo: formData.get("redondeo"),
    porcentaje_max_avaluo: formData.get("porcentaje_max_avaluo"),
  });

  if (!parsed.success) {
    return {
      status: "error",
      message: "Revisa el plan.",
      fields: fieldErrors(parsed.error),
    };
  }

  const supabase = await createClient();
  const { error } = await supabase.rpc("fn_crear_plan_empeno", {
    p_nombre: parsed.data.nombre,
    p_tasa_interes_mensual: parsed.data.tasa_interes_mensual,
    p_plazo_default_dias: parsed.data.plazo_default_dias,
    p_dias_gracia: parsed.data.dias_gracia,
    p_tasa_mora_mensual: parsed.data.tasa_mora_mensual,
    p_cargo_admin: parsed.data.cargo_admin,
    p_redondeo: parsed.data.redondeo,
    p_porcentaje_max_avaluo: parsed.data.porcentaje_max_avaluo,
  });

  if (error) return { status: "error", message: mensajeRpc(error) };

  revalidatePath("/empenos/planes");
  revalidatePath("/empenos/nuevo");
  revalidatePath("/auditoria");
  return { status: "success", message: "Plan creado." };
}

export async function updatePlanEmpenoAction(
  _previous: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const ctx = await requireProfile();

  if (ctx.app.rol !== "administrador") {
    return { status: "error", message: "Solo el administrador edita planes." };
  }

  const parsed = actualizarPlanEmpenoSchema.safeParse({
    plan_id: formData.get("plan_id"),
    nombre: formData.get("nombre"),
    tasa_interes_mensual: formData.get("tasa_interes_mensual"),
    plazo_default_dias: formData.get("plazo_default_dias"),
    dias_gracia: formData.get("dias_gracia"),
    tasa_mora_mensual: formData.get("tasa_mora_mensual"),
    cargo_admin: formData.get("cargo_admin"),
    redondeo: formData.get("redondeo"),
    porcentaje_max_avaluo: formData.get("porcentaje_max_avaluo"),
  });

  if (!parsed.success) {
    return {
      status: "error",
      message: "Revisa el plan.",
      fields: fieldErrors(parsed.error),
    };
  }

  const supabase = await createClient();
  const { error } = await supabase.rpc("fn_actualizar_plan_empeno", {
    p_plan_id: parsed.data.plan_id,
    p_nombre: parsed.data.nombre,
    p_tasa_interes_mensual: parsed.data.tasa_interes_mensual,
    p_plazo_default_dias: parsed.data.plazo_default_dias,
    p_dias_gracia: parsed.data.dias_gracia,
    p_tasa_mora_mensual: parsed.data.tasa_mora_mensual,
    p_cargo_admin: parsed.data.cargo_admin,
    p_redondeo: parsed.data.redondeo,
    p_porcentaje_max_avaluo: parsed.data.porcentaje_max_avaluo,
  });

  if (error) return { status: "error", message: mensajeRpc(error) };

  revalidatePath("/empenos/planes");
  revalidatePath("/empenos/nuevo");
  revalidatePath("/auditoria");
  return { status: "success", message: "Nueva versión del plan creada." };
}

export async function createEmpenoAction(
  _previous: ActionState,
  formData: FormData,
): Promise<ActionState> {
  await requireEmpenosAccess();
  const parsed = empenoSchema.safeParse({
    cliente_id: formData.get("cliente_id"),
    plan_id: formData.get("plan_id"),
    monto_prestado: formData.get("monto_prestado"),
    valor_avaluo: formData.get("valor_avaluo"),
    plazo_dias: formData.get("plazo_dias"),
    fecha_inicio: formData.get("fecha_inicio"),
    metodo_pago: formData.get("metodo_pago"),
    aceptacion: formData.get("aceptacion"),
    observaciones_empeno: formData.get("observaciones_empeno"),
    idempotency_key: formData.get("idempotency_key"),
    categoria_id: formData.get("categoria_id"),
    descripcion: formData.get("descripcion"),
    marca: formData.get("marca"),
    modelo: formData.get("modelo"),
    linea: formData.get("linea"),
    anio: formData.get("anio"),
    color: formData.get("color"),
    serial: formData.get("serial"),
    placa: formData.get("placa"),
    condicion: formData.get("condicion"),
    ubicacion: formData.get("ubicacion"),
    fecha_ingreso: formData.get("fecha_inicio"),
    observaciones: formData.get("observaciones_articulo"),
    vehiculo_tipo: formData.get("vehiculo_tipo"),
    vehiculo_motor: formData.get("vehiculo_motor"),
    vehiculo_chasis: formData.get("vehiculo_chasis"),
    vehiculo_cilindraje: formData.get("vehiculo_cilindraje"),
    vehiculo_soat: formData.get("vehiculo_soat"),
    vehiculo_tecnomecanica: formData.get("vehiculo_tecnomecanica"),
    vehiculo_propietario: formData.get("vehiculo_propietario"),
    vehiculo_documento: formData.get("vehiculo_documento"),
    vehiculo_prenda: formData.get("vehiculo_prenda"),
    vehiculo_limitaciones: formData.get("vehiculo_limitaciones"),
  });

  if (!parsed.success) {
    return {
      status: "error",
      message: "Revisa el empeño.",
      fields: fieldErrors(parsed.error),
    };
  }

  const data = parsed.data;
  const tieneVehiculo =
    Boolean(data.vehiculo_tipo) ||
    Boolean(data.vehiculo_motor) ||
    Boolean(data.vehiculo_chasis) ||
    Boolean(data.vehiculo_soat) ||
    Boolean(data.vehiculo_tecnomecanica) ||
    Boolean(data.vehiculo_propietario) ||
    Boolean(data.placa);

  const articulo = {
    categoria_id: data.categoria_id,
    descripcion: data.descripcion,
    marca: data.marca,
    modelo: data.modelo,
    linea: data.linea,
    anio: data.anio,
    color: data.color,
    serial: data.serial,
    placa: data.placa,
    condicion: data.condicion,
    ubicacion: data.ubicacion,
    observaciones: data.observaciones,
    vehiculo: tieneVehiculo
      ? {
          tipo: data.vehiculo_tipo ?? "carro",
          placa: data.placa,
          motor: data.vehiculo_motor,
          chasis: data.vehiculo_chasis,
          cilindraje: data.vehiculo_cilindraje,
          soat_vencimiento: data.vehiculo_soat,
          tecnomecanica_vencimiento: data.vehiculo_tecnomecanica,
          propietario_registral: data.vehiculo_propietario,
          documento_propietario: data.vehiculo_documento,
          prenda: data.vehiculo_prenda,
          limitaciones: data.vehiculo_limitaciones,
        }
      : undefined,
  };

  const supabase = await createClient();
  const { data: empenoId, error } = await supabase.rpc("fn_registrar_empeno", {
    p_cliente_id: data.cliente_id,
    p_monto_prestado: data.monto_prestado,
    p_plan_id: data.plan_id,
    p_articulo: articulo,
    p_valor_avaluo: data.valor_avaluo,
    p_metodo_pago: data.metodo_pago,
    p_plazo_dias: data.plazo_dias,
    p_fecha_inicio: data.fecha_inicio,
    p_aceptacion: data.aceptacion,
    p_observaciones: data.observaciones_empeno,
    p_idempotency_key: data.idempotency_key,
  });

  if (error || !empenoId) {
    return {
      status: "error",
      message: error ? mensajeRpc(error) : "No se pudo registrar el empeño.",
    };
  }

  revalidatePath("/empenos");
  revalidatePath("/inventario");
  revalidatePath("/caja");
  revalidatePath("/auditoria");
  redirect(`/empenos/${empenoId}`);
}

export async function registrarPagoEmpenoAction(
  _previous: ActionState,
  formData: FormData,
): Promise<ActionState> {
  await requireEmpenosAccess();
  const parsed = pagoEmpenoSchema.safeParse({
    empeno_id: formData.get("empeno_id"),
    monto: formData.get("monto"),
    metodo_pago: formData.get("metodo_pago"),
    fecha_efectiva: formData.get("fecha_efectiva"),
    referencia: formData.get("referencia"),
    notas: formData.get("notas"),
    idempotency_key: formData.get("idempotency_key"),
  });

  if (!parsed.success) {
    return {
      status: "error",
      message: "Revisa el pago.",
      fields: fieldErrors(parsed.error),
    };
  }

  const supabase = await createClient();
  const { error } = await supabase.rpc("fn_registrar_pago_empeno", {
    p_empeno_id: parsed.data.empeno_id,
    p_monto: parsed.data.monto,
    p_metodo_pago: parsed.data.metodo_pago,
    p_fecha_efectiva: parsed.data.fecha_efectiva,
    p_referencia: parsed.data.referencia,
    p_notas: parsed.data.notas,
    p_idempotency_key: parsed.data.idempotency_key,
  });

  if (error) return { status: "error", message: mensajeRpc(error) };

  revalidatePath(`/empenos/${parsed.data.empeno_id}`);
  revalidatePath("/empenos");
  revalidatePath("/caja");
  revalidatePath("/auditoria");
  return { status: "success", message: "Pago registrado." };
}

export async function renovarEmpenoAction(
  _previous: ActionState,
  formData: FormData,
): Promise<ActionState> {
  await requireEmpenosAccess();
  const parsed = renovacionEmpenoSchema.safeParse({
    empeno_id: formData.get("empeno_id"),
    nuevo_plazo: formData.get("nuevo_plazo"),
    metodo_pago: formData.get("metodo_pago"),
    fecha_efectiva: formData.get("fecha_efectiva"),
    referencia: formData.get("referencia"),
    idempotency_key: formData.get("idempotency_key"),
  });

  if (!parsed.success) {
    return {
      status: "error",
      message: "Revisa la renovación.",
      fields: fieldErrors(parsed.error),
    };
  }

  const supabase = await createClient();
  const { error } = await supabase.rpc("fn_renovar_empeno", {
    p_empeno_id: parsed.data.empeno_id,
    p_nuevo_plazo_dias: parsed.data.nuevo_plazo,
    p_metodo_pago: parsed.data.metodo_pago,
    p_fecha_efectiva: parsed.data.fecha_efectiva,
    p_referencia: parsed.data.referencia,
    p_idempotency_key: parsed.data.idempotency_key,
  });

  if (error) return { status: "error", message: mensajeRpc(error) };

  revalidatePath(`/empenos/${parsed.data.empeno_id}`);
  revalidatePath("/empenos");
  revalidatePath("/caja");
  revalidatePath("/auditoria");
  return { status: "success", message: "Empeño renovado." };
}

export async function rescatarEmpenoAction(
  _previous: ActionState,
  formData: FormData,
): Promise<ActionState> {
  await requireEmpenosAccess();
  const parsed = rescateEmpenoSchema.safeParse({
    empeno_id: formData.get("empeno_id"),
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

  const supabase = await createClient();
  const { error } = await supabase.rpc("fn_rescatar_empeno", {
    p_empeno_id: parsed.data.empeno_id,
    p_receptor_nombre: parsed.data.receptor_nombre,
    p_receptor_documento: parsed.data.receptor_documento,
    p_receptor_telefono: parsed.data.receptor_telefono,
    p_observaciones: parsed.data.observaciones,
  });

  if (error) return { status: "error", message: mensajeRpc(error) };

  revalidatePath(`/empenos/${parsed.data.empeno_id}`);
  revalidatePath("/empenos");
  revalidatePath("/inventario");
  revalidatePath("/auditoria");
  return { status: "success", message: "Artículo rescatado." };
}

export async function pasarRecuperacionAction(
  _previous: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const ctx = await requireProfile();

  if (ctx.app.rol !== "administrador") {
    return { status: "error", message: "Solo el administrador gestiona recuperación." };
  }

  const parsed = recuperacionEmpenoSchema.safeParse({
    empeno_id: formData.get("empeno_id"),
    monto_extra: formData.get("monto_extra"),
    fecha_limite: formData.get("fecha_limite"),
    motivo: formData.get("motivo"),
  });

  if (!parsed.success) {
    return {
      status: "error",
      message: "Revisa la recuperación.",
      fields: fieldErrors(parsed.error),
    };
  }

  const supabase = await createClient();
  const { error } = await supabase.rpc("fn_pasar_a_recuperacion", {
    p_empeno_id: parsed.data.empeno_id,
    p_monto_extra: parsed.data.monto_extra,
    p_fecha_limite: parsed.data.fecha_limite,
    p_motivo: parsed.data.motivo,
  });

  if (error) return { status: "error", message: mensajeRpc(error) };

  revalidatePath(`/empenos/${parsed.data.empeno_id}`);
  revalidatePath("/empenos");
  revalidatePath("/auditoria");
  return { status: "success", message: "Empeño en recuperación." };
}

export async function pagarRecuperacionAction(
  _previous: ActionState,
  formData: FormData,
): Promise<ActionState> {
  await requireEmpenosAccess();
  const parsed = pagoRecuperacionSchema.safeParse({
    empeno_id: formData.get("empeno_id"),
    metodo_pago: formData.get("metodo_pago"),
    fecha_efectiva: formData.get("fecha_efectiva"),
    referencia: formData.get("referencia"),
    receptor_nombre: formData.get("receptor_nombre"),
    receptor_documento: formData.get("receptor_documento"),
    receptor_telefono: formData.get("receptor_telefono"),
    observaciones: formData.get("observaciones"),
    idempotency_key: formData.get("idempotency_key"),
  });

  if (!parsed.success) {
    return {
      status: "error",
      message: "Revisa el pago de recuperación.",
      fields: fieldErrors(parsed.error),
    };
  }

  const supabase = await createClient();
  const { error } = await supabase.rpc("fn_pagar_recuperacion", {
    p_empeno_id: parsed.data.empeno_id,
    p_metodo_pago: parsed.data.metodo_pago,
    p_fecha_efectiva: parsed.data.fecha_efectiva,
    p_referencia: parsed.data.referencia,
    p_receptor_nombre: parsed.data.receptor_nombre,
    p_receptor_documento: parsed.data.receptor_documento,
    p_receptor_telefono: parsed.data.receptor_telefono,
    p_observaciones: parsed.data.observaciones,
    p_idempotency_key: parsed.data.idempotency_key,
  });

  if (error) return { status: "error", message: mensajeRpc(error) };

  revalidatePath(`/empenos/${parsed.data.empeno_id}`);
  revalidatePath("/empenos");
  revalidatePath("/caja");
  revalidatePath("/auditoria");
  return { status: "success", message: "Recuperación pagada." };
}

export async function adjudicarEmpenoAction(
  _previous: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const ctx = await requireProfile();

  if (ctx.app.rol !== "administrador") {
    return { status: "error", message: "Solo el administrador adjudica." };
  }

  const parsed = adjudicacionEmpenoSchema.safeParse({
    empeno_id: formData.get("empeno_id"),
    valor_adjudicacion: formData.get("valor_adjudicacion"),
    precio_venta: formData.get("precio_venta"),
    observaciones: formData.get("observaciones"),
  });

  if (!parsed.success) {
    return {
      status: "error",
      message: "Revisa la adjudicación.",
      fields: fieldErrors(parsed.error),
    };
  }

  const supabase = await createClient();
  const { error } = await supabase.rpc("fn_adjudicar_empeno", {
    p_empeno_id: parsed.data.empeno_id,
    p_valor_adjudicacion: parsed.data.valor_adjudicacion,
    p_precio_venta: parsed.data.precio_venta,
    p_observaciones: parsed.data.observaciones,
  });

  if (error) return { status: "error", message: mensajeRpc(error) };

  revalidatePath(`/empenos/${parsed.data.empeno_id}`);
  revalidatePath("/empenos");
  revalidatePath("/inventario");
  revalidatePath("/auditoria");
  return { status: "success", message: "Garantía adjudicada." };
}

export async function anularPagoEmpenoAction(
  _previous: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const ctx = await requireProfile();

  if (ctx.app.rol !== "administrador") {
    return { status: "error", message: "Solo el administrador anula pagos." };
  }

  const parsed = anularPagoEmpenoSchema.safeParse({
    pago_id: formData.get("pago_id"),
    motivo: formData.get("motivo"),
  });

  if (!parsed.success) {
    return { status: "error", message: "Indica el motivo." };
  }

  const supabase = await createClient();
  const { data: pago } = await supabase
    .from("empeno_pagos")
    .select("empeno_id")
    .eq("id", parsed.data.pago_id)
    .maybeSingle();

  const { error } = await supabase.rpc("fn_anular_pago_empeno", {
    p_pago_id: parsed.data.pago_id,
    p_motivo: parsed.data.motivo,
  });

  if (error) return { status: "error", message: mensajeRpc(error) };

  if (pago?.empeno_id) {
    revalidatePath(`/empenos/${pago.empeno_id}`);
  }
  revalidatePath("/empenos");
  revalidatePath("/caja");
  revalidatePath("/auditoria");
  return { status: "success", message: "Pago anulado." };
}

export async function anularEmpenoAction(
  _previous: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const ctx = await requireProfile();

  if (ctx.app.rol !== "administrador") {
    return { status: "error", message: "Solo el administrador anula empeños." };
  }

  const parsed = anularEmpenoSchema.safeParse({
    empeno_id: formData.get("empeno_id"),
    motivo: formData.get("motivo"),
  });

  if (!parsed.success) {
    return { status: "error", message: "Indica el motivo." };
  }

  const supabase = await createClient();
  const { error } = await supabase.rpc("fn_anular_empeno", {
    p_empeno_id: parsed.data.empeno_id,
    p_motivo: parsed.data.motivo,
  });

  if (error) return { status: "error", message: mensajeRpc(error) };

  revalidatePath(`/empenos/${parsed.data.empeno_id}`);
  revalidatePath("/empenos");
  revalidatePath("/caja");
  revalidatePath("/inventario");
  revalidatePath("/auditoria");
  return { status: "success", message: "Empeño anulado." };
}
