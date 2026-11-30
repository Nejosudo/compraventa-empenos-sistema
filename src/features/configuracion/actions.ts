"use server";

import { revalidatePath } from "next/cache";
import { requireAdminLocal } from "@/lib/auth/guards";
import type { ActionState } from "@/lib/action-state";
import { createClient } from "@/lib/supabase/server";
import { fieldErrors } from "@/lib/validation";
import type { Json } from "@/types/database";
import {
  consecutivoSchema,
  localSettingsSchema,
  parametroSchema,
} from "./schemas";

function mensajeRpc(error: { code?: string; message?: string }): string {
  if (error.code === "42501") {
    return "No tienes permiso para modificar esta configuración.";
  }

  if (error.code === "23514" || error.code === "22023") {
    return (
      error.message?.replace(/^AUTH_\d+:\s*/, "") ??
      "El valor no cumple las reglas del parámetro."
    );
  }

  return "No se pudo guardar el cambio. Intenta de nuevo.";
}

function parseValor(raw: string, tipo: string): Json {
  if (tipo === "number") {
    const value = Number(raw);
    if (!Number.isFinite(value)) {
      throw new Error("Ingresa un número válido.");
    }
    return value;
  }

  if (tipo === "boolean") {
    if (raw !== "true" && raw !== "false") {
      throw new Error("Selecciona verdadero o falso.");
    }
    return raw === "true";
  }

  if (tipo === "json") {
    return JSON.parse(raw) as Json;
  }

  return raw;
}

export async function updateLocalSettingsAction(
  _previous: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const ctx = await requireAdminLocal();
  const parsed = localSettingsSchema.safeParse({
    local_id: formData.get("local_id"),
    nombre: formData.get("nombre"),
    nit: formData.get("nit"),
    direccion: formData.get("direccion"),
    ciudad: formData.get("ciudad"),
    departamento: formData.get("departamento"),
    telefono: formData.get("telefono"),
    email: formData.get("email"),
    zona_horaria: formData.get("zona_horaria"),
    moneda: formData.get("moneda"),
  });

  if (!parsed.success) {
    return {
      status: "error",
      message: "Revisa los datos ingresados.",
      fields: fieldErrors(parsed.error),
    };
  }

  if (parsed.data.local_id !== ctx.profile.local_id) {
    return { status: "error", message: "No puedes editar otro local." };
  }

  const supabase = await createClient();
  const { error } = await supabase.rpc("fn_actualizar_local", {
    p_local_id: parsed.data.local_id,
    p_nombre: parsed.data.nombre,
    p_nit: parsed.data.nit,
    p_direccion: parsed.data.direccion,
    p_ciudad: parsed.data.ciudad,
    p_departamento: parsed.data.departamento,
    p_telefono: parsed.data.telefono,
    p_email: parsed.data.email,
    p_zona_horaria: parsed.data.zona_horaria,
    p_moneda: parsed.data.moneda,
  });

  if (error) {
    return { status: "error", message: mensajeRpc(error) };
  }

  revalidatePath("/configuracion");
  revalidatePath("/auditoria");

  return { status: "success", message: "Datos del local actualizados." };
}

export async function upsertParameterAction(
  _previous: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const ctx = await requireAdminLocal();
  const parsed = parametroSchema.safeParse({
    clave: formData.get("clave"),
    tipo: formData.get("tipo"),
    grupo: formData.get("grupo"),
    valor: formData.get("valor"),
    descripcion: formData.get("descripcion"),
  });

  if (!parsed.success) {
    return {
      status: "error",
      message: "Revisa los datos del parámetro.",
      fields: fieldErrors(parsed.error),
    };
  }

  let valor: Json;

  try {
    valor = parseValor(parsed.data.valor, parsed.data.tipo);
  } catch {
    return {
      status: "error",
      message: "El valor no corresponde al tipo seleccionado.",
      fields: { valor: "Valor inválido para el tipo." },
    };
  }

  const localId = ctx.profile.local_id;

  if (!localId) {
    return { status: "error", message: "Tu usuario no tiene local." };
  }

  const supabase = await createClient();
  const { error } = await supabase.rpc("fn_upsert_parametro", {
    p_local_id: localId,
    p_clave: parsed.data.clave,
    p_valor: valor,
    p_tipo: parsed.data.tipo,
    p_grupo: parsed.data.grupo,
    p_descripcion: parsed.data.descripcion,
  });

  if (error) {
    return { status: "error", message: mensajeRpc(error) };
  }

  revalidatePath("/configuracion");
  revalidatePath("/auditoria");

  return { status: "success", message: "Parámetro actualizado." };
}

export async function configureConsecutiveAction(
  _previous: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const ctx = await requireAdminLocal();
  const parsed = consecutivoSchema.safeParse({
    local_id: formData.get("local_id"),
    tipo: formData.get("tipo"),
    prefijo: formData.get("prefijo"),
    longitud: formData.get("longitud"),
    ultimo_numero: formData.get("ultimo_numero"),
    anio: formData.get("anio"),
  });

  if (!parsed.success) {
    return {
      status: "error",
      message: "Revisa los datos del consecutivo.",
      fields: fieldErrors(parsed.error),
    };
  }

  if (parsed.data.local_id !== ctx.profile.local_id) {
    return { status: "error", message: "No puedes editar otro local." };
  }

  const supabase = await createClient();
  const { error } = await supabase.rpc("fn_configurar_consecutivo", {
    p_local_id: parsed.data.local_id,
    p_tipo: parsed.data.tipo,
    p_prefijo: parsed.data.prefijo,
    p_longitud: parsed.data.longitud,
    p_ultimo_numero: parsed.data.ultimo_numero,
    p_anio: parsed.data.anio,
  });

  if (error) {
    return { status: "error", message: mensajeRpc(error) };
  }

  revalidatePath("/configuracion");
  revalidatePath("/auditoria");

  return { status: "success", message: "Consecutivo actualizado." };
}
