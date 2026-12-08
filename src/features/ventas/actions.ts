"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireProfile } from "@/lib/auth/guards";
import type { ActionState } from "@/lib/action-state";
import { createClient } from "@/lib/supabase/server";
import { asegurarPdfFactura } from "@/features/facturas/server";
import { fieldErrors } from "@/lib/validation";
import {
  anularVentaSchema,
  devolucionVentaSchema,
  entregaSchema,
  rentabilidadSchema,
  ventaSchema,
  verificarPagoVentaSchema,
} from "./schemas";

function mensajeRpc(error: { code?: string; message?: string }): string {
  if (error.code === "42501") return "No tienes permiso para esta acción.";
  if (error.code === "23505") return "Ya existe una operación con esos datos.";
  if (error.code === "22023" || error.code === "23514") {
    return error.message?.replace(/^AUTH_\d+:\s*/, "") ?? "Datos inválidos.";
  }
  return "No se pudo completar la operación. Intenta de nuevo.";
}

async function requireVentasAccess() {
  const ctx = await requireProfile();

  if (ctx.app.rol !== "administrador" && ctx.app.rol !== "colaborador") {
    redirect("/dashboard");
  }

  return ctx;
}

export type RentabilidadResult =
  | { ok: true; data: Record<string, unknown> }
  | { ok: false; message: string };

export type SaldoFavorOpcion = {
  id: string;
  monto: number;
  metodo_pago: string;
  created_at: string;
};

export async function obtenerSaldosFavorAction(
  clienteId: string,
): Promise<{ ok: true; saldos: SaldoFavorOpcion[] } | { ok: false; message: string }> {
  await requireVentasAccess();

  if (!clienteId || !/^[0-9a-fA-F-]{36}$/.test(clienteId)) {
    return { ok: true, saldos: [] };
  }

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("saldos_favor")
    .select("id, monto, metodo_pago, created_at")
    .eq("cliente_id", clienteId)
    .eq("estado", "disponible")
    .order("created_at", { ascending: false });

  if (error) {
    return { ok: false, message: "No se pudieron consultar los saldos a favor." };
  }

  return { ok: true, saldos: data ?? [] };
}

export async function validarRentabilidadAction(input: {
  articuloId: string;
  precio: number;
  descuento: number;
}): Promise<RentabilidadResult> {
  await requireVentasAccess();
  const parsed = rentabilidadSchema.safeParse({
    articulo_id: input.articuloId,
    precio_venta: input.precio,
    descuento: input.descuento,
  });

  if (!parsed.success) {
    return { ok: false, message: "Precio o artículo no válido." };
  }

  const supabase = await createClient();
  const { data, error } = await supabase.rpc("fn_validar_rentabilidad", {
    p_articulo_id: parsed.data.articulo_id,
    p_precio_venta: parsed.data.precio_venta,
    p_descuento: parsed.data.descuento,
  });

  if (error || !data) {
    return {
      ok: false,
      message: error ? mensajeRpc(error) : "No se pudo validar la venta.",
    };
  }

  return { ok: true, data: data as Record<string, unknown> };
}

export async function createVentaAction(
  _previous: ActionState,
  formData: FormData,
): Promise<ActionState> {
  await requireVentasAccess();
  const parsed = ventaSchema.safeParse({
    cliente_id: formData.get("cliente_id"),
    articulo_id: formData.get("articulo_id"),
    precio_venta: formData.get("precio_venta"),
    descuento: formData.get("descuento"),
    impuestos: formData.get("impuestos"),
    pagos: formData.get("pagos"),
    con_traspaso: formData.get("con_traspaso"),
    costo_traspaso: formData.get("costo_traspaso"),
    nota_traspaso: formData.get("nota_traspaso"),
    autorizacion_motivo: formData.get("autorizacion_motivo"),
    observaciones: formData.get("observaciones"),
    idempotency_key: formData.get("idempotency_key"),
    saldo_favor_id: formData.get("saldo_favor_id"),
  });

  if (!parsed.success) {
    return {
      status: "error",
      message: "Revisa los datos de la venta.",
      fields: fieldErrors(parsed.error),
    };
  }

  const supabase = await createClient();
  const { data: ventaId, error } = await supabase.rpc("fn_registrar_venta", {
    p_cliente_id: parsed.data.cliente_id,
    p_articulo_id: parsed.data.articulo_id,
    p_precio_venta: parsed.data.precio_venta,
    p_pagos: parsed.data.pagos,
    p_descuento: parsed.data.descuento,
    p_impuestos: parsed.data.impuestos,
    p_con_traspaso: parsed.data.con_traspaso,
    p_costo_traspaso: parsed.data.costo_traspaso,
    p_nota_traspaso: parsed.data.nota_traspaso,
    p_autorizacion_motivo: parsed.data.autorizacion_motivo,
    p_observaciones: parsed.data.observaciones,
    p_idempotency_key: parsed.data.idempotency_key,
    p_saldo_favor_id: parsed.data.saldo_favor_id,
  });

  if (error || !ventaId) {
    return {
      status: "error",
      message: error ? mensajeRpc(error) : "No se pudo registrar la venta.",
    };
  }

  const { data: factura } = await supabase
    .from("facturas")
    .select("id")
    .eq("venta_id", ventaId)
    .maybeSingle();

  if (factura?.id) {
    try {
      await asegurarPdfFactura(supabase, factura.id);
    } catch {
      // La venta queda registrada; el PDF se reintenta desde la factura.
    }
  }

  revalidatePath("/ventas");
  revalidatePath("/inventario");
  revalidatePath("/caja");
  revalidatePath("/auditoria");
  redirect(`/ventas/${ventaId}`);
}

export async function registrarEntregaAction(
  _previous: ActionState,
  formData: FormData,
): Promise<ActionState> {
  await requireVentasAccess();
  const parsed = entregaSchema.safeParse({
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

  const supabase = await createClient();
  const { error } = await supabase.rpc("fn_registrar_entrega", {
    p_venta_id: parsed.data.venta_id,
    p_receptor_nombre: parsed.data.receptor_nombre,
    p_receptor_documento: parsed.data.receptor_documento,
    p_receptor_telefono: parsed.data.receptor_telefono,
    p_observaciones: parsed.data.observaciones,
  });

  if (error) {
    return { status: "error", message: mensajeRpc(error) };
  }

  revalidatePath(`/ventas/${parsed.data.venta_id}`);
  revalidatePath("/ventas");
  revalidatePath("/inventario");
  revalidatePath("/auditoria");

  return { status: "success", message: "Entrega registrada." };
}

export async function verificarPagoVentaAction(
  _previous: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const ctx = await requireProfile();

  if (ctx.app.rol !== "administrador") {
    return { status: "error", message: "Solo el administrador verifica pagos." };
  }

  const parsed = verificarPagoVentaSchema.safeParse({
    pago_id: formData.get("pago_id"),
    estado: formData.get("estado"),
    nota: formData.get("nota"),
  });

  if (!parsed.success) {
    return {
      status: "error",
      message: "Revisa la verificación.",
      fields: fieldErrors(parsed.error),
    };
  }

  const supabase = await createClient();
  const { error } = await supabase.rpc("fn_verificar_pago_venta", {
    p_pago_id: parsed.data.pago_id,
    p_estado: parsed.data.estado,
    p_nota: parsed.data.nota,
  });

  if (error) {
    return { status: "error", message: mensajeRpc(error) };
  }

  revalidatePath("/ventas");
  revalidatePath("/caja");
  revalidatePath("/auditoria");

  return { status: "success", message: "Pago verificado." };
}

export async function registrarDevolucionVentaAction(
  _previous: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const ctx = await requireProfile();

  if (ctx.app.rol !== "administrador") {
    return {
      status: "error",
      message: "Solo el administrador registra devoluciones.",
    };
  }

  const parsed = devolucionVentaSchema.safeParse({
    venta_id: formData.get("venta_id"),
    motivo: formData.get("motivo"),
    receptor_nombre: formData.get("receptor_nombre"),
    receptor_documento: formData.get("receptor_documento"),
    receptor_telefono: formData.get("receptor_telefono"),
    estado_articulo: formData.get("estado_articulo"),
    inspeccion: formData.get("inspeccion"),
    observaciones: formData.get("observaciones"),
  });

  if (!parsed.success) {
    return {
      status: "error",
      message: "Revisa los datos de la devolución.",
      fields: fieldErrors(parsed.error),
    };
  }

  const supabase = await createClient();
  const { data: devolucionId, error } = await supabase.rpc(
    "fn_registrar_devolucion_venta",
    {
      p_venta_id: parsed.data.venta_id,
      p_motivo: parsed.data.motivo,
      p_receptor_nombre: parsed.data.receptor_nombre,
      p_receptor_documento: parsed.data.receptor_documento,
      p_receptor_telefono: parsed.data.receptor_telefono,
      p_estado_articulo: parsed.data.estado_articulo,
      p_inspeccion: parsed.data.inspeccion,
      p_observaciones: parsed.data.observaciones,
      p_idempotency_key: `devolucion-venta-${parsed.data.venta_id}`,
    },
  );

  if (error || !devolucionId) {
    return {
      status: "error",
      message: error ? mensajeRpc(error) : "No se pudo registrar la devolución.",
    };
  }

  revalidatePath(`/ventas/${parsed.data.venta_id}`);
  revalidatePath("/ventas");
  revalidatePath("/inventario");
  revalidatePath("/caja");
  revalidatePath("/facturas");
  revalidatePath("/contratos");
  revalidatePath("/auditoria");

  redirect(`/devoluciones/${devolucionId}`);
}

export async function anularVentaAction(
  _previous: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const ctx = await requireProfile();

  if (ctx.app.rol !== "administrador") {
    return { status: "error", message: "Solo el administrador anula ventas." };
  }

  const parsed = anularVentaSchema.safeParse({
    venta_id: formData.get("venta_id"),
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
  const { error } = await supabase.rpc("fn_anular_venta", {
    p_venta_id: parsed.data.venta_id,
    p_motivo: parsed.data.motivo,
  });

  if (error) {
    return { status: "error", message: mensajeRpc(error) };
  }

  revalidatePath(`/ventas/${parsed.data.venta_id}`);
  revalidatePath("/ventas");
  revalidatePath("/inventario");
  revalidatePath("/caja");
  revalidatePath("/auditoria");

  return { status: "success", message: "Venta anulada." };
}
