"use server";

import { headers } from "next/headers";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

import type { ActionState } from "@/lib/action-state";
import { requireProfile } from "@/lib/auth/guards";
import { createClient } from "@/lib/supabase/server";
import { fieldErrors } from "@/lib/validation";
import { asegurarPdfFactura } from "./server";
import {
  generarFacturaPdfSchema,
  imprimirFacturaSchema,
  prepararReciboSchema,
} from "./schemas";

async function requireFacturasAccess() {
  const ctx = await requireProfile();

  if (ctx.app.rol !== "administrador" && ctx.app.rol !== "colaborador") {
    redirect("/dashboard");
  }

  return ctx;
}

function mensajeRpc(error: { code?: string; message?: string }): string {
  if (error.code === "42501") return "No tienes permiso para esta acción.";
  if (error.code === "23505") return "Ya existe un registro con esos datos.";
  if (error.code === "22023" || error.code === "23514") {
    return error.message?.replace(/^AUTH_\d+:\s*/, "") ?? "Datos inválidos.";
  }
  return "No se pudo completar la operación. Intenta de nuevo.";
}

function revalidarFactura(facturaId?: string) {
  if (facturaId) revalidatePath(`/facturas/${facturaId}`);
  revalidatePath("/facturas");
  revalidatePath("/ventas");
  revalidatePath("/auditoria");
}

export async function generarFacturaPdfAction(
  _previous: ActionState,
  formData: FormData,
): Promise<ActionState> {
  await requireFacturasAccess();
  const parsed = generarFacturaPdfSchema.safeParse({
    factura_id: formData.get("factura_id"),
    forzar: formData.get("forzar"),
  });

  if (!parsed.success) {
    return {
      status: "error",
      message: "Solicitud inválida.",
      fields: fieldErrors(parsed.error),
    };
  }

  const supabase = await createClient();

  try {
    await asegurarPdfFactura(supabase, parsed.data.factura_id, {
      forzar: parsed.data.forzar,
    });
  } catch (error) {
    return {
      status: "error",
      message:
        error instanceof Error
          ? error.message
          : "No se pudo generar el PDF.",
    };
  }

  revalidarFactura(parsed.data.factura_id);
  return { status: "success", message: "PDF generado." };
}

export async function imprimirFacturaAction(
  _previous: ActionState,
  formData: FormData,
): Promise<ActionState> {
  await requireFacturasAccess();
  const parsed = imprimirFacturaSchema.safeParse({
    factura_id: formData.get("factura_id"),
    copia: formData.get("copia"),
  });

  if (!parsed.success) {
    return { status: "error", message: "Solicitud inválida." };
  }

  const h = await headers();
  const ip = h.get("x-forwarded-for")?.split(",")[0]?.trim();
  const userAgent = h.get("user-agent") ?? undefined;
  const supabase = await createClient();
  const { error } = await supabase.rpc("fn_registrar_impresion_factura", {
    p_factura_id: parsed.data.factura_id,
    p_copia: parsed.data.copia,
    p_ip: ip,
    p_user_agent: userAgent,
  });

  if (error) {
    return { status: "error", message: mensajeRpc(error) };
  }

  revalidarFactura(parsed.data.factura_id);
  return { status: "success", message: "Impresión registrada." };
}

export async function prepararReciboAction(
  _previous: ActionState,
  formData: FormData,
): Promise<ActionState> {
  await requireFacturasAccess();
  const parsed = prepararReciboSchema.safeParse({
    origen_tipo: formData.get("origen_tipo"),
    origen_id: formData.get("origen_id"),
  });

  if (!parsed.success) {
    return {
      status: "error",
      message: "Solicitud inválida.",
      fields: fieldErrors(parsed.error),
    };
  }

  const supabase = await createClient();
  const { data, error } = await supabase.rpc("fn_preparar_recibo", {
    p_origen_tipo: parsed.data.origen_tipo,
    p_origen_id: parsed.data.origen_id,
  });

  if (error || !data) {
    return {
      status: "error",
      message: error ? mensajeRpc(error) : "No se pudo preparar el recibo.",
    };
  }

  const recibo = data as { factura_id?: string };

  if (!recibo.factura_id) {
    return { status: "error", message: "No se pudo preparar el recibo." };
  }

  try {
    await asegurarPdfFactura(supabase, recibo.factura_id);
  } catch {
    // El recibo queda creado; el detalle permite reintentar el PDF.
  }

  revalidarFactura(recibo.factura_id);
  redirect(`/facturas/${recibo.factura_id}`);
}
