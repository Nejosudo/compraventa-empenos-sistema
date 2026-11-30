"use server";

import { revalidatePath } from "next/cache";
import { requireProfile } from "@/lib/auth/guards";
import type { ActionState } from "@/lib/action-state";
import { createClient } from "@/lib/supabase/server";
import { fieldErrors } from "@/lib/validation";
import {
  actualizarTrabajadorSchema,
  anularPagoNominaSchema,
  pagoNominaSchema,
  trabajadorSchema,
} from "./schemas";

function mensajeRpc(error: { code?: string; message?: string }): string {
  if (error.code === "42501") return "No tienes permiso para esta acción.";
  if (error.code === "23505") return "Ya existe un registro con esos datos.";
  if (error.code === "22023" || error.code === "23514") {
    return error.message?.replace(/^AUTH_\d+:\s*/, "") ?? "Datos inválidos.";
  }
  return "No se pudo completar la operación. Intenta de nuevo.";
}

async function requireNominaAccess() {
  const ctx = await requireProfile();

  if (ctx.app.rol !== "administrador") {
    return null;
  }

  return ctx;
}

export async function createTrabajadorAction(
  _previous: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const ctx = await requireNominaAccess();

  if (!ctx) {
    return { status: "error", message: "Solo el administrador gestiona nómina." };
  }

  const parsed = trabajadorSchema.safeParse({
    nombre: formData.get("nombre"),
    documento: formData.get("documento"),
    cargo: formData.get("cargo"),
    salario_base: formData.get("salario_base"),
  });

  if (!parsed.success) {
    return {
      status: "error",
      message: "Revisa el trabajador.",
      fields: fieldErrors(parsed.error),
    };
  }

  const supabase = await createClient();
  const { error } = await supabase.rpc("fn_crear_trabajador", {
    p_nombre: parsed.data.nombre,
    p_documento: parsed.data.documento,
    p_cargo: parsed.data.cargo,
    p_salario_base: parsed.data.salario_base,
  });

  if (error) return { status: "error", message: mensajeRpc(error) };

  revalidatePath("/nomina/trabajadores");
  revalidatePath("/nomina");
  revalidatePath("/auditoria");
  return { status: "success", message: "Trabajador creado." };
}

export async function updateTrabajadorAction(
  _previous: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const ctx = await requireNominaAccess();

  if (!ctx) {
    return { status: "error", message: "Solo el administrador gestiona nómina." };
  }

  const parsed = actualizarTrabajadorSchema.safeParse({
    trabajador_id: formData.get("trabajador_id"),
    nombre: formData.get("nombre"),
    documento: formData.get("documento"),
    cargo: formData.get("cargo"),
    salario_base: formData.get("salario_base"),
    activo: formData.get("activo"),
  });

  if (!parsed.success) {
    return {
      status: "error",
      message: "Revisa el trabajador.",
      fields: fieldErrors(parsed.error),
    };
  }

  const supabase = await createClient();
  const { error } = await supabase.rpc("fn_actualizar_trabajador", {
    p_trabajador_id: parsed.data.trabajador_id,
    p_nombre: parsed.data.nombre,
    p_documento: parsed.data.documento,
    p_cargo: parsed.data.cargo,
    p_salario_base: parsed.data.salario_base,
    p_activo: parsed.data.activo,
  });

  if (error) return { status: "error", message: mensajeRpc(error) };

  revalidatePath("/nomina/trabajadores");
  revalidatePath("/nomina");
  revalidatePath("/auditoria");
  return { status: "success", message: "Trabajador actualizado." };
}

export async function registrarPagoNominaAction(
  _previous: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const ctx = await requireNominaAccess();

  if (!ctx) {
    return { status: "error", message: "Solo el administrador gestiona nómina." };
  }

  const parsed = pagoNominaSchema.safeParse({
    trabajador_id: formData.get("trabajador_id"),
    periodo_inicio: formData.get("periodo_inicio"),
    periodo_fin: formData.get("periodo_fin"),
    fecha_efectiva: formData.get("fecha_efectiva"),
    metodo_pago: formData.get("metodo_pago"),
    conceptos: formData.get("conceptos"),
    idempotency_key: formData.get("idempotency_key"),
  });

  if (!parsed.success) {
    return {
      status: "error",
      message: "Revisa el pago de nómina.",
      fields: fieldErrors(parsed.error),
    };
  }

  const supabase = await createClient();
  const { error } = await supabase.rpc("fn_registrar_pago_nomina", {
    p_trabajador_id: parsed.data.trabajador_id,
    p_periodo_inicio: parsed.data.periodo_inicio,
    p_periodo_fin: parsed.data.periodo_fin,
    p_metodo_pago: parsed.data.metodo_pago,
    p_conceptos: parsed.data.conceptos,
    p_fecha_efectiva: parsed.data.fecha_efectiva,
    p_idempotency_key: parsed.data.idempotency_key,
  });

  if (error) return { status: "error", message: mensajeRpc(error) };

  revalidatePath("/nomina");
  revalidatePath("/caja");
  revalidatePath("/reportes");
  revalidatePath("/auditoria");
  return { status: "success", message: "Pago de nómina registrado." };
}

export async function anularPagoNominaAction(
  _previous: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const ctx = await requireNominaAccess();

  if (!ctx) {
    return { status: "error", message: "Solo el administrador gestiona nómina." };
  }

  const parsed = anularPagoNominaSchema.safeParse({
    pago_id: formData.get("pago_id"),
    motivo: formData.get("motivo"),
  });

  if (!parsed.success) {
    return { status: "error", message: "Indica el motivo de anulación." };
  }

  const supabase = await createClient();
  const { error } = await supabase.rpc("fn_anular_pago_nomina", {
    p_pago_id: parsed.data.pago_id,
    p_motivo: parsed.data.motivo,
  });

  if (error) return { status: "error", message: mensajeRpc(error) };

  revalidatePath("/nomina");
  revalidatePath("/caja");
  revalidatePath("/reportes");
  revalidatePath("/auditoria");
  return { status: "success", message: "Pago de nómina anulado." };
}
