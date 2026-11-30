"use server";

import { revalidatePath } from "next/cache";
import {
  AdminApiError,
  createAuthUser,
  deleteAuthUser,
} from "@/lib/auth/admin";
import { requireSuperadmin } from "@/lib/auth/guards";
import { generateTemporaryPassword } from "@/lib/auth/password";
import type { ActionState } from "@/lib/action-state";
import { createClient } from "@/lib/supabase/server";
import { fieldErrors } from "@/lib/validation";
import {
  createLocalSchema,
  localStateSchema,
  updateLocalSchema,
} from "./schemas";

function mensajeRpc(error: { code?: string; message?: string }): string {
  if (error.code === "42501") {
    return "No tienes permiso para esta acción.";
  }

  if (error.code === "23505") {
    return "Ya existe un local o usuario con esos datos.";
  }

  if (error.code === "22023") {
    return (
      error.message?.replace(/^AUTH_\d+:\s*/, "") ??
      "Los datos enviados no son válidos."
    );
  }

  return "No se pudo completar la operación. Intenta de nuevo.";
}

export async function createLocalAction(
  _previous: ActionState,
  formData: FormData,
): Promise<ActionState> {
  await requireSuperadmin();
  const parsed = createLocalSchema.safeParse({
    nombre: formData.get("nombre"),
    nit: formData.get("nit"),
    direccion: formData.get("direccion"),
    ciudad: formData.get("ciudad"),
    departamento: formData.get("departamento"),
    telefono: formData.get("telefono"),
    email: formData.get("email"),
    zona_horaria: formData.get("zona_horaria"),
    moneda: formData.get("moneda"),
    admin_email: formData.get("admin_email"),
    admin_nombres: formData.get("admin_nombres"),
    admin_apellidos: formData.get("admin_apellidos"),
  });

  if (!parsed.success) {
    return {
      status: "error",
      message: "Revisa los datos ingresados.",
      fields: fieldErrors(parsed.error),
    };
  }

  const tempPassword = generateTemporaryPassword();
  let adminUserId: string;

  try {
    const user = await createAuthUser(parsed.data.admin_email, tempPassword);
    adminUserId = user.id;
  } catch (error) {
    const message =
      error instanceof AdminApiError &&
      error.message.toLowerCase().includes("registered")
        ? "Ya existe una cuenta con el correo del administrador."
        : "No se pudo crear la cuenta del administrador.";

    return { status: "error", message };
  }

  const supabase = await createClient();
  const { data: localId, error } = await supabase.rpc(
    "fn_crear_local_con_admin",
    {
      p_nombre: parsed.data.nombre,
      p_admin_user_id: adminUserId,
      p_admin_nombres: parsed.data.admin_nombres,
      p_admin_apellidos: parsed.data.admin_apellidos,
      p_nit: parsed.data.nit,
      p_direccion: parsed.data.direccion,
      p_ciudad: parsed.data.ciudad,
      p_departamento: parsed.data.departamento,
      p_telefono: parsed.data.telefono,
      p_email: parsed.data.email,
      p_zona_horaria: parsed.data.zona_horaria,
      p_moneda: parsed.data.moneda,
    },
  );

  if (error || !localId) {
    try {
      await deleteAuthUser(adminUserId);
    } catch {
      // La compensación no debe ocultar el error principal.
    }

    return {
      status: "error",
      message: error ? mensajeRpc(error) : "No se pudo crear el local.",
    };
  }

  revalidatePath("/superadmin/locales");
  revalidatePath("/auditoria");

  return {
    status: "success",
    message:
      "Local creado. Entrega la clave temporal al administrador inicial.",
    tempPassword,
    email: parsed.data.admin_email,
    entityId: localId,
  };
}

export async function updateLocalAction(
  _previous: ActionState,
  formData: FormData,
): Promise<ActionState> {
  await requireSuperadmin();
  const parsed = updateLocalSchema.safeParse({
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

  revalidatePath("/superadmin/locales");
  revalidatePath(`/superadmin/locales/${parsed.data.local_id}`);
  revalidatePath("/auditoria");

  return { status: "success", message: "Local actualizado." };
}

export async function updateLocalStateAction(
  _previous: ActionState,
  formData: FormData,
): Promise<ActionState> {
  await requireSuperadmin();
  const parsed = localStateSchema.safeParse({
    local_id: formData.get("local_id"),
    estado: formData.get("estado"),
  });

  if (!parsed.success) {
    return { status: "error", message: "Estado inválido." };
  }

  const supabase = await createClient();
  const { error } = await supabase.rpc("fn_actualizar_local", {
    p_local_id: parsed.data.local_id,
    p_estado: parsed.data.estado,
  });

  if (error) {
    return { status: "error", message: mensajeRpc(error) };
  }

  revalidatePath("/superadmin/locales");
  revalidatePath(`/superadmin/locales/${parsed.data.local_id}`);
  revalidatePath("/auditoria");

  return {
    status: "success",
    message: "Estado del local actualizado.",
  };
}
