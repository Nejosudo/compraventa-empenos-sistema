"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireProfile } from "@/lib/auth/guards";
import type { ActionState } from "@/lib/action-state";
import { createClient } from "@/lib/supabase/server";
import { fieldErrors } from "@/lib/validation";
import {
  autorizacionSchema,
  contactoSchema,
  createClienteSchema,
  notaSchema,
  updateClienteSchema,
} from "./schemas";

function mensajeRpc(error: { code?: string; message?: string }): string {
  if (error.code === "42501") {
    return "No tienes permiso para esta acción.";
  }

  if (error.code === "23505") {
    return "Ya existe un cliente con ese documento.";
  }

  if (error.code === "22023") {
    return (
      error.message?.replace(/^AUTH_\d+:\s*/, "") ??
      "Revisa los datos ingresados."
    );
  }

  return "No se pudo completar la operación. Intenta de nuevo.";
}

async function requireClienteAccess() {
  const ctx = await requireProfile();

  if (ctx.app.rol !== "administrador" && ctx.app.rol !== "colaborador") {
    redirect("/dashboard");
  }

  return ctx;
}

export async function createClienteAction(
  _previous: ActionState,
  formData: FormData,
): Promise<ActionState> {
  await requireClienteAccess();
  const parsed = createClienteSchema.safeParse({
    tipo_documento: formData.get("tipo_documento"),
    documento: formData.get("documento"),
    nombres: formData.get("nombres"),
    apellidos: formData.get("apellidos"),
    razon_social: formData.get("razon_social"),
    telefono: formData.get("telefono"),
    telefono_alt: formData.get("telefono_alt"),
    email: formData.get("email"),
    direccion: formData.get("direccion"),
    ciudad: formData.get("ciudad"),
    departamento: formData.get("departamento"),
    fecha_nacimiento: formData.get("fecha_nacimiento"),
    tipo_cliente: formData.get("tipo_cliente"),
  });

  if (!parsed.success) {
    return {
      status: "error",
      message: "Revisa los datos ingresados.",
      fields: fieldErrors(parsed.error),
    };
  }

  const supabase = await createClient();
  const { data: existente } = await supabase.rpc(
    "fn_buscar_cliente_documento",
    {
      p_tipo_documento: parsed.data.tipo_documento,
      p_documento: parsed.data.documento,
    },
  );

  if (existente) {
    redirect(`/clientes/${existente}?existente=1`);
  }

  const { data: clienteId, error } = await supabase.rpc("fn_crear_cliente", {
    p_tipo_documento: parsed.data.tipo_documento,
    p_documento: parsed.data.documento,
    p_nombres: parsed.data.nombres,
    p_apellidos: parsed.data.apellidos,
    p_razon_social: parsed.data.razon_social,
    p_telefono: parsed.data.telefono,
    p_telefono_alt: parsed.data.telefono_alt,
    p_email: parsed.data.email,
    p_direccion: parsed.data.direccion,
    p_ciudad: parsed.data.ciudad,
    p_departamento: parsed.data.departamento,
    p_fecha_nacimiento: parsed.data.fecha_nacimiento,
    p_tipo_cliente: parsed.data.tipo_cliente,
    p_autorizacion_datos: formData.get("autorizacion_datos") === "on",
  });

  if (error || !clienteId) {
    return {
      status: "error",
      message: error ? mensajeRpc(error) : "No se pudo crear el cliente.",
    };
  }

  revalidatePath("/clientes");
  revalidatePath("/auditoria");
  redirect(`/clientes/${clienteId}`);
}

export async function updateClienteAction(
  _previous: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const ctx = await requireClienteAccess();
  const parsed = updateClienteSchema.safeParse({
    cliente_id: formData.get("cliente_id"),
    tipo_documento: formData.get("tipo_documento"),
    documento: formData.get("documento"),
    nombres: formData.get("nombres"),
    apellidos: formData.get("apellidos"),
    razon_social: formData.get("razon_social"),
    telefono: formData.get("telefono"),
    telefono_alt: formData.get("telefono_alt"),
    email: formData.get("email"),
    direccion: formData.get("direccion"),
    ciudad: formData.get("ciudad"),
    departamento: formData.get("departamento"),
    fecha_nacimiento: formData.get("fecha_nacimiento"),
    tipo_cliente: formData.get("tipo_cliente"),
    estado: formData.get("estado") ?? undefined,
  });

  if (!parsed.success) {
    return {
      status: "error",
      message: "Revisa los datos ingresados.",
      fields: fieldErrors(parsed.error),
    };
  }

  const supabase = await createClient();
  const { error } = await supabase.rpc("fn_actualizar_cliente", {
    p_cliente_id: parsed.data.cliente_id,
    p_nombres: parsed.data.nombres,
    p_apellidos: parsed.data.apellidos,
    p_razon_social: parsed.data.razon_social,
    p_telefono: parsed.data.telefono,
    p_telefono_alt: parsed.data.telefono_alt,
    p_email: parsed.data.email,
    p_direccion: parsed.data.direccion,
    p_ciudad: parsed.data.ciudad,
    p_departamento: parsed.data.departamento,
    p_fecha_nacimiento: parsed.data.fecha_nacimiento,
    p_tipo_cliente: parsed.data.tipo_cliente,
    p_estado: ctx.app.rol === "administrador" ? parsed.data.estado : undefined,
  });

  if (error) {
    return { status: "error", message: mensajeRpc(error) };
  }

  revalidatePath("/clientes");
  revalidatePath(`/clientes/${parsed.data.cliente_id}`);
  revalidatePath("/auditoria");

  return { status: "success", message: "Cliente actualizado." };
}

export async function addContactoAction(
  _previous: ActionState,
  formData: FormData,
): Promise<ActionState> {
  await requireClienteAccess();
  const parsed = contactoSchema.safeParse({
    cliente_id: formData.get("cliente_id"),
    nombre: formData.get("nombre"),
    parentesco: formData.get("parentesco"),
    telefono: formData.get("telefono"),
    email: formData.get("email"),
    es_principal: formData.get("es_principal"),
  });

  if (!parsed.success) {
    return {
      status: "error",
      message: "Revisa los datos del contacto.",
      fields: fieldErrors(parsed.error),
    };
  }

  const supabase = await createClient();
  const { error } = await supabase.rpc("fn_agregar_contacto_cliente", {
    p_cliente_id: parsed.data.cliente_id,
    p_nombre: parsed.data.nombre,
    p_parentesco: parsed.data.parentesco,
    p_telefono: parsed.data.telefono,
    p_email: parsed.data.email,
    p_es_principal: parsed.data.es_principal,
  });

  if (error) {
    return { status: "error", message: mensajeRpc(error) };
  }

  revalidatePath(`/clientes/${parsed.data.cliente_id}`);
  revalidatePath("/auditoria");

  return { status: "success", message: "Contacto agregado." };
}

export async function addNotaAction(
  _previous: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const ctx = await requireClienteAccess();

  if (ctx.app.rol !== "administrador") {
    return { status: "error", message: "Solo el administrador agrega notas." };
  }

  const parsed = notaSchema.safeParse({
    cliente_id: formData.get("cliente_id"),
    nota: formData.get("nota"),
    etiqueta: formData.get("etiqueta"),
  });

  if (!parsed.success) {
    return {
      status: "error",
      message: "Revisa la nota.",
      fields: fieldErrors(parsed.error),
    };
  }

  const supabase = await createClient();
  const { error } = await supabase.rpc("fn_agregar_nota_cliente", {
    p_cliente_id: parsed.data.cliente_id,
    p_nota: parsed.data.nota,
    p_etiqueta: parsed.data.etiqueta,
  });

  if (error) {
    return { status: "error", message: mensajeRpc(error) };
  }

  revalidatePath(`/clientes/${parsed.data.cliente_id}`);
  revalidatePath("/auditoria");

  return { status: "success", message: "Nota agregada." };
}

export async function registrarAutorizacionAction(
  _previous: ActionState,
  formData: FormData,
): Promise<ActionState> {
  await requireClienteAccess();
  const parsed = autorizacionSchema.safeParse({
    cliente_id: formData.get("cliente_id"),
    version_politica: formData.get("version_politica"),
    medio: formData.get("medio"),
  });

  if (!parsed.success) {
    return {
      status: "error",
      message: "Revisa los datos de la autorización.",
      fields: fieldErrors(parsed.error),
    };
  }

  const supabase = await createClient();
  const { error } = await supabase.rpc("fn_registrar_autorizacion_cliente", {
    p_cliente_id: parsed.data.cliente_id,
    p_version_politica: parsed.data.version_politica,
    p_medio: parsed.data.medio,
  });

  if (error) {
    return { status: "error", message: mensajeRpc(error) };
  }

  revalidatePath(`/clientes/${parsed.data.cliente_id}`);
  revalidatePath("/auditoria");

  return { status: "success", message: "Autorización registrada." };
}
