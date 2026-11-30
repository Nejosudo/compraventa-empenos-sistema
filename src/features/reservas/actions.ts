"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireProfile } from "@/lib/auth/guards";
import type { ActionState } from "@/lib/action-state";
import { createClient } from "@/lib/supabase/server";
import { fieldErrors } from "@/lib/validation";
import {
  cancelarReservaSchema,
  convertirReservaSchema,
  extenderReservaSchema,
  reservaSchema,
  verificarPagoReservaSchema,
} from "./schemas";

function mensajeRpc(error: { code?: string; message?: string }): string {
  if (error.code === "42501") return "No tienes permiso para esta acción.";
  if (error.code === "23505") return "Ya existe una reserva activa para ese artículo.";
  if (error.code === "22023" || error.code === "23514") {
    return error.message?.replace(/^AUTH_\d+:\s*/, "") ?? "Datos inválidos.";
  }
  return "No se pudo completar la operación. Intenta de nuevo.";
}

async function requireReservasAccess() {
  const ctx = await requireProfile();

  if (ctx.app.rol !== "administrador" && ctx.app.rol !== "colaborador") {
    redirect("/dashboard");
  }

  return ctx;
}

export async function createReservaAction(
  _previous: ActionState,
  formData: FormData,
): Promise<ActionState> {
  await requireReservasAccess();
  const parsed = reservaSchema.safeParse({
    articulo_id: formData.get("articulo_id"),
    cliente_id: formData.get("cliente_id"),
    monto_abono: formData.get("monto_abono"),
    fecha_limite: formData.get("fecha_limite"),
    metodo_pago: formData.get("metodo_pago"),
    condiciones: formData.get("condiciones"),
    idempotency_key: formData.get("idempotency_key"),
  });

  if (!parsed.success) {
    return {
      status: "error",
      message: "Revisa la reserva.",
      fields: fieldErrors(parsed.error),
    };
  }

  const supabase = await createClient();
  const { data: id, error } = await supabase.rpc("fn_crear_reserva", {
    p_articulo_id: parsed.data.articulo_id,
    p_cliente_id: parsed.data.cliente_id,
    p_monto_abono: parsed.data.monto_abono,
    p_fecha_limite: parsed.data.fecha_limite,
    p_metodo_pago: parsed.data.metodo_pago,
    p_condiciones: parsed.data.condiciones,
    p_idempotency_key: parsed.data.idempotency_key,
  });

  if (error || !id) {
    return {
      status: "error",
      message: error ? mensajeRpc(error) : "No se pudo crear la reserva.",
    };
  }

  revalidatePath("/reservas");
  revalidatePath("/inventario");
  revalidatePath("/caja");
  revalidatePath("/auditoria");
  redirect(`/reservas/${id}`);
}

export async function cancelarReservaAction(
  _previous: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const ctx = await requireProfile();

  if (ctx.app.rol !== "administrador") {
    return { status: "error", message: "Solo el administrador cancela reservas." };
  }

  const parsed = cancelarReservaSchema.safeParse({
    reserva_id: formData.get("reserva_id"),
    motivo: formData.get("motivo"),
  });

  if (!parsed.success) {
    return { status: "error", message: "Indica el motivo." };
  }

  const supabase = await createClient();
  const { error } = await supabase.rpc("fn_cancelar_reserva", {
    p_reserva_id: parsed.data.reserva_id,
    p_motivo: parsed.data.motivo,
  });

  if (error) return { status: "error", message: mensajeRpc(error) };

  revalidatePath(`/reservas/${parsed.data.reserva_id}`);
  revalidatePath("/reservas");
  revalidatePath("/inventario");
  revalidatePath("/caja");
  revalidatePath("/auditoria");
  return { status: "success", message: "Reserva cancelada." };
}

export async function extenderReservaAction(
  _previous: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const ctx = await requireProfile();

  if (ctx.app.rol !== "administrador") {
    return { status: "error", message: "Solo el administrador prorroga reservas." };
  }

  const parsed = extenderReservaSchema.safeParse({
    reserva_id: formData.get("reserva_id"),
    nueva_fecha: formData.get("nueva_fecha"),
    motivo: formData.get("motivo"),
  });

  if (!parsed.success) {
    return { status: "error", message: "Revisa la prórroga." };
  }

  const supabase = await createClient();
  const { error } = await supabase.rpc("fn_extender_reserva", {
    p_reserva_id: parsed.data.reserva_id,
    p_nueva_fecha: parsed.data.nueva_fecha,
    p_motivo: parsed.data.motivo,
  });

  if (error) return { status: "error", message: mensajeRpc(error) };

  revalidatePath(`/reservas/${parsed.data.reserva_id}`);
  revalidatePath("/reservas");
  revalidatePath("/auditoria");
  return { status: "success", message: "Reserva prorrogada." };
}

export async function convertirReservaAction(
  _previous: ActionState,
  formData: FormData,
): Promise<ActionState> {
  await requireReservasAccess();
  const parsed = convertirReservaSchema.safeParse({
    reserva_id: formData.get("reserva_id"),
    pagos: formData.get("pagos"),
    observaciones: formData.get("observaciones"),
    idempotency_key: formData.get("idempotency_key"),
    autorizacion_motivo: formData.get("autorizacion_motivo"),
  });

  if (!parsed.success) {
    return {
      status: "error",
      message: "Revisa los pagos de la conversión.",
      fields: fieldErrors(parsed.error),
    };
  }

  const supabase = await createClient();
  const { data: ventaId, error } = await supabase.rpc(
    "fn_convertir_reserva_venta",
    {
      p_reserva_id: parsed.data.reserva_id,
      p_pagos: parsed.data.pagos,
      p_observaciones: parsed.data.observaciones,
      p_idempotency_key: parsed.data.idempotency_key,
      p_autorizacion_motivo: parsed.data.autorizacion_motivo,
    },
  );

  if (error || !ventaId) {
    return {
      status: "error",
      message: error ? mensajeRpc(error) : "No se pudo convertir la reserva.",
    };
  }

  revalidatePath("/reservas");
  revalidatePath(`/reservas/${parsed.data.reserva_id}`);
  revalidatePath("/ventas");
  revalidatePath("/inventario");
  revalidatePath("/caja");
  revalidatePath("/auditoria");
  redirect(`/ventas/${ventaId}`);
}

export async function verificarPagoReservaAction(
  _previous: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const ctx = await requireProfile();

  if (ctx.app.rol !== "administrador") {
    return { status: "error", message: "Solo el administrador verifica pagos." };
  }

  const parsed = verificarPagoReservaSchema.safeParse({
    reserva_id: formData.get("reserva_id"),
    estado: formData.get("estado"),
    nota: formData.get("nota"),
  });

  if (!parsed.success) {
    return { status: "error", message: "Revisa la verificación." };
  }

  const supabase = await createClient();
  const { error } = await supabase.rpc("fn_verificar_pago_reserva", {
    p_reserva_id: parsed.data.reserva_id,
    p_estado: parsed.data.estado,
    p_nota: parsed.data.nota,
  });

  if (error) return { status: "error", message: mensajeRpc(error) };

  revalidatePath(`/reservas/${parsed.data.reserva_id}`);
  revalidatePath("/reservas");
  revalidatePath("/caja");
  revalidatePath("/auditoria");
  return { status: "success", message: "Pago verificado." };
}
